#!/usr/bin/env python3
"""Build a minimal static release and validate references at a subdirectory URL.
Only the actual runtime is copied; development files and test screenshots are excluded.
No records, source applications or canonical domain settings are modified.
"""
import argparse, hashlib, json, re, shutil, struct
from html.parser import HTMLParser
from html import escape
from pathlib import Path
from urllib.parse import urlsplit, urljoin, unquote

ROOT = Path(__file__).resolve().parent.parent

class Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links=[]
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('href','src') and value:
                self.links.append(value)
    handle_startendtag=handle_starttag

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',default='dist')
    p.add_argument('--base-url',help='Actual verified HTTPS deployment root, with or without trailing slash')
    args=p.parse_args()
    dest=(ROOT/args.out).resolve()
    # Protect source files against accidental deletion or overwrite.
    if dest.parent!=ROOT or dest.name!='dist':
        p.error('--out must be dist under the project root')
    if args.base_url:
        parsed=urlsplit(args.base_url)
        if parsed.scheme!='https' or not parsed.netloc or parsed.query or parsed.fragment or parsed.username or parsed.password:
            p.error('--base-url must be an absolute HTTPS URL without credentials, query or fragment')
        base=args.base_url.rstrip('/')+'/'
    else:
        base='https://release-check.invalid/manabi-no-mebae/'
    root_url=urlsplit(base)
    if dest.exists():shutil.rmtree(dest)
    dest.mkdir()
    def copy(rel):
        src=ROOT/rel; target=dest/rel
        if not src.is_file() or src.is_symlink():raise ValueError(f'Missing or non-regular runtime file: {rel}')
        target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,target)
    # Curated top-level runtime, all source-controlled runtime assets and per-app code.
    for rel in ['.nojekyll','index.html','guide.html','app.js','core.js','catalog.js','style.css','sw.js','manifest.webmanifest','robots.txt','docs/catalog.json']:
        copy(rel)
    for f in ROOT.joinpath('assets').rglob('*'):
        if f.is_file():copy(f.relative_to(ROOT))
    catalog=json.loads((ROOT/'docs/catalog.json').read_text(encoding='utf-8'))
    assert len(catalog['modules'])==8 and catalog['menuCount']==62 and catalog['activityCount']==69
    assert len({m['storageKey'] for m in catalog['modules']})==8
    for m in catalog['modules']:
        rel=Path(m['launchPath']).parent
        if rel.parent!=Path('apps') or rel.name!=m['slug']:raise ValueError(f'Invalid app path: {rel}')
        for f in (ROOT/rel).iterdir():
            if f.is_file() and f.suffix in {'.html','.js','.css','.webmanifest'}:copy(f.relative_to(ROOT))
        for f in (ROOT/rel/'assets').rglob('*'):
            if f.is_file():copy(f.relative_to(ROOT))
        copy(rel/'docs/catalog.json')
    # Until operator, rights and real-device checks are complete, keep the candidate out of search indexes.
    # This is not an access restriction. A public repository/Pages URL remains public.
    for html in dest.rglob('*.html'):
        text=html.read_text(encoding='utf-8')
        if re.search(r'<meta\b[^>]*name=["\']robots["\']',text,re.I):raise ValueError(f'Unexpected existing robots meta: {html}')
        extra='<meta name="robots" content="noindex, follow">'
        if args.base_url and html.parent==dest:
            # Canonical/OG use the Pages-configured base, never an assumed custom domain.
            canonical=base if html.name=='index.html' else urljoin(base,html.name)
            extra+=f'<link rel="canonical" href="{escape(canonical,quote=True)}"><meta property="og:url" content="{escape(canonical,quote=True)}">'
            text=text.replace('content="assets/forest.webp"',f'content="{escape(urljoin(base,"assets/forest.webp"),quote=True)}"')
        html.write_text(text.replace('</head>',extra+'</head>',1),encoding='utf-8')
    def local_path(source,ref):
        if ref.startswith(('data:','mailto:','tel:','#','javascript:')):return None
        # The guide deliberately links to the independently published older app.
        if ref=='https://kou-no1.github.io/kazu-no-tane/':return None
        resolved=urlsplit(urljoin(source,ref))
        if (resolved.scheme,resolved.netloc)!=(root_url.scheme,root_url.netloc):return None
        if not resolved.path.startswith(root_url.path):raise ValueError(f'Reference escapes deployment root: {source}: {ref}')
        rel=unquote(resolved.path[len(root_url.path):]);target=(dest/rel).resolve()
        if not target.is_relative_to(dest):raise ValueError(f'Path traversal: {ref}')
        if target.is_dir():target=target/'index.html'
        if not target.is_file():raise ValueError(f'Missing local reference: {source}: {ref} -> {target.relative_to(dest)}')
        return target
    counts={'html':0,'htmlReferences':0,'manifests':0,'pngIcons':0,'workers':0,'cacheReferences':0,'catalogActivities':0}
    for html in sorted(dest.rglob('*.html')):
        source=urljoin(base,html.relative_to(dest).as_posix());parser=Links();parser.feed(html.read_text(encoding='utf-8'));counts['html']+=1
        for ref in parser.links:
            if local_path(source,ref):counts['htmlReferences']+=1
    for f in sorted(dest.rglob('manifest.webmanifest')):
        source=urljoin(base,f.relative_to(dest).as_posix());d=json.loads(f.read_text(encoding='utf-8'));scope=urljoin(source,d['scope']);start=urljoin(source,d['start_url']);ident=urljoin(source,d['id']);
        if not start.startswith(scope) or not ident.startswith(scope) or not scope.startswith(base):raise ValueError(f'Manifest scope error: {f}')
        local_path(source,d['start_url']);local_path(source,d['scope']);counts['manifests']+=1
        for icon in d['icons']:
            img=local_path(source,icon['src']);assert img
            if icon.get('type')=='image/png':
                b=img.read_bytes();assert b[:8]==b'\x89PNG\r\n\x1a\n' and b[12:16]==b'IHDR',img
                w,h=struct.unpack('>II',b[16:24]);assert f'{w}x{h}' in icon['sizes'].split(),img
                counts['pngIcons']+=1
    scopes=set()
    for f in sorted(dest.rglob('sw.js')):
        t=f.read_text(encoding='utf-8');source=urljoin(base,f.relative_to(dest).as_posix());scope=urljoin(source,'./')
        if scope in scopes:raise ValueError(f'Duplicate worker scope: {f}')
        scopes.add(scope);counts['workers']+=1
        files=json.loads(re.search(r'const FILES=(\[.*?\]);',t,re.S)[1]);assert len(files)==len(set(files))
        assert 'self.registration.scope' in t and 'skipWaiting(' not in t and 'clients.claim(' not in t
        for ref in files:
            u=urljoin(scope,ref);assert u.startswith(scope),ref
            assert local_path(scope,ref);counts['cacheReferences']+=1
    for m in catalog['modules']:
        assert local_path(base,m['launchPath']) and local_path(base,m['cover'])
        counts['catalogActivities']+=len(m['activities'])
    assert counts['catalogActivities']==69 and counts['workers']==9 and counts['manifests']==9
    # Full content hashes for the staged runtime, outside the public site.
    hashes={f.relative_to(dest).as_posix():hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(dest.rglob('*')) if f.is_file()}
    report={'baseUrl':args.base_url or None,'simulationUrl':base if not args.base_url else None,'indexing':'noindex candidate; not access control','counts':counts,'files':len(hashes),'bytes':sum(f.stat().st_size for f in dest.rglob('*') if f.is_file()),'sha256':hashes}
    (ROOT/'release-manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in report.items() if k!='sha256'},ensure_ascii=False,indent=2))

if __name__=='__main__':main()
