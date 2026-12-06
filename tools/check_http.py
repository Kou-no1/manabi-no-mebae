#!/usr/bin/env python3
"""Serve the staged runtime locally at a GitHub Pages-style subpath; check bytes over HTTP.
This is an HTTP transport check, not a browser Service Worker test.
"""
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from urllib.request import urlopen
from urllib.parse import quote
import hashlib,json
ROOT=Path(__file__).resolve().parent.parent
manifest=json.loads((ROOT/'release-manifest.json').read_text(encoding='utf-8'))
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if not self.path.startswith('/manabi-no-mebae/'):
            self.send_error(404);return
        self.path='/dist/'+self.path[len('/manabi-no-mebae/'):]
        return super().do_GET()
with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT))) as server:
    t=Thread(target=server.serve_forever,daemon=True);t.start()
    base=f'http://127.0.0.1:{server.server_port}/manabi-no-mebae/'
    def verify(item):
        name,sha=item
        with urlopen(base+quote(name),timeout=10) as response:
            assert response.status==200,name
            assert hashlib.sha256(response.read()).hexdigest()==sha,name
            if name.endswith('.webmanifest'):
                assert response.headers.get_content_type() in ('application/manifest+json','application/json','application/octet-stream'),name
        return name
    try:
        with ThreadPoolExecutor(max_workers=4) as pool:
            files=list(pool.map(verify,manifest['sha256'].items()))
        cat=json.loads((ROOT/'dist/docs/catalog.json').read_text(encoding='utf-8'))
        for m in cat['modules']:
            for a in m['activities']:
                with urlopen(base+m['launchPath']+'?activity='+quote(a['route']),timeout=10) as response:
                    assert response.status==200
                    assert hashlib.sha256(response.read()).hexdigest()==manifest['sha256'][m['launchPath']]
        print(f'HTTP 200 + SHA-256: {len(files)} files; query routes: {cat["activityCount"]}; PASS')
    finally:server.shutdown();t.join()
