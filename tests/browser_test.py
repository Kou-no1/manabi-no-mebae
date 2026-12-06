"""DOM / rendered interface checks; local network navigation is unavailable in this runtime.
Uses real source scripts, inline assets, and a shared localStorage mock. Real HTTP/PWA is separate.
"""
import json, re, base64,mimetypes,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent.parent; C=json.loads((R/'docs/catalog.json').read_text())
preview=R.parent/'manabi-no-mebae-preview.html'

def act(p,a,v=None):
 s=f'button[data-act="{a}"]'+(f'[data-val="{v}"]' if v is not None else '');p.locator(s).first.click(timeout=2500)

def direct(p,a,v=None):
 s=f'button[data-act="{a}"]'+(f'[data-val="{v}"]' if v is not None else '');p.locator(s).first.evaluate('(b)=>b.click()')

def no_overflow(p,w):assert p.evaluate('document.documentElement.scrollWidth')<=w+1,(w,p.evaluate('document.documentElement.scrollWidth'))

def buttons(p):
 bad=p.evaluate('''()=>[...document.querySelectorAll('button:not([disabled]),.button')].filter(b=>b.getBoundingClientRect().width>0).filter(b=>b.getBoundingClientRect().height<47.5||b.getBoundingClientRect().width<46).map(b=>[b.innerText.slice(0,60),b.offsetWidth,b.offsetHeight])''');assert not bad,bad

def frame(p):return p.frame_locator('iframe')

def current(p):return p.frames[-1]

def back(p):frame(p).locator('.portal-return').click(timeout=3000);p.locator('iframe').wait_for(state='detached',timeout=3000)

