---
name: common-sense-take-studio
description: Repeatable v9 production formula for Kris's "The Common Sense Take" voice-cloned TikTok & YouTube Shorts workflow using Google Drive + Google Colab (Chatterbox TTS + CPU Faster-Whisper + branded 9:16 FFmpeg assembly). Activate whenever Kris asks to create, queue, script, stage, troubleshoot, or batch-produce new voiceovers or vertical Shorts/TikTok videos for The Common Sense Take, KCG Consulting, or Kel's Cozy Corner.
---
# The Common Sense Take — Locked v9 Production Studio Workflow

Use this exact verified **v9 production formula** whenever Kris asks to produce a new TikTok / YouTube Short or voiceover. Every setting below was iteratively tuned (`v1`–`v9`) and verified end-to-end on Colab's T4 GPU.

---

## 1. Google Drive Workspace & IDs (Account: `kris24greer@gmail.com`)

Always use the Google Drive connector or `gdrive` CLI to stage scripts, media, and verify outputs:

| Resource | Purpose | Drive File / Folder ID |
|---|---|---|
| **Root Folder:** `Voice Cloning` | Main studio workspace | `19pR31YZQh-GFaPJ5FFLpp7W4ux_P9zx1` |
| **Master Colab Notebook:** `Kris_Common_Sense_Take_Studio_v4.ipynb` | Live 1-click Colab notebook (v9 engine) | `1aQkgw03HLfKJmTD1Kgtptpg0kJuFKerq` |
| **`scripts_to_generate/`** | Drop **1** clean `.txt` script here per video run | `1WRsgLx6svkfKPQxSXDkXG-I20y1FJDFQ` |
| **`shorts_images/`** | Numbered `01_...`–`11_...` mixed `.mp4` motion clips & `.jpg` stills | `1bsiyD8UThBH1DUeCy-f_HROwe6A8iiv0` |
| **`reference_audio/`** | Golden voice reference (`Dec 20 at 5-45 PM.m4a`) | `1UKBMQlh04zJzcx7wsU69J-Dd9Mqj3P7n` |
| **`brand_assets/`** | Permanent `outro_common_sense_take.jpg` brand card | `13l2A2Mk7ViIyE_GvHXmhcq-lv7XlGD6A` |
| **`music/`** | Optional royalty-free `.mp3` bed (auto-ducks to `-24 dB`) | `1Hd9R24Um9Pj0EovrOuFU66m5py4yBjp5` |
| **`voice_clone_versions/`** | Auto-versioned `v1`..`v9`..`vN` MP3s + `00_VERSION_LOG.txt` | `1RhCDXjDbDu14eGyp8gBISA0pZiCL1yD7` |
| **`generated_ads/`** | Timestamped `.wav` + `.mp3` voiceovers | `1iMnEQTJfh-JRhU9Jcc45NW3JYjATWENc` |
| **`finished_videos/`** | Final 1080×1920 30fps branded `.mp4` Shorts | `1ZvEAsbHxNtv0akUPASJBWr66hLO1nJWL` |
| **`completed_scripts/`** | Auto-archived scripts after generation | `1JJx4hl_aSURZqYG2gmfX65d2fUIR_vr2` |
| **`builder_scripts_queued/`** | Parked AI Builder / passive-income scripts | `1rfIhse4R_DIeKjFn4gLIwrtcT0OvcM_3` |
| **`builder_series_motion_keyframes/`** | 7 hero 9:16 keyframes + I2V prompts | `1EBw7wZ7Rrs810Ex8ZKQb-Lbl8IY2HQLu` |

**Direct Colab URL:** `https://colab.research.google.com/drive/1aQkgw03HLfKJmTD1Kgtptpg0kJuFKerq`

---

## 2. Fast-Turnaround Routine for Every New Short (2–3 Minutes of Agent Prep)

When Kris asks for a new video (aiming for **4–5 Shorts/week**):

1. **Write a TTS-Clean Script (95–145 words = ~45–60s):**
   - Plain conversational prose, **no stage directions**, **no em-dashes (`—`)** (use commas/periods), space compound tech words (`clip art`, not `clipart`), natural 2-sentence paragraphs so `group_thought_blocks` groups cleanly into 6–8 blocks.
   - Save as UTF-8 `.txt` (no BOM) and upload to `scripts_to_generate/` (`1WRsgLx6svkfKPQxSXDkXG-I20y1FJDFQ`).
   - **Important:** For a full video build, keep **ONLY 1 `.txt` script** in `scripts_to_generate/` at a time so Cell 6 pairs the matching visuals with that exact audio. (Park extra queued scripts in `builder_scripts_queued/` or a staging subfolder.)
2. **Stage 10–12 Mixed Visuals in `shorts_images/` (`1bsiyD8UThBH1DUeCy-f_HROwe6A8iiv0`):**
   - Archive previous video's body visuals into a subfolder starting with `_` (e.g., `_ep01_archive/` — Cell 6 ignores `_`-prefixed items and subdirectories).
   - Number new clips/images sequentially (`01_hook.mp4`, `02_scene.jpg`, ..., `11_payoff.jpg`) so each cut lasts ~4–5.5 seconds.
   - Cell 6 automatically appends `brand_assets/outro_common_sense_take.jpg` at the end—do not duplicate the outro in the numbered body cuts.
3. **Hand Kris the 1-Click Colab Link:**
   - Open `https://colab.research.google.com/drive/1aQkgw03HLfKJmTD1Kgtptpg0kJuFKerq` → confirm **T4 GPU** → **Runtime → Run all** → grab finished `.mp4` from `finished_videos/` → **Runtime → Disconnect and delete runtime**.

