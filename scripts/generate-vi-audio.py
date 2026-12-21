"""
Generate Southern Vietnamese female MP3 audio pack using VieNeu-TTS v3 Turbo (CPU/ONNX) + ffmpeg.

Recommended runtime:
  E:/VieNeu-TTS/.venv/Scripts/python.exe

Examples:
  # 1. Audition all 4 Southern female preset voices on 11 representative/difficult clips:
  E:/VieNeu-TTS/.venv/Scripts/python.exe scripts/generate-vi-audio.py --audition

  # 2. Generate full 292-clip pack with the chosen voice (overwriting old clipped MP3s):
  E:/VieNeu-TTS/.venv/Scripts/python.exe scripts/generate-vi-audio.py --voice "Thục Đoan" --force

  # 3. Regenerate only selected clips or categories:
  E:/VieNeu-TTS/.venv/Scripts/python.exe scripts/generate-vi-audio.py --voice "Thục Đoan" --only syl_ech,syl_but --force
  E:/VieNeu-TTS/.venv/Scripts/python.exe scripts/generate-vi-audio.py --voice "Thục Đoan" --category syllable --force
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

ROOT_DIR = Path(__file__).resolve().parent.parent
ITEMS_JSON = ROOT_DIR / "scripts" / "vn-audio-items.json"
OVERRIDES_JSON = ROOT_DIR / "scripts" / "vn-audio-overrides.json"
TMP_WAV_DIR = ROOT_DIR / "scripts" / "tmp-wav"
AUDITION_DIR = ROOT_DIR / "scripts" / "tmp-audition"
OUT_MP3_DIR = ROOT_DIR / "public" / "audio" / "vi-south"
MANIFEST_TS = ROOT_DIR / "src" / "engine" / "vietnamese" / "audioManifest.ts"
REPORT_JSON = ROOT_DIR / "scripts" / "vn-audio-report.json"
README_MD = OUT_MP3_DIR / "README.md"

SOUTHERN_FEMALE_PRESETS = [
    "Thục Đoan",
    "Mỹ Duyên",
    "Kim Thanh",
    "Thùy Dung",
]

AUDITION_CLIP_IDS = [
    "sample_greeting",
    "onset_g",
    "onset_tr",
    "rime_it",
    "rime_ep",
    "syl_ech",
    "syl_but",
    "syl_coc_uong",
    "word_ca",
    "word_keo",
    "sent_be_di_hoc",
]

SHORT_CATEGORIES = {"onset", "rime", "syllable"}
PHONICS_TONES = {"ngang", "sac", "huyen", "hoi", "nga", "nang"}


def clip_relative_path(cid: str) -> Path:
    """Deterministic subdirectory mapping matching src/engine/vietnamese/audioPaths.ts."""
    if cid.startswith("onset_"):
        return Path("onsets") / f"{cid}.mp3"
    if cid.startswith("rime_"):
        return Path("rimes") / f"{cid}.mp3"
    if cid.startswith("tone_"):
        return Path("tones") / f"{cid}.mp3"
    if cid.startswith("word_"):
        return Path("words") / f"{cid}.mp3"
    if cid.startswith("sent_"):
        return Path("sentences") / f"{cid}.mp3"
    if cid.startswith("spell_"):
        return Path("spelling") / f"{cid}.mp3"
    if cid.startswith("syl_"):
        parts = cid.split("_")
        if len(parts) == 4 and parts[3] in PHONICS_TONES:
            return Path("syllables") / parts[2] / f"{cid}.mp3"
        return Path("syllables") / "legacy" / f"{cid}.mp3"
    return Path("misc") / f"{cid}.mp3"


def migrate_flat_mp3s() -> int:
    """Moves any legacy flat public/audio/vi-south/*.mp3 files into their organized subdirectories."""
    moved = 0
    for flat_path in list(OUT_MP3_DIR.glob("*.mp3")):
        target_path = OUT_MP3_DIR / clip_relative_path(flat_path.stem)
        target_path.parent.mkdir(parents=True, exist_ok=True)
        if not target_path.exists():
            shutil.move(str(flat_path), str(target_path))
            moved += 1
        elif flat_path.stat().st_size == target_path.stat().st_size:
            flat_path.unlink()
    return moved


def slugify_voice(name: str) -> str:
    replacements = str.maketrans(
        "àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ"
        "ÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ",
        "aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd"
        "AAAAAAAAAAAAAAAAAEEEEEEEEEEEIIIIIOOOOOOOOOOOOOOOOOUUUUUUUUUUUYYYYYD",
    )
    cleaned = name.translate(replacements).lower()
    return re.sub(r"[^a-z0-9]+", "_", cleaned).strip("_")


def ensure_espeak_env() -> None:
    if shutil.which("espeak-ng"):
        return
    default_dir = Path("C:/Program Files/eSpeak NG")
    if (default_dir / "espeak-ng.exe").exists():
        os.environ["PATH"] = f"{default_dir};{os.environ.get('PATH', '')}"
        os.environ.setdefault("PHONEMIZER_ESPEAK_LIBRARY", str(default_dir / "libespeak-ng.dll"))


def load_overrides() -> dict[str, dict[str, Any]]:
    if not OVERRIDES_JSON.exists():
        return {}
    return json.loads(OVERRIDES_JSON.read_text(encoding="utf-8"))


def prepare_tts_text(item: dict[str, str], override: dict[str, Any] | None) -> str:
    text = (override or {}).get("text", item["text"]).strip()
    if not text:
        return text
    # Adding terminal punctuation helps VieNeu-TTS finish short syllables/rimes cleanly
    if text[-1] not in ".!?":
        text = f"{text}."
    return text


def gentle_trim_and_normalize(
    wav: np.ndarray,
    sr: int,
    *,
    lead_keep_ms: float = 70.0,
    trail_keep_ms: float = 140.0,
    edge_pad_ms: float = 55.0,
    target_rms_db: float = -18.5,
    peak_ceiling: float = 0.88,
) -> np.ndarray:
    """Trim only true silence with generous margins so final Vietnamese stops are preserved."""
    audio = np.asarray(wav, dtype=np.float32).reshape(-1)
    if audio.size == 0:
        return audio

    audio = audio - float(np.mean(audio))
    peak = float(np.max(np.abs(audio)))
    if peak < 1e-5:
        return audio

    # Gentle threshold relative to peak (~ -46 dBFS relative)
    thresh = max(peak * 0.005, 1e-4)
    active = np.flatnonzero(np.abs(audio) > thresh)
    if active.size > 0:
        start = max(0, int(active[0]) - int(sr * lead_keep_ms / 1000.0))
        end = min(audio.size, int(active[-1]) + int(sr * trail_keep_ms / 1000.0))
        audio = audio[start:end]

    # Consistent loudness across ultra-short syllables and longer sentences
    rms_active = np.abs(audio) > (peak * 0.02)
    if np.any(rms_active):
        rms = float(np.sqrt(np.mean(np.square(audio[rms_active]))))
    else:
        rms = float(np.sqrt(np.mean(np.square(audio))))

    if rms > 1e-5:
        target_rms = 10.0 ** (target_rms_db / 20.0)
        gain = min(target_rms / rms, peak_ceiling / float(np.max(np.abs(audio))))
        # Clamp extreme boost on nearly silent clips
        gain = min(gain, 12.0)
        audio = audio * gain

    # Short soft fade-in / fade-out (8ms) to avoid clicks without cutting consonants
    fade_len = min(int(sr * 0.008), audio.size // 4)
    if fade_len > 1:
        audio[:fade_len] *= np.linspace(0.0, 1.0, fade_len, dtype=np.float32)
        audio[-fade_len:] *= np.linspace(1.0, 0.0, fade_len, dtype=np.float32)

    pad = np.zeros(int(sr * edge_pad_ms / 1000.0), dtype=np.float32)
    return np.concatenate([pad, audio, pad])


def encode_mp3(
    wav_path: Path,
    mp3_path: Path,
    *,
    sample_rate: int = 48000,
    bitrate: str = "64k",
) -> None:
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(wav_path),
        "-af",
        "alimiter=limit=0.95",
        "-codec:a",
        "libmp3lame",
        "-ac",
        "1",
        "-ar",
        str(sample_rate),
        "-b:a",
        bitrate,
        str(mp3_path),
    ]
    subprocess.run(cmd, check=True)


def probe_duration(media_path: Path) -> float:
    if not media_path.exists():
        return 0.0
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "csv=p=0",
            str(media_path),
        ],
        text=True,
    ).strip()
    return float(out) if out else 0.0


def resolve_voice_id(tts, requested: str | None) -> str:
    voices = tts.list_preset_voices()
    if requested:
        for desc, vid in voices:
            if requested.lower() == str(vid).lower() or requested.lower() in desc.lower():
                return str(vid)
        available = ", ".join(str(vid) for _, vid in voices)
        raise RuntimeError(f"Voice '{requested}' not found. Available: {available}")

    for target in SOUTHERN_FEMALE_PRESETS:
        for desc, vid in voices:
            if target.lower() in desc.lower() or target.lower() in str(vid).lower():
                return str(vid)

    for desc, vid in voices:
        if "nam" in desc.lower() or "south" in desc.lower():
            return str(vid)

    raise RuntimeError("No Southern Vietnamese preset voice found in VieNeu-TTS.")


def synth_clip_to_mp3(
    tts,
    item: dict[str, str],
    mp3_path: Path,
    *,
    voice_id: str | None,
    ref_audio: str | None,
    override: dict[str, Any] | None,
    temperature: float,
    top_p: float,
    sample_rate: int,
    bitrate: str,
    max_retries: int = 2,
) -> tuple[np.ndarray, int, float, int]:
    """Synthesize with basic duration QA & retry for cut-off/babbling short clips."""
    tts_text = prepare_tts_text(item, override)
    category = item["category"]
    min_dur = 0.30 if category in SHORT_CATEGORIES else 0.40
    max_dur = 2.10 if category in SHORT_CATEGORIES else (4.50 if category in {"word", "spelling"} else 7.50)

    infer_kwargs: dict[str, Any] = {
        "text": tts_text,
        "temperature": temperature,
        "top_p": top_p,
        "apply_watermark": False,
    }
    if ref_audio:
        infer_kwargs["ref_audio"] = ref_audio
    elif voice_id:
        infer_kwargs["voice"] = voice_id

    if override:
        if "phoneme_dict" in override:
            infer_kwargs["phoneme_dict"] = override["phoneme_dict"]
        if "text_overrides" in override:
            infer_kwargs["text_overrides"] = override["text_overrides"]

    sr = int(getattr(tts, "sample_rate", 48000))
    best_audio = np.array([], dtype=np.float32)
    best_dur = 0.0
    attempts = 0

    for attempt in range(max_retries + 1):
        attempts = attempt + 1
        raw_wav = tts.infer(**infer_kwargs)
        processed = gentle_trim_and_normalize(raw_wav, sr)
        dur = processed.size / float(sr) if sr > 0 else 0.0

        # Pick the first in-range result, otherwise keep the most plausible one
        if min_dur <= dur <= max_dur:
            best_audio = processed
            best_dur = dur
            break
        if best_audio.size == 0 or abs(dur - 0.7) < abs(best_dur - 0.7):
            best_audio = processed
            best_dur = dur

    tmp_wav = TMP_WAV_DIR / f"{mp3_path.parent.name}_{item['id']}.wav"
    TMP_WAV_DIR.mkdir(parents=True, exist_ok=True)
    sf.write(str(tmp_wav), best_audio, sr)
    encode_mp3(tmp_wav, mp3_path, sample_rate=sample_rate, bitrate=bitrate)
    tmp_wav.unlink(missing_ok=True)

    final_dur = probe_duration(mp3_path)
    return best_audio, sr, final_dur, attempts


def write_manifest_ts(clip_ids: list[str]) -> None:
    lines = [
        "/**",
        " * Auto-generated by scripts/generate-vi-audio.py.",
        " * Lists all Southern MP3 clips present in public/audio/vi-south/.",
        " */",
        "export const VN_AUDIO_BASE_PATH = '/audio/vi-south';",
        "",
        "export const VN_AVAILABLE_AUDIO_IDS: ReadonlySet<string> = new Set<string>([",
    ]
    for cid in sorted(clip_ids):
        lines.append(f"  '{cid}',")
    lines.append("]);")
    lines.append("")
    MANIFEST_TS.write_text("\n".join(lines), encoding="utf-8")


