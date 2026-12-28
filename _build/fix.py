"""Site-wide repairs. Safe to run again."""
import re,glob,json,os,collections
R='/home/claude/voyage-ed-website/'; os.chdir(R); C=collections.Counter()
F=[f for f in glob.glob('**/*.html',recursive=True)]
rd=lambda f:open(f,encoding='utf8').read()
# --- 1. package prices: the list page is the newer one (August re-pricing)
new={}
for d in glob.glob('*-packages.html'):
    for m in re.finditer(r'<(?:a|article|div)[^>]*class="pkg-card[ "].*?(?=<(?:a|article|div)[^>]*class="pkg-card[ "]|</section>)',rd(d),re.S):
        p=re.search(r'pkg-card-price-amt">\s*₹?([\d,]+)',m[0]);h=re.search(r'href="([^"#]+/[^"#]+)"',m[0]);u=h[1].lstrip('/');u=u if u.endswith('.html') else u+'.html';new[u]=int(p[1].replace(',',''))
inr=lambda n:re.sub(r'(?<=\d)(?=(\d\d)+$)',',',str(n)[:-3])+','+str(n)[-3:]
VISA=[ # wrong or out of date → right
 ("- Visa requirements for Indians (Thailand/Bali/Georgia = visa-free, Dubai = visa on arrival, Europe = Schengen)","- Visa rules for Indian passport holders: Thailand visa-free for 30 days; Bali visa on arrival (IDR 500,000); Maldives free visa on arrival; Kazakhstan visa-free 14 days; Georgia needs an e-visa unless the traveller holds a valid US, UK, Schengen, Canada, Australia, Japan or GCC visa or residence permit; Dubai/UAE needs a visa before travel; Vietnam e-visa; Sri Lanka free ETA online; Malaysia needs an e-visa from 1 January 2027; Europe needs a Schengen visa. Always tell them our team confirms the current rule"),
 ('As of 2024, Indians get visa-free entry for 60 days for tourism','Indians get visa-free entry for tourism for up to 30 days (cut from 60 days on 15 September 2026)'),
 ('Visa-Free entry for Indians until Nov 11, 2025; check current rules','Visa-free entry for Indians, up to 30 days, for tourism'),
 ('Currently FREE (60 days)','Free (30 days)'),('Visa-Free for 60 days','Visa-free for 30 days'),
 ('Visa-free policy may revert to e-Visa (~₹2,300) post Nov 2025','Fill in the Thailand Digital Arrival Card online within 72 hours before you land'),
 ('Most Indians get visa-free entry if they hold valid US/UK/Schengen/Australia/NZ visa','You need an e-visa unless you hold a valid US, UK, Schengen, Canada, Australia, Japan or GCC visa or residence permit. Travel insurance is compulsory'),
 ('Malaysia: e-NTRI / Visa-Free','Malaysia: visa-free until 31 Dec 2026, e-visa from 1 Jan 2027')]
CH="window.veOpen=function(){document.getElementById('ve-overlay')"
def strip_reviews(o):
    if isinstance(o,dict):
        for k in('aggregateRating','review'):
            if k in o: o.pop(k); C['invented ratings/reviews removed from Google data']+=1
        for v in o.values(): strip_reviews(v)
    elif isinstance(o,list): [strip_reviews(v) for v in o]