---

## 3. Locked v9 Technical Formula (Never Regress These!)

If you ever rebuild or edit the Colab notebook, preserve **every single one** of these verified fixes:

### A. Dependencies (Cell 2 — Preserve Colab Native PyTorch/CUDA 13)
- **ALWAYS** install `chatterbox-tts` with `--no-deps`:
  ```bash
  !pip install -q --no-deps chatterbox-tts
  !pip install -q resemble-perth conformer s3tokenizer diffusers transformers safetensors omegaconf librosa einops faster-whisper pydub soundfile
  ```
- Never run plain `pip install chatterbox-tts` (it downgrades PyTorch 2.14 → 2.6 and crashes Colab T4 CUDA).

### B. Reference Audio Conditioning (Cell 3 — Zero-Gasp 12.34s Studio Reference)
- **NEVER** use `ffmpeg silenceremove=stop_periods=1` (it truncates speech at the first internal pause down to ~0.5s, starving Chatterbox and causing laughs/accents). Use `areverse` outer-silence trimming only on future unknown clips, with a hard `>= 5.0s` duration guard.
- For `Dec 20 at 5-45 PM.m4a`, splice exact clean windows aligned to Chatterbox's `ENC_COND_LEN=6.0s` & `DEC_COND_LEN=10.0s`:
  - `[19.90–23.00s]` + `0.16s` gap (excises `23.05–23.38s` inhale) + `[23.42–25.92s]` + `0.24s` gap + `[1.18–7.52s]` = **12.34s @ 24kHz mono**.
- Apply `REF_STUDIO_AF` before conditioning so Chatterbox clones a warm, dry close-mic voice:
  `highpass=f=65,compand=attacks=0.01:decays=0.12:points=-80/-80|-42/-54|-30/-30|0/0,equalizer=f=145:t=q:w=1.0:g=2.5,equalizer=f=520:t=q:w=1.2:g=-2.8,equalizer=f=2400:t=q:w=1.5:g=-1.5,loudnorm=I=-16:TP=-1.5:LRA=11`

### C. Unified-Dialect Chatterbox Generation & Zero-Cutoff QA (Cell 4)
- Lock `model.prepare_conditionals(str(CLEAN_REF), exaggeration=0.50)` **once**, and pass `audio_prompt_path=None` on every `model.generate(...)` call.
- **Verified `chatterbox-tts==0.1.7` Locked Parameters:**
  - `EXAGGERATION = 0.50`
  - `CFG_WEIGHT = 0.55`
  - `TEMPERATURE = 0.62`
  - `MIN_P = 0.08`, `TOP_P = 0.92`, `REPETITION_PENALTY = 1.25`
  - `VOICE_SEED = 42` (retries increment by `+101`), `SPEED_MULTIPLIER = 1.00` (avoid `atempo` shimmer)
  - `BLOCK_PAUSE_MS = 260`, `PARAGRAPH_PAUSE_MS = 380`
- Group scripts into cohesive thought blocks (`min_chars=55, max_chars=260`) — never tiny 4-word fragments.
- **Whisper MUST ALWAYS run on CPU (`device="cpu", compute_type="int8"`)** — Colab T4 uses CUDA 13 and lacks `libcublas.so.12`, so CUDA Whisper crashes!
- **Zero-Cutoff Tail Preservation (`find_natural_speech_end` + `tail_clipped`):**
  - Never hard-cut at `last_word.end + 0.08s` (Whisper stops early on final `-s`, `-le`, `-t`, `-k`).
  - Scan waveform RMS forward past `last_word.end` (`>= 220 ms` floor + `90 ms` release buffer), flag `tail_clipped` if the final word is a truncated prefix of the target word, append `140 ms` quiet room tone after the final block, and use `12 ms` cosine edge fades + `-58 dB` continuous room tone.
- **Broadcast SM7B Mastering Chain (`STUDIO_MASTER_FILTERS`):**
  ```
  highpass=f=65,
  compand=attacks=0.01:decays=0.12:points=-80/-80|-42/-56|-30/-30|0/0,
  equalizer=f=135:t=q:w=0.9:g=4.0,
  equalizer=f=220:t=q:w=1.1:g=2.0,
  equalizer=f=520:t=q:w=1.2:g=-3.5,
  equalizer=f=2400:t=q:w=1.5:g=-2.5,
  equalizer=f=5500:t=q:w=1.2:g=1.2,
  lowpass=f=11000,
  acompressor=threshold=-18dB:ratio=2.8:attack=12:release=140:makeup=2,
  loudnorm=I=-14:TP=-1.0:LRA=9
  ```

### D. Branded 9:16 TikTok/Shorts Assembly (Cell 6)
- Cover **100% of voiceover + `0.15s`** across the body scenes (`math.ceil` exact integer `-frames:v`, `1080×1920`, `30 fps`, `setsar=1`, `-video_track_timescale 90000`, `libx264 high@4.1`) so captions & speech finish cleanly before cutting to the `2.4s` **Brand Outro Card** (`brand_assets/outro_common_sense_take.jpg` + `FOLLOW FOR MORE THAT WORKS`).
- Burn TikTok/Shorts safe-zone ASS overlays (`THE COMMON SENSE TAKE` intro pill `0–2.5s`, subtle persistent watermark, bold white/black-outline captions at `MarginV=360`) using CPU `faster-whisper` wrapped in `try/except` fallback so the branded `.mp4` always exports.
- Mix optional `music/` track with `amix=inputs=2:duration=first:dropout_transition=2:normalize=0` at `-24 dB` into `48 kHz` stereo AAC (`192k`).
