"""Turns the Expo web export into the installable Home Screen app. Usage: package_web.py <export dir> <out dir>"""
import sys,re,shutil,hashlib,json,pathlib as P
I,O=map(P.Path,sys.argv[1:3]); R=P.Path(__file__).parent.parent
shutil.rmtree(O,ignore_errors=True); (O/'media').mkdir(parents=True)
js=next(I.glob('_expo/static/js/web/*.js')).read_text()
for f in (I/'assets/assets').rglob('*.*'):
    r=f.relative_to(I).as_posix(); n='media/'+re.sub(r'\.[0-9a-f]{32}','',f.name); shutil.copy(f,O/n)
    assert '/'+r in js,r; js=js.replace('/'+r,n)
(O/'app.js').write_text(js)
from PIL import Image
icon=Image.open(R/'assets/icon.png')
for s in (180,192,512): icon.resize((s,s),Image.LANCZOS).save(O/f'icon-{s}.png')
(O/'manifest.webmanifest').write_text(json.dumps(dict(name='Sakinah',short_name='Sakinah',id='./',start_url='./',scope='./',display='standalone',orientation='portrait',background_color='#060d1f',theme_color='#060d1f',icons=[dict(src=f'icon-{s}.png',sizes=f'{s}x{s}',type='image/png') for s in (192,512)])))
(O/'index.html').write_text('''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Sakinah</title>
<meta name="description" content="A calm companion for salah, Qur'an, dhikr and reflection.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#060d1f">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Sakinah">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<style>
html,body{height:100%;margin:0;background:#060d1f}
body{overflow:hidden;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}
#root{display:flex;height:100%;flex:1}
@media (display-mode:standalone){html,body,#root{height:100vh}}
#wait{margin:auto;color:#fbf6ea;font:20px Georgia,serif}
</style>
</head>
<body>
<div id="root"><p id="wait">Bismillah…</p></div>
<noscript>Sakinah needs JavaScript.</noscript>
<script src="app.js" defer></script>
<script>
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
navigator.storage?.persist?.().catch(() => {});
</script>
</body>
</html>
''')
files=sorted(f.relative_to(O).as_posix() for f in O.rglob('*') if f.is_file())
h=hashlib.sha256(b''.join((O/f).read_bytes() for f in files)+(R/'tools/sw.js').read_bytes()).hexdigest()[:12]
(O/'sw.js').write_text((R/'tools/sw.js').read_text().replace('__VERSION__','sakinah-'+h).replace('__FILES__',json.dumps(['./']+[f for f in files if f!='index.html'])))
(O/'.nojekyll').write_text('')
print('sakinah-'+h,len(files),'files')
