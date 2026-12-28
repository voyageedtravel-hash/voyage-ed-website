"""Same header, footer and look on every page. Safe to run again."""
import re,glob,os,collections
R='/home/claude/voyage-ed-website/';os.chdir(R);C=collections.Counter()
NAV=[('/international','Abroad'),('/domestic','India'),('/special-fares/','Special fares'),('/visa','Visas'),('/education','Training'),('/blog','Guides'),('/lms/login.html','Student login')]
def head(f):
    cur='/'+f[:-5]; cur='/blog' if f.startswith('blog/') else '/special-fares/' if f.startswith('special-fares') else cur
    return '<!--ve-top--><header class="ve-top"><a class="vl" href="/"><img src="/logo.png" alt="Voyage-Ed Travels, home" width="130" height="46"></a><ul id="veMenu">'+''.join(f'<li><a href="{u}"{" aria-current=\"page\"" if u==cur else ""}>{t}</a></li>' for u,t in NAV)+'''</ul><button class="ve-ic ve-find" type="button" aria-label="Search" onclick="document.getElementById('ve-search-trigger')&&document.getElementById('ve-search-trigger').click()"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="8.500" cy="8.500" r="6.500"/><path d="M13.500 13.500L19 19"/></svg></button><a class="ve-cta" href="/#ask" onclick="if(typeof veOpen==='function'){veOpen();return false}">Plan my trip</a><button class="ve-ic ve-burger" type="button" aria-label="Menu" aria-expanded="false" onclick="var m=document.getElementById('veMenu'),o=m.classList.toggle('open');this.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':''"><svg viewBox="0 0 22 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M1 2h20M1 8h20M1 14h13"/></svg></button></header><!--/ve-top-->'''
FOOT='''<!--ve-end--><footer class="ve-end"><div class="g"><div><img src="/logo.png" alt="Voyage-Ed Travels" width="160" height="58" loading="lazy"><p>Suite 315, Regus, 3rd Floor, Block F, GMADA Aerocity, Mohali, Punjab 140306</p></div><div><h3>Trips</h3><a href="/international">Abroad</a><a href="/domestic">India</a><a href="/special-fares/">Special fares</a><a href="/canada-flights">Canada flights</a><a href="/visa">Visas</a></div><div><h3>Voyage-Ed</h3><a href="/education">Training</a><a href="/lms/login.html">Student login</a><a href="/blog">Guides</a><a href="/travel-agent-chandigarh">Find us</a><a href="/privacy-policy">Privacy</a></div><div><h3>Talk to us</h3><a href="tel:+917009659048">+91 70096 59048</a><a href="tel:+919818794296">+91 98187 94296</a><a href="mailto:enquiry@voyage-ed.com">enquiry@voyage-ed.com</a><a href="https://www.instagram.com/voyage.ed" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/share/1Eo7P7LuBf/" target="_blank" rel="noopener">Facebook</a></div></div><p class="b">© 2026 Voyage-Ed Travels</p></footer><!--/ve-end-->'''
SKIP={'index.html','go.html','links.html','quote.html','package.html','lms/chat.html','lms/login.html'}
for f in glob.glob('**/*.html',recursive=True):
    s=a=open(f,encoding='utf8').read()
    s=re.sub(r'\+91[- ]?98765[- ]?43210','+91 70096 59048',s); s=re.sub(r'(tel:|wa\.me/)\+?919876543210',lambda m:m[1]+('+' if m[1]=='tel:' else '')+'917009659048',s)
    if s!=a: C['fake phone number replaced (pages)']+=1
    if f in SKIP:
        if s!=a: open(f,'w').write(s)
        continue
    if '<!--ve-top-->' in s: s=re.sub(r'<!--ve-top-->.*?<!--/ve-top-->',lambda m:head(f),s,flags=re.S)
    else:
        b=re.search(r'<body[^>]*>',s); e=s.find('</nav>',b.end()); n=s.find('<nav',b.end())
        if 0<n and n-b.end()<1500: s=s[:b.end()]+'\n'+head(f)+s[e+6:]
        else: s=s[:b.end()]+'\n'+head(f)+s[b.end():]
        C['headers unified']+=1
    if '<!--ve-end-->' in s: s=re.sub(r'<!--ve-end-->.*?<!--/ve-end-->',lambda m:FOOT,s,flags=re.S)
    elif '<footer' in s: s=re.sub(r'<footer[^>]*>.*?</footer>',lambda m:FOOT,s,count=1,flags=re.S)
    else: s=s.replace('</body>',FOOT+'\n</body>',1)
    s=re.sub(r'<body(?![^>]*\bve\b)([^>]*)>',lambda m:'<body class="ve"'+m[1]+'>' if 'class=' not in m[1] else '<body'+m[1].replace('class="','class="ve ')+'>',s,count=1)
    if 'assets/theme.css' not in s: s=s.replace('</head>','<link rel="stylesheet" href="/assets/theme.css?v=2"/>\n</head>',1)
    s=re.sub(r'(theme\.css|place\.js)\?v=1',r'\1?v=2',s); s=s.replace('https://voyage-ed.com/assets/3d/share.jpg','https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&h=630&q=80&fit=crop')
    s=re.sub(r'[ \t]*<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?','',s)
    if re.fullmatch(r'[\w-]+-packages\.html',f) and 'assets/place.js' not in s: s=s.replace('</body>','<script type="module" src="/assets/place.js?v=2"></script>\n</body>',1)
    if f.startswith('special-fares') and 'enhance.js' not in s: s=s.replace('</body>','<script src="/assets/enhance.js?v=16" defer></script>\n</body>',1)
    if s!=a: open(f,'w',encoding='utf8').write(s); C['pages']+=1
for n in('theme.css','place.js'): open('assets/'+n,'w').write(open('/home/claude/web3d/src/'+n).read())
print(dict(C))
