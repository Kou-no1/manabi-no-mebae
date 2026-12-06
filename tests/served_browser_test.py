#!/usr/bin/env python3
"""Real HTTP browser and PWA acceptance test for CI (not the DOM-only preview).
Requires Playwright's installed Chromium. Run after tools/prepare_site.py.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import quote, urljoin
import json, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
CAT=json.loads((ROOT/'dist/docs/catalog.json').read_text(encoding='utf-8'))
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if not self.path.startswith('/manabi-no-mebae/'):
            self.send_error(404);return
        self.path='/dist/'+self.path[len('/manabi-no-mebae/'):]
        super().do_GET()

def route_check(page,m,a):
    page.locator('.portal-return').wait_for(timeout=10000)
    assert m['name'] in page.title(),m['id']
    expr={'kazu':'mode','measure':'mode','shape':'cfg.kind'}.get(m['id'],'window.MebaeApp.getState().meta?.id')
    assert page.evaluate(expr)==a['route'],(m['id'],a['route'],page.evaluate(expr))

def main():
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT))) as server:
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        base=f'http://127.0.0.1:{server.server_port}/manabi-no-mebae/'
        try:
            with sync_playwright() as pw:
                opts={'args':['--no-sandbox','--disable-dev-shm-usage']}
                if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
                browser=pw.chromium.launch(**opts)
                context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,service_workers='allow')
                page=context.new_page();page.set_default_timeout(12000);errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(base,wait_until='load');page.locator('.module-card').first.wait_for()
                assert page.locator('.module-card').count()==8
                page.wait_for_function('navigator.serviceWorker.getRegistration().then(r=>!!r?.active)',timeout=60000)
                page.reload(wait_until='load');page.wait_for_function('!!navigator.serviceWorker.controller',timeout=30000)
                # From the actually installed portal cache, open each module while offline.
                context.set_offline(True)
                for m in CAT['modules']:
                    a=m['activities'][0]
                    page.goto(urljoin(base,m['launchPath'])+'?activity='+quote(a['route']),wait_until='domcontentloaded')
                    route_check(page,m,a)
                    page.locator('.portal-return').click();page.locator('.module-card').first.wait_for()
                context.set_offline(False)
                # Verify actual served files and URL query decoding for every route (no mock storage).
                count=0
                for m in CAT['modules']:
                    for a in m['activities']:
                        page.goto(urljoin(base,m['launchPath'])+'?activity='+quote(a['route']),wait_until='domcontentloaded')
                        route_check(page,m,a);count+=1
                    page.locator('.portal-return').click();page.locator('.module-card').first.wait_for()
                assert count==69
                # Wait for the per-app workers to activate independently.
                for m in CAT['modules']:
                    scope=urljoin(base,m['launchPath'].rsplit('/',1)[0]+'/')
                    page.wait_for_function('(scope)=>navigator.serviceWorker.getRegistrations().then(rs=>rs.some(r=>r.scope===scope&&r.active))',arg=scope,timeout=60000)
                # Test returning from a now independently cached child scope while offline.
                context.set_offline(True)
                for m in CAT['modules']:
                    a=m['activities'][0]
                    page.goto(urljoin(base,m['launchPath'])+'?activity='+quote(a['route']),wait_until='domcontentloaded')
                    route_check(page,m,a);page.locator('.portal-return').click();page.locator('.module-card').first.wait_for()
                assert not errors,errors
                print('69 real HTTP activity routes; 8 portal-cache offline launches; 8 independent-cache offline launches; PASS')
                browser.close()
        finally:server.shutdown();thread.join()
if __name__=='__main__':main()
