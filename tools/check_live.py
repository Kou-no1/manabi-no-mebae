#!/usr/bin/env python3
"""Post-deployment check of actual HTTPS runtime files (no browser or user data)."""
from pathlib import Path
from urllib.parse import quote,urljoin,urlsplit
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,sys,time
ROOT=Path(__file__).resolve().parent.parent
manifest=json.loads((ROOT/'release-manifest.json').read_text(encoding='utf-8'))
base=sys.argv[1].rstrip('/')+'/'
assert urlsplit(base).scheme=='https' and urlsplit(base).netloc
assert base==manifest['baseUrl'].rstrip('/')+'/',(base,manifest['baseUrl'])
# GitHub Pages may omit the .nojekyll build marker from the HTTP surface.
files={k:v for k,v in manifest['sha256'].items() if not k.startswith('.')}
def check(item):
    name,expected=item;url=urljoin(base,quote(name))
    for attempt in range(6):
        try:
            with urlopen(Request(url,headers={'User-Agent':'Mebae-release-check/1.0','Cache-Control':'no-cache'}),timeout=15) as r:
                assert r.status==200,name
                assert hashlib.sha256(r.read()).hexdigest()==expected,name
            return
        except Exception:
            if attempt==5:raise
            time.sleep(10)
with ThreadPoolExecutor(max_workers=4) as p:list(p.map(check,files.items()))
print(f'{len(files)} deployed HTTPS files matched release SHA-256: {base}')