for f in F:
    s=a=rd(f)
    # --- 2. the enquiry form and the chat fought over the same name
    if CH in s:
        s=s.replace(CH,"window.veChatOpen=function(){document.getElementById('ve-overlay')")
        s=s.replace("window.veClose=function(){document.getElementById('ve-overlay').classList.remove('ve-open')}","window.veChatClose=function(){document.getElementById('ve-overlay').classList.remove('ve-open')}")
        s=re.sub(r"(if\(e\.target===document\.getElementById\('ve-overlay'\)\))veClose\(\)",r"\1veChatClose()",s)
        s=re.sub(r'(<div id="ve-trigger"[^>]*onclick=")veOpen\(\)',r'\1veChatOpen()',s); s=re.sub(r'(<button class="ve-x" onclick=")veClose\(\)',r'\1veChatClose()',s)
        s=s.replace("window.veStartChat=function(){","if(!window.veOpen)window.veOpen=window.veChatOpen;\nwindow.veStartChat=function(){",1); C['enquiry buttons reconnected (pages)']+=1
    # --- 3. the chat asked for a model that was retired in June
    if 'claude-sonnet-4-20250514' in s:
        s=s.replace('claude-sonnet-4-20250514','claude-sonnet-4-6'); C['chat model replaced (pages)']+=1
        s=re.sub(r"data\.content&&data\.content\[0\]\?data\.content\[0\]\.text:","((data.content||[]).filter(function(b){return b.type==='text'})[0]||{}).text||",s)
        s=s.replace('Sorry, ek second issue aa gaya! Please WhatsApp karein.','Sorry, I could not answer that just now. Please WhatsApp us on +91 70096 59048.').replace('Kuch issue aa gaya 😅\\n\\nDirectly WhatsApp karein — instant response milega!','I could not reach our server just now. Please WhatsApp us on +91 70096 59048 and a planner will reply.')
    # --- 4. prices inside each package page
    if f in new:
        m=re.search(r'pkg-price-amt">₹([\d,]+)',s); o=int(m[1].replace(',',''))
        if o!=new[f]: s=s.replace('₹'+m[1],'₹'+inr(new[f])); s=re.sub(r'("price":\s*"?)%d\b'%o,r'\g<1>%d'%new[f],s); C['package prices corrected']+=1
    for x,y in VISA:
        if x in s: C['visa facts corrected']+=s.count(x); s=s.replace(x,y)
    if f.startswith('singapore'): s=s.replace('Malaysia: visa-free until','Malaysia: visa-free until')
    s=s.replace('https://www.voyageed.com','https://voyage-ed.com')
    if 'aggregateRating' in s:
        def fx(m):
            try:j=json.loads(m[2])
            except Exception:return m[0]
            strip_reviews(j)
            if isinstance(j,dict) and set(j)<={'@context','@type','name','url'}: return ''
            return m[1]+json.dumps(j,ensure_ascii=False)+'</script>'
        s=re.sub(r'(<script type="application/ld\+json">)(.*?)</script>',fx,s,flags=re.S)
    s=s.replace('../cheapest-time-fly-delhi-toronto-2026-2027.html','/blog/cheapest-time-fly-delhi-toronto-2026-2027')
    s=re.sub(r'(href=")/about\.html',r'\1/#people',s); s=re.sub(r'(href=")/contact\.html',r'\1/#ask',s)
    s=re.sub(r'enhance\.js\?v=\d+','enhance.js?v=16',s); s=re.sub(r'site\.css(\?v=\d+)?"','site.css?v=16"',s)
    if f.startswith('travel-agent-') and 'og:image' not in s: s=s.replace('</head>','<meta property="og:image" content="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&h=630&q=80&fit=crop"/>\n</head>',1); C['share pictures added']+=1
    if s!=a: open(f,'w',encoding='utf8').write(s); C['files changed']+=1
if os.path.exists('image-audit.html'): os.remove('image-audit.html'); C['internal test page removed']+=1
sm=rd('sitemap.xml'); have=set(re.findall(r'<loc>([^<]+)</loc>',sm)); add=''
for u in sorted(new):
    l='https://voyage-ed.com/'+u; 
    if l not in have and l[:-5] not in have: add+=f'  <url><loc>{l[:-5]}</loc><lastmod>2026-12-28</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>\n'; C['packages added to sitemap']+=1
if add: open('sitemap.xml','w').write(sm.replace('</urlset>',add+'</urlset>'))
print(dict(C))
