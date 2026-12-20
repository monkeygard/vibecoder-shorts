#!/usr/bin/env python3
"""우리는 초보 바이브 코더다 baseUrl 일괄 변경: HTML(canonical·OG·JSON-LD)·sitemap.xml·robots.txt·site.config.json"""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
cfg = json.loads((root / 'site.config.json').read_text(encoding='utf-8'))
old = cfg['baseUrl'].rstrip('/')
if len(sys.argv) < 2:
    print('usage: python3 scripts/set-base-url.py https://new-url')
    sys.exit(1)
new = sys.argv[1].rstrip('/')
for p in list(root.rglob('*.html')) + [root / 'sitemap.xml', root / 'robots.txt']:
    s = p.read_text(encoding='utf-8')
    if old in s:
        p.write_text(s.replace(old, new), encoding='utf-8')
        print('updated', p.relative_to(root))
cfg['baseUrl'] = new
(root / 'site.config.json').write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('baseUrl:', old, '->', new)
