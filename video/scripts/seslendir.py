"""cues.json -> public/ses/<sahne>-<i>.wav + src/v3/timing.json (saniye).
Kullanım: python3 scripts/seslendir.py [espeak|piper|edge] [piper_model.onnx | edge sesi, ör. tr-TR-AhmetNeural]"""
import json, os, subprocess, sys, wave, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
engine = sys.argv[1] if len(sys.argv) > 1 else 'espeak'
cues = json.loads((root / 'src/v3/cues.json').read_text())
out = root / 'public/ses'; out.mkdir(parents=True, exist_ok=True)
timing = {}
for scene, lines in cues.items():
    timing[scene] = []
    for i, text in enumerate(lines):
        raw = out / f'_{scene}-{i}.wav'; f = out / f'{scene}-{i}.wav'
        if engine == 'piper':
            subprocess.run([sys.executable, '-m', 'piper', '-m', sys.argv[2], '-f', str(raw), '--length-scale', '1.08', '--sentence-silence', '0.0'], input=text.encode(), check=True, capture_output=True)
        elif engine == 'edge':
            subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', sys.argv[2], '--rate=-2%', *(['--proxy', os.environ['HTTPS_PROXY']] if os.environ.get('HTTPS_PROXY') else []), '--text', text, '--write-media', str(raw)], check=True, capture_output=True)
        else:
            subprocess.run(['espeak-ng', '-v', 'tr', '-s', '150', '-w', str(raw), text], check=True)
        # sessizlik kırp + ses seviyesi normalize, 48 kHz stereo
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af',
                        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5,apad=pad_dur=0.05',
                        '-ar', '48000', '-ac', '2', str(f)], check=True)
        raw.unlink()
        with wave.open(str(f)) as w:
            timing[scene].append(round(w.getnframes() / w.getframerate(), 3))
(root / 'src/v3/timing.json').write_text(json.dumps({'engine': engine, 'scenes': timing}, indent=1))
print(json.dumps(timing))