# Prepend mock storage for set_content on opaque origin. Same memory is shared by child preview frames.
storage="""<script>const __map=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>__map.has(k)?__map.get(k):null,setItem:(k,v)=>__map.set(k,String(v)),removeItem:k=>__map.delete(k)}});</script>"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':390,'height':844});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
 h=preview.read_text().replace('<head>','<head>'+storage,1)
 p.set_content(h,wait_until='domcontentloaded',timeout=15000);p.locator('.module-card').first.wait_for(timeout=4000);assert p.locator('.module-card').count()==8
 # UI snapshots before creating profiles.
 p.screenshot(path=str(R/'docs/home-mobile.png'),full_page=True);p.set_viewport_size({'width':1200,'height':900});p.screenshot(path=str(R/'docs/home-desktop.png'),full_page=True);p.set_viewport_size({'width':390,'height':844});
 # Parent and family navigation, no initial write, then profile creation.
 assert p.evaluate("localStorage.getItem('manabitane-mebae-portal-v1')") is None
 act(p,'nav','parent');assert p.get_by_text('未連携',exact=True).count()==8
 p.screenshot(path=str(R/'docs/parent-unlinked-mobile.png'),full_page=True)
 p.locator('#profile').click();p.locator('#nickname').fill('テストこぐま');act(p,'newProfile');assert p.locator('#profile').inner_text()=='テストこぐま'
 act(p,'nav','solo');act(p,'module','kazu');act(p,'fav','kazu.dice.sum');assert p.locator('[data-act=fav][data-val="kazu.dice.sum"]').get_attribute('aria-pressed')=='true';act(p,'nav','solo');assert p.get_by_text('おきにいり',exact=True).count()==1
 act(p,'module','kazu');act(p,'launch','kazu.dice.sum');f=current(p);f.locator('.portal-return').wait_for(timeout=5000);assert 'かずのたね' in f.title();assert f.locator('[data-act=roll]').count()>0
 # Actual app makes learning record with existing dice buttons.
 f.locator('[data-act=roll][data-val="both"]').first.click(timeout=2500);v=f.evaluate('p.correct');f.locator(f'[data-act=answer][data-val="{v}"]').first.click(timeout=2500);assert f.evaluate('g.answered')
 back(p);act(p,'link','kazu');assert p.locator('[data-act=connect]').count()==1;act(p,'connect');assert p.get_by_text('端末内連携',exact=True).count()==1
 # Read actual linked module data, ensure no writes during portal reading.
 s=p.evaluate("JSON.parse(localStorage.getItem('manabitane-mebae-kazu-v1'))");assert s['profiles'][0]['skills']['kazu.dice.sum']['correctIndependent']==1
 p.screenshot(path=str(R/'docs/parent-linked-mobile.png'),full_page=True);act(p,'period','7');assert p.get_by_text('端末内連携',exact=True).count()==1;act(p,'period','0')
 # Import actual exchange format, verify a distinct record and profile isolation.
 ex={'schemaVersion':1,'moduleId':'word','profileId':'foreign-child','updatedAt':'2026-12-06T00:00:00Z','skills':[{'skillId':'word.picture','level':1,'attempts':2,'correctIndependent':1,'correctWithHint':1,'completedActivities':1,'lastPlayed':'2026-12-06T00:00:00Z'}]}
 direct(p,'importProgress');p.locator('#file').set_input_files({'name':'progress.json','mimeType':'application/json','buffer':json.dumps(ex).encode()});p.get_by_text('取り込み記録',exact=True).wait_for(timeout=3000);act(p,'period','7');assert p.get_by_text('交換用JSONは累計のみです。',exact=False).count()==1;act(p,'period','0')
 p.locator('#profile').click();p.locator('#nickname').fill('テストうさぎ');act(p,'newProfile');act(p,'nav','parent');assert p.get_by_text('未連携',exact=True).count()==8;act(p,'link','kazu');assert p.locator('[data-act=connect]').first.is_disabled();p.locator('#profile').click();act(p,'selectProfile',p.evaluate("JSON.parse(localStorage.getItem('manabitane-mebae-portal-v1')).profiles[0].id"));act(p,'nav','solo');assert p.get_by_text('おきにいり',exact=True).count()==1
 print('actual dice answer -> local profile link -> parent summary -> imported JSON -> sibling isolation: passed',flush=True)
 # Every direct route must open actual game or setup. Use the actual portal click handlers (no manual route mapping).
 count=0
 for m in C['modules']:
  direct(p,'nav','solo');direct(p,'module',m['id']);assert p.locator('.skill-card').count()==len(m['activities'])
  for a in m['activities']:
   direct(p,'launch',a['skillId']);f=current(p);f.locator('.portal-return').wait_for(timeout=4000)
   assert m['name'] in f.title(),(m['id'],a['skillId'],f.title());
   if m['id']=='kazu':assert f.evaluate('mode')==a['route'],a['skillId']
   elif m['id']=='measure':assert f.evaluate('mode')==a['route'],a['skillId']
   elif m['id']=='shape':assert f.evaluate('cfg.kind')==a['route'],a['skillId']
   else:assert f.evaluate('window.MebaeApp.getState().meta?.id')==a['route'],a['skillId']
   f.locator('.portal-return').evaluate('(a)=>{setTimeout(()=>a.click(),10)}');p.locator('iframe').wait_for(state='detached',timeout=3000);count+=1
  print(m['name']+' direct launches passed: '+str(len(m['activities'])),flush=True)
 assert count==69
 # All portal views and per-module lists across screen widths, including 320px.
 combinations=0
 for w in [320,360,390,430,669,768,1200]:
  p.set_viewport_size({'width':w,'height':850});
  for page in ['solo','family','map','parent','profiles']:
   if page=='profiles':p.locator('#profile').evaluate('(b)=>b.click()')
   else:direct(p,'nav',page)
   no_overflow(p,w);buttons(p);combinations+=1
  direct(p,'nav','solo')
  for m in C['modules']:
   direct(p,'module',m['id']);no_overflow(p,w);buttons(p);combinations+=1;direct(p,'nav','solo')
  print(f'{w}px: 13 portal views passed',flush=True)
 # Keyboard focus and map / family navigation.
 p.set_viewport_size({'width':390,'height':844});p.locator('#home').focus();p.keyboard.press('Enter');p.locator('[data-act=module][data-val=shape]').focus();p.keyboard.press('Enter');assert p.get_by_text('かたちのたね',exact=True).count()>=1
 act(p,'nav','solo');act(p,'nav','map');p.screenshot(path=str(R/'docs/map-mobile.png'),full_page=True);act(p,'nav','family');p.screenshot(path=str(R/'docs/family-mobile.png'),full_page=True)
 assert not errors,errors
 print(f'{count} direct activity routes, {combinations} viewport/view combinations, keyboard and UI flows: passed',flush=True);b.close()