def write_readme(
    items: list[dict[str, str]],
    *,
    voice_label: str,
    sample_rate: int,
    bitrate: str,
) -> None:
    lines = [
        "# Gói Âm Thanh Tiếng Việt (Giọng Nữ Miền Nam)",
        "",
        f"Các file `.mp3` trong thư mục này được tạo bằng **VieNeu-TTS v3 Turbo** (giọng `{voice_label}`, nén mono `{sample_rate // 1000}kHz / {bitrate}`).",
        "",
        "## Cách thay bằng giọng người nhà (mẹ / chị)",
        "1. Thu âm từ/cụm từ tương ứng trong bảng bên dưới, xuất ra `.mp3`.",
        "2. Đặt đúng tên file `<clipId>.mp3` và ghi đè vào thư mục này.",
        "3. Không cần sửa mã nguồn ứng dụng.",
        "",
        "| File MP3 | Nội dung đọc | Nhóm |",
        "| --- | --- | --- |",
    ]
    for item in items:
        lines.append(f"| `{item['id']}.mp3` | {item['text']} | {item['category']} |")
    lines.append("")
    README_MD.write_text("\n".join(lines), encoding="utf-8")


def run_audition(
    tts,
    all_items: list[dict[str, str]],
    overrides: dict[str, dict[str, Any]],
    args: argparse.Namespace,
) -> int:
    item_by_id = {it["id"]: it for it in all_items}
    selected = [item_by_id[cid] for cid in AUDITION_CLIP_IDS if cid in item_by_id]
    if not selected:
        print("No audition items matched.", file=sys.stderr)
        return 1

    voices_to_test = (
        [v.strip() for v in args.audition_voices.split(",") if v.strip()]
        if args.audition_voices
        else SOUTHERN_FEMALE_PRESETS
    )

    AUDITION_DIR.mkdir(parents=True, exist_ok=True)
    report_lines = [
        "# So sánh 4 giọng nữ miền Nam (VieNeu-TTS v3 Turbo)",
        "",
        f"- Tham số: `temperature={args.temperature}`, `top_p={args.top_p}`, MP3 `{args.sample_rate // 1000}kHz / {args.bitrate} mono`.",
        f"- Số clip mẫu: `{len(selected)}` (gồm các clip cũ bị cụt `< 0.25s`).",
        "",
        "## Nghe gộp từng giọng (1 file nghe trọn bộ)",
        "",
    ]

    summary_rows: dict[str, list[dict[str, Any]]] = {}

    for voice_name in voices_to_test:
        vid = resolve_voice_id(tts, voice_name)
        slug = slugify_voice(voice_name)
        voice_dir = AUDITION_DIR / slug
        voice_dir.mkdir(parents=True, exist_ok=True)
        print(f"\n=== Auditioning voice: {voice_name} (id={vid}) ===")

        reel_parts: list[np.ndarray] = []
        reel_sr = 48000
        pause = None
        rows: list[dict[str, Any]] = []
        t0 = time.time()

        for idx, item in enumerate(selected, start=1):
            mp3_path = voice_dir / f"{item['id']}.mp3"
            wav_arr, sr, new_dur, attempts = synth_clip_to_mp3(
                tts,
                item,
                mp3_path,
                voice_id=vid,
                ref_audio=None,
                override=overrides.get(item["id"]),
                temperature=args.temperature,
                top_p=args.top_p,
                sample_rate=args.sample_rate,
                bitrate=args.bitrate,
            )
            reel_sr = sr
            if pause is None:
                pause = np.zeros(int(sr * 0.45), dtype=np.float32)
            reel_parts.append(wav_arr)
            reel_parts.append(pause)

            old_mp3 = OUT_MP3_DIR / f"{item['id']}.mp3"
            old_dur = probe_duration(old_mp3) if old_mp3.exists() else 0.0
            size_kb = mp3_path.stat().st_size / 1024.0
            rows.append(
                {
                    "id": item["id"],
                    "text": item["text"],
                    "category": item["category"],
                    "old_dur": round(old_dur, 2),
                    "new_dur": round(new_dur, 2),
                    "size_kb": round(size_kb, 1),
                    "attempts": attempts,
                }
            )
            print(
                f"  [{idx}/{len(selected)}] {item['id']:<15} '{item['text']}' "
                f"old={old_dur:.2f}s -> new={new_dur:.2f}s ({size_kb:.1f} KB, try={attempts})"
            )

        # Save combined audition reel for easy listening
        reel_wav_path = TMP_WAV_DIR / f"preview_{slug}.wav"
        reel_mp3_path = AUDITION_DIR / f"preview_{slug}.mp3"
        sf.write(str(reel_wav_path), np.concatenate(reel_parts), reel_sr)
        encode_mp3(reel_wav_path, reel_mp3_path, sample_rate=args.sample_rate, bitrate=args.bitrate)
        reel_wav_path.unlink(missing_ok=True)
        reel_dur = probe_duration(reel_mp3_path)
        elapsed = time.time() - t0
        print(f"  -> Combined reel: {reel_mp3_path.name} ({reel_dur:.1f}s, generated in {elapsed:.1f}s)")

        report_lines.append(
            f"- **{voice_name}**: `preview_{slug}.mp3` ({reel_dur:.1f}s, {reel_mp3_path.stat().st_size / 1024:.0f} KB) — thư mục `{slug}/`"
        )
        summary_rows[voice_name] = rows

    report_lines.extend(["", "## Bảng so sánh thời lượng (cũ → mới)", ""])
    header = "| Clip | Nội dung | Cũ | " + " | ".join(voices_to_test) + " |"
    sep = "| --- | --- | --- | " + " | ".join("---" for _ in voices_to_test) + " |"
    report_lines.extend([header, sep])

    for i, item in enumerate(selected):
        old_d = summary_rows[voices_to_test[0]][i]["old_dur"]
        cols = [f"{summary_rows[v][i]['new_dur']:.2f}s" for v in voices_to_test]
        report_lines.append(
            f"| `{item['id']}` | {item['text']} | {old_d:.2f}s | " + " | ".join(cols) + " |"
        )

    report_path = AUDITION_DIR / "report.md"
    report_path.write_text("\n".join(report_lines) + "\n", encoding="utf-8")
    print(f"\nAudition complete. Report written to {report_path}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", type=str, default=None, help="Preset Southern female voice name")
    parser.add_argument("--ref-audio", type=str, default=None, help="Optional 3-5s reference WAV for voice cloning")
    parser.add_argument("--audition", action="store_true", help="Generate comparison samples for all 4 Southern female voices")
    parser.add_argument("--audition-voices", type=str, default=None, help="Comma-separated voice names for --audition")
    parser.add_argument("--test-only", action="store_true", help="Only generate sample_greeting.mp3")
    parser.add_argument("--only", type=str, default=None, help="Comma-separated clip IDs to generate")
    parser.add_argument("--category", type=str, default=None, help="Only generate clips in this category")
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    parser.add_argument("--temperature", type=float, default=0.65, help="Sampling temperature (default 0.65 for clarity)")
    parser.add_argument("--top-p", type=float, default=0.9, help="Top-p sampling")
    parser.add_argument("--sample-rate", type=int, default=48000, help="Output MP3 sample rate (Hz)")
    parser.add_argument("--bitrate", type=str, default="64k", help="Output MP3 bitrate")
    args = parser.parse_args()

    if not ITEMS_JSON.exists():
        print(f"Missing {ITEMS_JSON}. Run export-vn-audio-manifest.ts first.", file=sys.stderr)
        return 1

    ensure_espeak_env()
    TMP_WAV_DIR.mkdir(parents=True, exist_ok=True)
    OUT_MP3_DIR.mkdir(parents=True, exist_ok=True)
    migrated_count = migrate_flat_mp3s()
    if migrated_count:
        print(f"Migrated {migrated_count} existing flat MP3 files into organized subdirectories.")

    all_items: list[dict[str, str]] = json.loads(ITEMS_JSON.read_text(encoding="utf-8"))
    overrides = load_overrides()

    from vieneu import Vieneu  # type: ignore

    tts = Vieneu()

    if args.audition:
        return run_audition(tts, all_items, overrides, args)

    items = list(all_items)
    if args.test_only:
        items = [it for it in items if it["id"] == "sample_greeting"]
    if args.category:
        wanted_cats = {c.strip() for c in args.category.split(",") if c.strip()}
        items = [it for it in items if it["category"] in wanted_cats]
    if args.only:
        wanted_ids = {c.strip() for c in args.only.split(",") if c.strip()}
        items = [it for it in items if it["id"] in wanted_ids]

    voice_id = None if args.ref_audio else resolve_voice_id(tts, args.voice)
    voice_label = f"clone:{Path(args.ref_audio).name}" if args.ref_audio else str(voice_id)
    print(f"Using voice: {voice_label} | items: {len(items)} | MP3: {args.sample_rate}Hz / {args.bitrate}")

    report_items: list[dict[str, Any]] = []
    flagged: list[str] = []
    total = len(items)

    generated_since_checkpoint = 0
    for idx, item in enumerate(items, start=1):
        cid = item["id"]
        mp3_path = OUT_MP3_DIR / clip_relative_path(cid)
        mp3_path.parent.mkdir(parents=True, exist_ok=True)
        if mp3_path.exists() and not args.force and mp3_path.stat().st_size > 500:
            continue

        _, _, dur, attempts = synth_clip_to_mp3(
            tts,
            item,
            mp3_path,
            voice_id=voice_id,
            ref_audio=args.ref_audio,
            override=overrides.get(cid),
            temperature=args.temperature,
            top_p=args.top_p,
            sample_rate=args.sample_rate,
            bitrate=args.bitrate,
        )
        size_kb = mp3_path.stat().st_size / 1024.0
        min_ok = 0.28 if item["category"] in SHORT_CATEGORIES else 0.35
        ok = dur >= min_ok
        if not ok:
            flagged.append(cid)

        report_items.append(
            {
                "id": cid,
                "text": item["text"],
                "category": item["category"],
                "duration_sec": round(dur, 3),
                "size_kb": round(size_kb, 1),
                "attempts": attempts,
                "ok": ok,
            }
        )
        status = "OK" if ok else "SHORT!"
        print(f"[{idx}/{total}] {status:<6} {mp3_path.name:<28} {dur:.2f}s  {size_kb:.1f}KB  ({item['text']})", flush=True)

        generated_since_checkpoint += 1
        if generated_since_checkpoint >= 500:
            checkpoint_ids = [p.stem for p in OUT_MP3_DIR.rglob("*.mp3") if p.stat().st_size > 500]
            write_manifest_ts(checkpoint_ids)
            generated_since_checkpoint = 0

    all_mp3_paths = [p for p in OUT_MP3_DIR.rglob("*.mp3") if p.stat().st_size > 500]
    all_mp3_ids = [p.stem for p in all_mp3_paths]
    write_manifest_ts(all_mp3_ids)
    write_readme(
        all_items,
        voice_label=voice_label,
        sample_rate=args.sample_rate,
        bitrate=args.bitrate,
    )
    REPORT_JSON.write_text(
        json.dumps(
            {
                "voice": voice_label,
                "sample_rate": args.sample_rate,
                "bitrate": args.bitrate,
                "temperature": args.temperature,
                "generated_count": len(report_items),
                "flagged_short": flagged,
                "items": report_items,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    total_mb = sum(p.stat().st_size for p in all_mp3_paths) / (1024 * 1024)
    print(
        f"Done. Active manifest clips: {len(all_mp3_ids)} ({total_mb:.2f} MB total). "
        f"Flagged short: {len(flagged)}"
    )
    if flagged:
        print("Flagged IDs:", ", ".join(flagged))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
