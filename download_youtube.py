#!/usr/bin/env python3
"""Download a YouTube video and extract its audio as an MP3 into /assets.

Pipeline:
  1. yt-dlp downloads the video (best video+audio) into a temp folder.
  2. ffmpeg extracts the audio track as an MP3.
  3. The MP3 is copied into the project's /assets folder.

Requirements (all local):
  - yt-dlp on PATH
  - ffmpeg on PATH
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent
ASSETS_DIR = PROJECT_ROOT / "assets"


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True)


def download_video(url: str, out_dir: str) -> str:
    """Download the YouTube video with yt-dlp. Returns the downloaded file path."""
    out_tmpl = os.path.join(out_dir, "%(title)s.%(ext)s")
    run(["yt-dlp", "-f", "bv*+ba/b", "-o", out_tmpl, url])
    matches = [p for p in Path(out_dir).iterdir() if p.is_file()]
    if not matches:
        raise SystemExit(f"yt-dlp produced no files in {out_dir}")
    # yt-dlp may merge formats; pick the largest video file as the source.
    return str(max(matches, key=lambda p: p.stat().st_size))


def extract_mp3(video_path: str, mp3_path: str) -> None:
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", video_path,
         "-vn", "-acodec", "libmp3lame", "-q:a", "2", mp3_path])


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url", help="YouTube video URL")
    ap.add_argument("--out", default=None, help="Output MP3 filename (default: video title.mp3)")
    args = ap.parse_args()

    ASSETS_DIR.mkdir(parents=True, exist_ok=True)

    out_name = args.out or None
    with tempfile.TemporaryDirectory() as td:
        print("[1/2] Downloading video ...")
        video_path = download_video(args.url, td)
        print(f"      downloaded: {os.path.basename(video_path)}")

        final_name = out_name or f"{Path(video_path).stem}.mp3"
        mp3_path = os.path.join(td, final_name)

        print("[2/2] Extracting MP3 ...")
        extract_mp3(video_path, mp3_path)

        dest = ASSETS_DIR / final_name
        shutil.copy2(mp3_path, dest)
        print(f"Wrote {dest}")


if __name__ == "__main__":
    main()
