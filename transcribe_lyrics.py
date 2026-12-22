#!/usr/bin/env python3
"""Extract segment and word timestamps from a local song for speech-board timing.

Requires faster-whisper and av. First use downloads the selected Whisper model.
The output is a timing reference; supplied lyric text should remain authoritative.
"""
import argparse
import json
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('audio', type=Path)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--model', default='small.en')
    parser.add_argument('--start', type=float, default=0)
    parser.add_argument('--end', type=float)
    parser.add_argument('--prompt', default='')
    args = parser.parse_args()
    if not args.audio.is_file():
        parser.error(f'Audio file not found: {args.audio}')
    if args.start < 0 or (args.end is not None and args.end <= args.start):
        parser.error('The clip end must be after its nonnegative start.')
    if not args.out.parent.is_dir():
        parser.error(f'Output directory not found: {args.out.parent}')

    import av
    original_open = av.open

    def compatible_open(file, mode='r', **kwargs):
        kwargs.pop('metadata_errors', None)
        return original_open(file, mode=mode, **kwargs)

    av.open = compatible_open
    from faster_whisper import WhisperModel
    model = WhisperModel(args.model, device='cpu', compute_type='int8')
    clip = [args.start, args.end] if args.end is not None else [args.start]
    segments, info = model.transcribe(
        str(args.audio), language='en', beam_size=5, word_timestamps=True,
        vad_filter=False, condition_on_previous_text=False,
        clip_timestamps=clip, initial_prompt=args.prompt or None,
    )
    rows = []
    for segment in segments:
        rows.append({
            'start': segment.start, 'end': segment.end, 'text': segment.text.strip(),
            'words': [{'start': w.start, 'end': w.end, 'word': w.word.strip(),
                       'probability': w.probability} for w in segment.words or []],
        })
        print(f'{segment.start:.2f}–{segment.end:.2f}: {segment.text.strip()}', flush=True)
    args.out.write_text(json.dumps({'audio': str(args.audio), 'model': args.model,
                                    'duration': info.duration, 'segments': rows}, indent=2) + '\n')
    print(f'Wrote {args.out}')


if __name__ == '__main__':
    main()
