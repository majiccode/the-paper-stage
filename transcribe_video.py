#!/usr/bin/env python3
"""Transcribe a video into timed dialog + stage directions.

Pipeline:
  1. ffmpeg extracts audio (mono 16 kHz WAV).
  2. faster-whisper transcribes the audio -> timestamped dialog segments.
  3. ffmpeg samples one frame every N seconds.
  4. Ollama VLM describes each frame as stage directions (characters + actions).
  5. A final Ollama pass summarizes characters / locations / objects / scenery.
  6. Dialog + stage directions are merged, sorted by time, written to script.json.

Requirements (all local):
  - ffmpeg on PATH
  - pip: faster-whisper requests numpy
  - Ollama running (http://localhost:11434) with a vision model pulled
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile

import requests

# Shim: av >= 19 removed the `metadata_errors` kwarg from av.open().
# faster-whisper 1.2.1 still passes it, so strip it at runtime before
# faster-whisper imports the av module.
import av as _av_module  # noqa: E402  (must be imported before faster_whisper)
_orig_av_open = _av_module.open


def _av_open_shim(file, mode="r", **kwargs):  # noqa: ANN001
    kwargs.pop("metadata_errors", None)
    return _orig_av_open(file, mode=mode, **kwargs)


_av_module.open = _av_open_shim

try:
    from faster_whisper import WhisperModel
except ImportError as exc:  # pragma: no cover - depends on environment
    raise SystemExit(
        "faster-whisper is not installed. Run: pip install faster-whisper requests numpy av"
    ) from exc

OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "http://localhost:11434")


def fmt_ts(seconds: float) -> str:
    total = int(round(seconds))
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}"


def run_ffmpeg(args: list[str]) -> None:
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args], check=True)


def extract_audio(video: str, wav_path: str, max_seconds: float | None = None) -> None:
    args: list[str] = ["-i", video]
    if max_seconds is not None:
        args += ["-t", str(max_seconds)]
    args += [
        "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
        wav_path,
    ]
    run_ffmpeg(args)


def transcribe(wav_path: str, model_size: str = "base") -> list[dict]:
    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(wav_path, beam_size=5, vad_filter=False)
    out = []
    for seg in segments:
        text = seg.text.strip()
        if not text:
            continue
        out.append({
            "start": seg.start,
            "end": seg.end,
            "text": text,
        })
    return out


def sample_frames(video: str, interval: int, frames_dir: str, max_seconds: float | None = None) -> list[tuple[float, str]]:
    """Return list of (timestamp_seconds, frame_path) sampled every `interval` seconds."""
    out_pattern = os.path.join(frames_dir, "frame_%04d.jpg")
    args: list[str] = ["-i", video]
    if max_seconds is not None:
        args += ["-t", str(max_seconds)]
    args += [
        "-vf", f"fps=1/{interval}",
        "-q:v", "2",
        out_pattern,
    ]
    run_ffmpeg(args)
    results: list[tuple[float, str]] = []
    for name in sorted(os.listdir(frames_dir)):
        if not name.endswith(".jpg"):
            continue
        idx = int(name.split("_")[1].split(".")[0])
        ts = idx * interval
        results.append((ts, os.path.join(frames_dir, name)))
    return results


def ollama_chat(model: str, prompt: str, images: list[str] | None = None) -> str:
    encoded_images = []
    if images:
        for path in images:
            with open(path, "rb") as f:
                encoded_images.append(base64.b64encode(f.read()).decode("utf-8"))
    payload: dict = {
        "model": model,
        "messages": [{"role": "user", "content": prompt, "images": encoded_images}],
        "stream": False,
        "options": {"temperature": 0.2},
    }
    resp = requests.post(f"{OLLAMA_HOST}/api/chat", json=payload, timeout=600)
    resp.raise_for_status()
    return resp.json()["message"]["content"].strip()


def stage_directions_for_batch(
    model: str,
    items: list[tuple[float, str]],
    cast_hint: str | None,
) -> list[dict]:
    """Send a batch of frames to the VLM in one request (keeps model loaded)."""
    hint = f"The characters to look for are: {cast_hint}." if cast_hint else ""
    images = []
    for _, path in items:
        with open(path, "rb") as f:
            images.append(base64.b64encode(f.read()).decode("utf-8"))
    lines = []
    for i, (ts, _path) in enumerate(items):
        lines.append(f"Frame {i+1} (timestamp {fmt_ts(ts)}):")
    frame_list = "\n".join(lines)
    prompt = (
        "You are analyzing multiple frames from a movie/video. Each frame is labeled "
        "with its timestamp. For each frame, describe what is happening as a stage "
        "direction (physical action only). Identify characters by name if you can "
        "recognize them (e.g. Luke Skywalker, Darth Vader). Keep each description "
        "short and imperative, like a script: 'luke walks to center, raises arms'. "
        "Do not describe camera work or shot type. "
        f"{hint}\n"
        "Respond with a numbered list matching the frame order, one line per frame, "
        "format: 'N. <description>'. No preamble, no extra text.\n\n"
        f"{frame_list}"
    )
    try:
        raw = ollama_chat(model, prompt, images=images)
    except Exception as exc:  # pragma: no cover - network/model dependent
        print(f"[warn] VLM batch failed ({len(items)} frames): {exc}", file=sys.stderr)
        return []
    results: list[dict] = []
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        # Parse "N. description"
        parts = line.split(".", 1)
        if len(parts) != 2:
            continue
        try:
            idx = int(parts[0].strip()) - 1
        except ValueError:
            continue
        if 0 <= idx < len(items):
            ts, _path = items[idx]
            results.append({
                "t": fmt_ts(ts),
                "type": "stage",
                "description": parts[1].strip(),
            })
    return results


def summarize(
    model: str,
    dialog: list[dict],
    stage_dirs: list[dict],
) -> dict:
    dialog_text = "\n".join(f"[{fmt_ts(d['start'])}] {d['text']}" for d in dialog[:80])
    stage_text = "\n".join(
        f"[{e['t']}] {e['description']}" for e in stage_dirs[:80]
    )
    prompt = (
        "You are given the dialog and stage directions extracted from a video. "
        "Produce a JSON summary with exactly these keys: characters, locations, objects, scenery. "
        "Each value is a list of short strings. Infer character names from both dialog and visuals. "
        "Respond with ONLY valid JSON, no markdown fences, no preamble.\n\n"
        f"DIALOG:\n{dialog_text}\n\nSTAGE DIRECTIONS:\n{stage_text}"
    )
    try:
        raw = ollama_chat(model, prompt)
        raw = raw.replace("```json", "").replace("```", "").strip()
        # Extract the first JSON object from the response (models may add preamble).
        start = raw.find("{")
        end = raw.rfind("}")
        if start != -1 and end != -1 and end > start:
            raw = raw[start : end + 1]
        return json.loads(raw)
    except Exception as exc:  # pragma: no cover
        print(f"[warn] summary generation failed: {exc}", file=sys.stderr)
        return {"characters": [], "locations": [], "objects": [], "scenery": []}


def build_script(
    video: str,
    interval: int,
    whisper_model: str,
    ollama_model: str,
    cast_hint: str | None,
    out_path: str,
    max_seconds: float | None = None,
) -> None:
    with tempfile.TemporaryDirectory() as td:
        wav_path = os.path.join(td, "audio.wav")
        frames_dir = os.path.join(td, "frames")
        os.makedirs(frames_dir, exist_ok=True)

        print("[1/4] Extracting audio ...")
        extract_audio(video, wav_path, max_seconds=max_seconds)

        print("[2/4] Transcribing dialog ...")
        dialog = transcribe(wav_path, model_size=whisper_model)
        print(f"      {len(dialog)} dialog segments")

        print("[3/4] Sampling frames & generating stage directions ...")
        frames = sample_frames(video, interval, frames_dir, max_seconds=max_seconds)
        stage_dirs: list[dict] = []
        batch_size = 2
        for start in range(0, len(frames), batch_size):
            batch = frames[start : start + batch_size]
            results = stage_directions_for_batch(ollama_model, batch, cast_hint)
            for r in results:
                stage_dirs.append(r)
                print(f"      [{r['t']}] {r['description']}")
        print(f"      {len(stage_dirs)} stage-direction frames")

        print("[4/4] Generating summary ...")
        summary = summarize(ollama_model, dialog, stage_dirs)

    events: list[dict] = []
    for d in dialog:
        events.append({
            "t": fmt_ts(d["start"]),
            "type": "dialog",
            "speaker": None,
            "text": d["text"],
        })
    events.extend(stage_dirs)
    events.sort(key=lambda e: e["t"])

    script = {
        "video": os.path.basename(video),
        "interval_seconds": interval,
        "summary": summary,
        "events": events,
    }

    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(script, f, ensure_ascii=False, indent=2)
    print(f"Wrote {out_path} ({len(events)} events)")


def main() -> None:
    ap = argparse.ArgumentParser(description="Transcribe video to timed dialog + stage directions (script.json).")
    ap.add_argument("video", help="Input video file (e.g. fight.webm)")
    ap.add_argument("--interval", type=int, default=4, help="Seconds between VLM-sampled frames (default 4)")
    ap.add_argument("--whisper-model", default="base", help="faster-whisper model size (default base)")
    ap.add_argument("--ollama-model", default="qwen3.5:4b", help="Ollama vision model (default qwen3.5:4b)")
    ap.add_argument("--cast", default=None, help="Comma-separated character names to hint the VLM (e.g. luke,vader)")
    ap.add_argument("--out", default="script.json", help="Output JSON path (default script.json)")
    ap.add_argument("--max-seconds", type=float, default=None, help="Only process the first N seconds of the video (testing)")
    args = ap.parse_args()

    if not os.path.exists(args.video):
        raise SystemExit(f"Video not found: {args.video}")

    cast_hint = args.cast
    build_script(
        video=args.video,
        interval=args.interval,
        whisper_model=args.whisper_model,
        ollama_model=args.ollama_model,
        cast_hint=cast_hint,
        out_path=args.out,
        max_seconds=args.max_seconds,
    )


if __name__ == "__main__":
    main()
