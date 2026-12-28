import sys; sys.path.insert(0,'/tmp/web'); from shot import *
from PIL import Image
N='flight dubai bali maldives kashmir georgia vietnam'.split(); O=R+'/assets/3d/'
open(R+'/_t.html','w').write('<style>body{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas id=c></canvas>')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for tag,W,H,q in(('wide',1600,900,80),('tall',780,1688,78)):
        g=b.new_page(viewport={'width':W,'height':H}); g.on('pageerror',lambda e:print(e)); g.goto(f'http://127.0.0.1:{port}/_t.html')
        g.evaluate("""async()=>{const m=await import('/assets/3d/world.js');await new Promise(r=>{window.w=m.createWorld(document.getElementById('c'),{keep:true,low:false,onTexture:r})})}""")
        for n in N:
            g.evaluate("n=>{w.go(n);w.dolly(n==='flight'?0:1);w.still(4)}",n); f=f'/tmp/web/p_{tag}_{n}.png'; g.screenshot(path=f,timeout=120000); Image.open(f).convert('RGB').save(f'{O}{tag}-{n}.jpg',quality=q,progressive=True,optimize=False)
        g.close()
    b.close()
os.remove(R+'/_t.html')
i=Image.open('/tmp/web/p_wide_kashmir.png').convert('RGB').crop((0,30,1600,870)).resize((1200,630)); i.save(O+'share.jpg',quality=84)
o=Image.new('RGB',(7*285,600))
for k,n in enumerate(N): o.paste(Image.open(f'{O}tall-{n}.jpg').resize((277,600)),(k*285,0))
o.save('/tmp/web/tall.png')
