"""Build a single-file offline demo of the actual 8 bundled apps. No server needed.
Storage is browser-dependent for file URLs. If denied, use a temporary in-memory store only.
The shipped website uses ordinary relative navigation and native localStorage instead.
"""
import json,re,base64,mimetypes,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else R.parent/'manabi-no-mebae-preview.html'
cat=json.loads((R/'docs/catalog.json').read_text())

def inline(folder,file='index.html'):
 h=(folder/file).read_text();h=re.sub(r'<link[^>]*rel="manifest"[^>]*>','',h)
 h=re.sub(r'<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>',lambda m:'<style>'+ (folder/m[1]).read_text()+'</style>',h)
 deferred=[]
 def script(m):
  content='<script>'+ (folder/m[1]).read_text().replace('</script>','<\\/script>')+'</script>'
  if re.search(r'\bdefer\b',m[0].split('>')[0]):deferred.append(content);return ''
  return content
 h=re.sub(r'<script\b[^>]*src="([^"]+)"[^>]*></script>',script,h)
 h=h.replace('</body>',''.join(deferred)+'</body>')
 for asset in sorted((folder/'assets').glob('*'),key=lambda p:-len(p.name)):
  if not asset.is_file() or asset.suffix=='.pdf':continue
  typ=mimetypes.guess_type(asset.name)[0];url=f'data:{typ};base64,'+base64.b64encode(asset.read_bytes()).decode();h=h.replace('assets/'+asset.name,url)
 return h
# localStorage for a file URL or browser sandbox may be unavailable; same-origin srcdoc can reuse preview memory.
mem="""<script>(function(){try{localStorage.getItem('__mebae_probe__')}catch(e){let data=new Map;Object.defineProperty(window,'localStorage',{value:{getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}});window.__MEBAE_TEMP_STORAGE=true}})();</script>"""
child_init="""<script>window.__MEBAE_PREVIEW_PARAMS=__MEBAE_PARAMS__;try{Object.defineProperty(window,'localStorage',{value:parent.localStorage})}catch(e){};</script>"""
apps={}
for m in cat['modules']:
 folder=R/Path(m['launchPath']).parent
 # The child page is a genuine inlined copy of the source app.
 h=inline(folder);h=h.replace('<head>','<head>'+child_init,1);apps[m['launchPath']]=h
pdf=base64.b64encode((R/'assets/teshigoto-a4.pdf').read_bytes()).decode()
guide=inline(R,'guide.html')
# Embedded data safely enclosed in a JSON string, not executed as markup by the parent.
def js(v):return json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
loader='''<script>(function(){'use strict';const pages=APP_DATA,guide=GUIDE_DATA,pdf=PDF_DATA;let frame=null;
const banner=document.createElement('aside');banner.style.cssText='max-width:1120px;margin:0 auto 8px;padding:8px 16px;color:#52637a;font-size:12px;text-align:center';banner.textContent='8領域体験版（単一HTML）。'+(window.__MEBAE_TEMP_STORAGE?'このブラウザーでは一時記録のみです。':'保存はブラウザーのファイルURL設定に依存します。');document.querySelector('header').after(banner);
function show(html){if(frame)frame.remove();frame=document.createElement('iframe');frame.title='学習アプリ';frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#fffdf6;z-index:1000';document.body.append(frame);document.body.style.overflow='hidden';frame.srcdoc=html;}
window.__PORTAL_PREVIEW_LAUNCH=function(url){const [path,params='']=url.split('?');if(!pages[path])return;show(pages[path].replace('__MEBAE_PARAMS__',JSON.stringify('?'+params)));};
window.__PORTAL_PREVIEW_BACK=function(){if(frame){frame.remove();frame=null}document.body.style.overflow='';window.PortalApp?.refresh();};
function openPDF(){const a=document.createElement('a'),b=Uint8Array.from(atob(pdf),c=>c.charCodeAt(0));a.href=URL.createObjectURL(new Blob([b],{type:'application/pdf'}));a.target='_blank';a.rel='noopener';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
window.__PORTAL_PREVIEW_PDF=openPDF;
document.addEventListener('click',e=>{let a=e.target.closest('a');if(!a)return;let h=a.getAttribute('href');if(h==='assets/teshigoto-a4.pdf'){e.preventDefault();openPDF()}else if(h==='guide.html'){e.preventDefault();let g=guide.replace('</body>','<script>document.addEventListener("click",function(e){let a=e.target.closest("a");if(!a)return;let h=a.getAttribute("href");if(h==="index.html"){e.preventDefault();parent.__PORTAL_PREVIEW_BACK()}else if(h==="assets/teshigoto-a4.pdf"){e.preventDefault();parent.__PORTAL_PREVIEW_PDF()}})<\\/script></body>');show(g)}});
})();</script>'''.replace('APP_DATA',js(apps)).replace('GUIDE_DATA',js(guide)).replace('PDF_DATA',js(pdf))
h=inline(R).replace('<head>','<head>'+mem,1).replace('</body>',loader+'</body>');out.write_text(h);print(out,out.stat().st_size)
