#!/usr/bin/env python3
"""Makes sw.js from sw.src.js. Run it before every push, or phones keep the old copy of the games."""
import hashlib, json, pathlib
root = pathlib.Path(__file__).resolve().parent
kinds = {'.html', '.css', '.js', '.jpg', '.png', '.svg', '.json', '.woff2'}
files = {}
for f in sorted(root.rglob('*')):
    p = f.relative_to(root).as_posix()
    if f.is_file() and f.suffix in kinds and not p.startswith('.') and p not in ('sw.js', 'sw.src.js'):
        files[p] = hashlib.sha256(f.read_bytes()).hexdigest()[:8]
(root / 'sw.js').write_text((root / 'sw.src.js').read_text().replace('/*FILES*/{}', json.dumps(files, separators=(',', ':'))))
print(len(files), 'files,', sum((root / p).stat().st_size for p in files) // 1024, 'KB')
