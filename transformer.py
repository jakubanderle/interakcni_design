import argparse, os, re, shutil, hashlib, json
from pathlib import Path
from urllib.parse import urljoin, urlsplit, quote
from collections import Counter
from bs4 import BeautifulSoup

p=argparse.ArgumentParser(); p.add_argument('source',nargs='?',default='formfactory'); p.add_argument('output',nargs='?',default='formfactory-offline'); a=p.parse_args()
src=Path(a.source).resolve(); out=Path(a.output).resolve()
if not src.is_dir() or out.exists() or src in out.parents: raise SystemExit('Source must exist; output must be a new directory outside source.')
shutil.copytree(src,out,ignore=shutil.ignore_patterns("www.youtube.com","www.youtube-nocookie.com","www.googletagmanager.com")); missing=Counter(); stats=Counter(); base='https://www.formfactory.cz/'
tracking=re.compile(r'googletagmanager|google-analytics|doubleclick|facebook\.net|hotjar|clarity\.ms|onesignal|activehosted|recaptcha|gstatic\.com/recaptcha|bat\.bing',re.I)
# Repair extensionless Bunny CSS downloaded by the original scraper.
aliases = {}
for f in (out/'assets'/'fonts.bunny.net').rglob('css*'):
    if f.is_file() and not f.suffix:
        target = f.with_name(f.name + '.css')
        f.rename(target)
        aliases[f] = target

def local(raw, origin, file, nav=False):
    if not raw or raw.startswith(('#','data:','blob:','mailto:','tel:','javascript:')): return raw
    u=urlsplit(urljoin(origin,raw)); path=u.path.lstrip('/'); target=None
    if nav and u.netloc in ('www.formfactory.cz','formfactory.cz'):
        t=out/path/'index.html'
        if t.is_file(): target=t
    if target is None:
        t=out/'assets'/u.netloc/path
        if u.query: t=t.with_name(t.stem+'_'+hashlib.sha256(u.query.encode()).hexdigest()[:12]+t.suffix)
        t = aliases.get(t,t)
        if t.is_file(): target=t
        elif re.search(r'\.(jpg|jpeg|png|webp|gif)$',path,re.I):
            # Responsive image variants may be the only downloaded copies.
            stem=re.sub(r'-\d+x\d+$','',t.stem)
            candidates=[x for x in t.parent.glob(stem+'*'+t.suffix) if x.is_file() and re.fullmatch(re.escape(stem)+r'(?:-\d+x\d+)?',x.stem)]
            if candidates: target=max(candidates,key=lambda x:x.stat().st_size); stats['image_fallback']+=1
    if target is None:
        missing[u.geturl()]+=1; return '#' if nav else raw
    return quote(os.path.relpath(target,file.parent).replace(os.sep,'/'),safe='/._-')+ ('#'+u.fragment if u.fragment else '')
def css(s,origin,file):
    s=re.sub(r'url\(\s*([\'\"]?)(.*?)\1\s*\)',lambda m:'url("'+local(m[2],origin,file)+'")',s,flags=re.I)
    return re.sub(r'(@import\s+)([\'\"])(.*?)\2',lambda m:m[1]+'"'+local(m[3],origin,file)+'"',s,flags=re.I)
api=out/'offline-api.js'
api.write_text('''// Synthetic responses; edit these handlers to simulate other states.
window.get = async function(url) { const u=new URL(url, 'https://www.formfactory.cz/'); console.warn('Mock GET',u.pathname); if(u.pathname.endsWith('json-club.php')) return u.searchParams.has('clubid') ? {ID:u.searchParams.get('clubid'),type:[],slug:''} : []; throw Error('Unmocked GET: '+u.pathname); };
window.post = async function(url,body) { const b=body instanceof FormData || body instanceof URLSearchParams ? body : new URLSearchParams(body); if(b.has('getdate')) return '<option value="2027-01-15">15. 1. 2027</option>'; if(b.has('gettime')) return '<option value="10:00">10:00</option>'; return 'true'; };
window.fetch = async function(url,options={}) { const method=(options.method||'GET').toUpperCase(); const data=method==='GET'?await get(url):await post(url,options.body); return new Response(typeof data==='string'?data:JSON.stringify(data),{status:200}); };
document.addEventListener('submit',e=>{e.preventDefault();},true);
''',encoding='utf-8')
for f in out.rglob('*.css'):
    rel=f.relative_to(out).as_posix(); parts=rel.split('/',2)
    if len(parts)==3 and parts[0]=='assets':
        path=re.sub(r'_[0-9a-f]{12}(?=\.[^.]+$)','',parts[2]); path='css' if parts[1]=='fonts.bunny.net' and path=='css.css' else path; f.write_text(css(f.read_text(encoding='utf-8',errors='replace'),'https://'+parts[1]+'/'+path,f),encoding='utf-8'); stats['css']+=1
for f in out.rglob('*.html'):
    rel=f.relative_to(out).as_posix(); origin=base+rel.removesuffix('index.html'); soup=BeautifulSoup(f.read_text(encoding='utf-8',errors='replace'),'html.parser')
    if not soup.head: continue
    for tag in list(soup.find_all(True)):
        if tag.name is None: continue
        if tag.name=='base' or (tag.name=='meta' and str(tag.get('http-equiv','')).lower() in ('content-security-policy','refresh')): tag.decompose(); continue
        if tag.name=='script' and tag.get('type') not in ('importmap','application/json','application/ld+json') and (tracking.search(str(tag.get('src',''))) or (not tag.get('src') and tracking.search(tag.get_text()))): tag.decompose(); continue
        if tag.name=='script' and tag.get('type')=='importmap' and tag.string:
            try:
                mapping=json.loads(str(tag.string))
                for entries in [mapping.get('imports',{}), *mapping.get('scopes',{}).values()]:
                    for key,value in entries.items():
                        if isinstance(value,str):
                            rewritten=local(value,origin,f)
                            if rewritten != value and not rewritten.startswith(('.', '/', 'http')): rewritten='./'+rewritten
                            entries[key]=rewritten
                tag.string.replace_with(json.dumps(mapping,ensure_ascii=False)); stats['importmap']+=1
            except (ValueError,TypeError): stats['invalid_importmap']+=1
        for attr in ('src','href','poster','data-src','data-lazy-src','data-original','data-background','data-bg'):

            if tag.has_attr(attr): tag[attr]=local(tag[attr],origin,f,tag.name=='a' and attr=='href')
        for attr in ('srcset','data-srcset','data-lazy-srcset'):
            if tag.has_attr(attr) and 'data:' not in tag[attr]: tag[attr]=', '.join(' '.join([local(bits[0],origin,f),*bits[1:]]) for item in tag[attr].split(',') if (bits:=item.split()))
        if tag.has_attr('style'): tag['style']=css(tag['style'],origin,f)
        if tag.name=='style' and tag.string: tag.string.replace_with(css(str(tag.string),origin,f))
        if tag.name=='script' and not tag.get('src') and tag.get('type')!='importmap' and tag.string:
            def replace_asset(m):
                raw=m.group(0); return local(raw,origin,f)
            text=str(tag.string)
            text=re.sub(r'https?://[^\s\"\'<>\\]+?\.(?:jpg|jpeg|png|webp|gif|svg|css|js|woff2?)(?:\?[^\s\"\'<>\\]*)?(?=[\s\"\'<>\\]|$)',replace_asset,text,flags=re.I)
            tag.string.replace_with(text)
        if tag.name=='form': tag['data-original-action']=tag.get('action',''); tag['action']='#'
        if tag.name=='iframe': tag['data-original-src']=tag.get('src',''); tag['src']='about:blank'
    script=soup.new_tag('script',src=os.path.relpath(api,f.parent).replace(os.sep,'/')); soup.head.insert(0,script)
    meta=soup.new_tag('meta'); meta['http-equiv']='Content-Security-Policy'; meta['content']="default-src 'self' file: data: blob:; script-src 'self' file: 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' file: 'unsafe-inline'; connect-src 'none'; form-action 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'"; soup.head.insert(0,meta)
    f.write_text(str(soup),encoding='utf-8'); stats['html']+=1
(out/'offline-report.json').write_text(json.dumps({'processed':dict(stats),'unresolved':dict(missing.most_common())},ensure_ascii=False,indent=2),encoding='utf-8'); print(stats, 'Unresolved URLs:',len(missing))
