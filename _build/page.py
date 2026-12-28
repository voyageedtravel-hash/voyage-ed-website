"""Builds index.html. Prices come from the package pages, so they can never drift."""
import re,json,html,subprocess
R='/home/claude/voyage-ed-website/'
old=subprocess.run(['git','-C',R,'show','5c08874:index.html'],capture_output=True,text=True).stdout
# slug: (name, region, moods, best with)
D={'andaman-nicobar':('Andaman','India','sea','cfa'),'arunachal-meghalaya':('Arunachal and Meghalaya','India','hill wild','as'),'delhi-agra-varanasi':('Delhi, Agra and Varanasi','India','past','fsa'),'goa':('Goa','India','sea','acs'),'gujarat':('Gujarat','India','past wild','f'),'himachal':('Himachal','India','hill snow','fca'),'karnataka':('Karnataka','India','past hill','fa'),'kashmir':('Kashmir','India','hill snow','fca'),'kerala':('Kerala','India','sea hill','cf'),'ladakh':('Ladakh','India','hill','as'),'madhya-pradesh':('Madhya Pradesh','India','wild past','f'),'rajasthan':('Rajasthan','India','past','fc'),'sikkim-darjeeling':('Sikkim and Darjeeling','India','hill snow','fc'),'tamil-nadu':('Tamil Nadu','India','past sea','f'),'uttarakhand':('Uttarakhand','India','hill snow','fas'),
'bali':('Bali','Asia and the islands','sea past','cas'),'thailand':('Thailand','Asia and the islands','sea city','acsf'),'vietnam':('Vietnam','Asia and the islands','past sea','asc'),'singapore-malaysia':('Singapore and Malaysia','Asia and the islands','city','f'),'sri-lanka':('Sri Lanka','Asia and the islands','sea hill wild past','cfs'),'maldives':('Maldives','Asia and the islands','sea','c'),'mauritius':('Mauritius','Asia and the islands','sea','cf'),'seychelles':('Seychelles','Asia and the islands','sea','c'),'japan-korea':('Japan and Korea','Asia and the islands','city past snow','fas'),
'dubai-abu-dhabi':('Dubai and Abu Dhabi','Middle East, Caucasus and Central Asia','city','fac'),'georgia':('Georgia','Middle East, Caucasus and Central Asia','hill snow past','cas'),'azerbaijan':('Azerbaijan','Middle East, Caucasus and Central Asia','city past hill','cas'),'armenia':('Armenia','Middle East, Caucasus and Central Asia','past hill','as'),'kazakhstan':('Kazakhstan','Middle East, Caucasus and Central Asia','hill snow city','as'),'turkey':('Turkey','Middle East, Caucasus and Central Asia','past city','cf'),
'greece':('Greece','Europe','sea past','c'),'france-switzerland-italy':('France, Switzerland and Italy','Europe','snow city past hill','cf'),'germany-austria-hungary':('Germany, Austria and Hungary','Europe','past city','fc'),'norway-finland':('Norway and Finland','Europe','snow','cs'),'prague-budapest-poland':('Prague, Budapest and Poland','Europe','past city','as'),'russia':('Russia','Europe','city past snow','fa'),'uk-ireland':('UK and Ireland','Europe','city past','f'),
'egypt':('Egypt','Africa','past','fas'),'kenya':('Kenya','Africa','wild','fc'),'south-africa':('South Africa','Africa','wild city sea','cfa'),'victoria-falls':('Victoria Falls','Africa','wild','ca'),
'australia-gold-coast':('Gold Coast','Australia and New Zealand','sea city','f'),'australia-great-barrier-reef':('Great Barrier Reef','Australia and New Zealand','sea wild','c'),'australia-luxury-self-drive':('Australia by car','Australia and New Zealand','sea wild','ca'),'australia-sydney-melbourne':('Sydney and Melbourne','Australia and New Zealand','city','f'),'nz-luxury-nature':('New Zealand, luxury and nature','Australia and New Zealand','hill wild','c'),'nz-north-south':('New Zealand, both islands','Australia and New Zealand','hill','fc'),'nz-queenstown':('Queenstown','Australia and New Zealand','hill snow','ac'),'nz-self-drive':('New Zealand by car','Australia and New Zealand','hill','cas'),
'eastern-canada':('Eastern Canada','Canada and the USA','city','f'),'western-canada':('Western Canada','Canada and the USA','hill snow','fc'),'rocky-mountaineer':('Rocky Mountaineer train','Canada and the USA','hill','c'),'autumn-fall':('Canada in autumn colours','Canada and the USA','hill','c'),'orlando':('Orlando','Canada and the USA','city','f'),'us-east-coast':('US East Coast','Canada and the USA','city','fa'),'us-west-coast':('US West Coast','Canada and the USA','city sea','af'),'us-national-parks':('US national parks','Canada and the USA','hill wild','as')}
SC={'dubai-abu-dhabi':'dubai','bali':'bali','maldives':'maldives','kashmir':'kashmir','georgia':'georgia','vietnam':'vietnam'}
SHORT={'dubai-abu-dhabi':'Dubai'}
P=[]
for u,(n,r,t,w) in D.items():
    s=open(f'{R}{u}-packages.html').read(); p=min(int(x.replace(',','')) for x in re.findall(r'pkg-card-price-amt">\s*₹?([\d,]+)',s))
    h=re.search(r'https://images\.unsplash\.com/photo-[\w-]+',s); P.append(dict(u=u,n=n,p=p,t=t.split(),w=list(w),h=h.group(0)+'?w=900&q=70&auto=format&fit=crop',i=SC.get(u,''),r=r))
inr=lambda n:(lambda s:'₹'+(re.sub(r'(?<=\d)(?=(\d\d)+$)',',',s[:-3])+','+s[-3:] if len(s)>3 else s))(str(n))
regions=''
for r in dict.fromkeys(p['r'] for p in P):
    regions+=f'<div class="region"><h3>{r}</h3><ul>'+''.join(f'<li><a href="/{p["u"]}-packages"><b>{p["n"]}</b><span>from {inr(p["p"])}</span></a></li>' for p in sorted((q for q in P if q['r']==r),key=lambda q:q['p']))+'</ul></div>\n'
data=json.dumps([{k:v for k,v in p.items() if k!='r'} for p in P],ensure_ascii=False,separators=(',',':'))
get=lambda k:next(p['p'] for p in P if p['u']==k)
# ---- head: keep what works, drop what was wrong
head=old[:old.index('</head>')]
head=re.sub(r'<style[^>]*>.*?</style>','',head,flags=re.S); head=re.sub(r'<link[^>]+fonts\.g[^>]+>\n?','',head)
blocks=re.findall(r'<script type="application/ld\+json">(.*?)</script>',head,re.S); head=re.sub(r'<script type="application/ld\+json">.*?</script>\n?','',head,flags=re.S)
org=json.loads(blocks[0]); org['foundingDate']='2026'
for j in org.get('founders',[]):
    if j['name']=='Sahitya Singh': j['name']='Sahitya Narayan Singh'
S=json.dumps(org,ensure_ascii=False)
S=S.replace('Visa-free destinations for Indians','Visa rules for Indian travellers')
faq=[('Do Indians need a visa for Thailand?','Indian passport holders can visit Thailand for tourism without a visa for up to 30 days. The limit was cut from 60 days on 15 September 2026. You also need to fill in the Thailand Digital Arrival Card online within 72 hours before you land.'),
('Do Indians need a visa for Georgia?','Most Indian travellers need a Georgia e-visa, applied for online before travel. You can enter without one if you hold a valid visa or residence permit from the US, UK, a Schengen country, Canada, Australia, Japan or a GCC country. There is no visa on arrival. Travel insurance is compulsory.'),
('Do Indians need a visa for Dubai?','Yes. Most Indian passport holders need a UAE visa before they fly, and Voyage-Ed files it for you. Some travellers with a valid US, UK or EU visa or residence permit can get a visa on arrival.'),
('Which trips cost the least?',f'Within India, Goa starts at {inr(get("goa"))} and Uttarakhand at {inr(get("uttarakhand"))} a person. Abroad, Thailand starts at {inr(get("thailand"))}, Bali at {inr(get("bali"))} and Sri Lanka at {inr(get("sri-lanka"))} a person, on twin sharing.'),
('Can you book flights from Chandigarh and Amritsar?','Yes. We are based in Mohali and book flights from Chandigarh, Amritsar and Delhi, direct or with one stop.'),
('Do you help with visas?','Yes. We prepare the document checklist, fill the application and book the appointment where one is needed. The visa fee is paid to the embassy and is separate.')]
ld=[S,json.dumps({"@context":"https://schema.org","@type":"WebPage","@id":"https://voyage-ed.com/#webpage","url":"https://voyage-ed.com/","name":"Voyage-Ed Travels","isPartOf":{"@id":"https://voyage-ed.com/#organization"},"speakable":{"@type":"SpeakableSpecification","cssSelector":["h1",".hello p"]}}),json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]},ensure_ascii=False)]
head=head.replace('<link rel="canonical" href="https://voyage-ed.com/"/>','',1)
head=re.sub(r'<meta name="keywords"[^>]*>\n?','',head)
desc=f'Holidays planned by people, from Mohali and Chandigarh. Bali from {inr(get("bali"))}, Dubai from {inr(get("dubai-abu-dhabi"))}, Kashmir from {inr(get("kashmir"))}. Special fares, visas and Amadeus GDS training.'
head=re.sub(r'(<meta name="description" content=")[^"]*',lambda m:m[1]+desc,head); head=re.sub(r'(<meta (?:property="og|name="twitter):description" content=")[^"]*',lambda m:m[1]+desc,head)
head=re.sub(r'(<meta (?:property="og|name="twitter):title" content=")[^"]*',lambda m:m[1]+'Voyage-Ed Travels: bespoke journeys across the world',head)
head=re.sub(r'(<meta (?:property="og|name="twitter):image" content=")[^"]*',lambda m:m[1]+'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&h=630&q=80&fit=crop',head)
head=re.sub(r'(<meta property="article:modified_time" content=")[^"]*',r'\g<1>2026-12-28T10:00:00+05:30',head)
css=open('src/home.css').read()
# the old enquiry pop-up and chat keep working: their own styles and scripts travel with them
styles=re.findall(r'<style[^>]*>(.*?)</style>',old[:old.index('</head>')],re.S); chatcss,formcss=styles[2],styles[3]
chatcss=re.sub(r"@import url\([^)]*\);",'',chatcss)
modal=old[old.index('<div class="ve-overlay" id="veOverlay"'):old.index('<!-- WhatsApp Float')]; wa=old[old.index('<!-- WhatsApp Float'):old.index('<div id="ve-trigger"')]; chat=old[old.index('<div id="ve-trigger"'):old.index('<script>\n/* ═══ NAV SCROLL')]
scripts=old[old.index('/* === Universal Enquiry Popup logic === */'):old.index('<script src="/assets/enhance.js')]
opt=lambda l:''.join(f'<option value="{v}"{" selected" if i==0 else ""}>{t}</option>' for i,(v,t) in enumerate(l))
_=''.join(f'<button type="button" data-i="{i}">{n}</button>' for i,n in enumerate(('Dubai','Bali','Maldives','Kashmir','Georgia','Vietnam')))
U='https://images.unsplash.com/photo-'
HERO=U+'1469854523086-cc02fe5d8800?q=78&auto=format&fit=crop'
# the photos that were on the homepage before
TOP=[('georgia','Georgia','1565008447742-97f6f38c985c','Mountains and old Tbilisi'),('bali','Bali','1537996194471-e657df975ab4','A lake temple in Bali'),('dubai-abu-dhabi','Dubai','1512453979798-5ea266f8880c','The Dubai skyline'),('thailand','Thailand','1552465011-b4e21bf6e79a','Longtail boats in Thailand'),('vietnam','Vietnam','1528127269322-539801943592','Ha Long Bay in Vietnam'),('kashmir','Kashmir','1595815771614-ade9d652a65d','Dal Lake in Kashmir'),('maldives','Maldives','1514282401047-d79a71a590e8','A Maldives island'),('azerbaijan','Azerbaijan','1583416750470-bcdca58e4c8c','Baku in Azerbaijan')]
cards=''.join(f'<a class="card" href="/{u}-packages"><img src="{U}{i}?w=900&q=78&auto=format&fit=crop" alt="{a}" loading="lazy" decoding="async"><div><b>{n}</b><span>from {inr(get(u))} a person</span></div></a>' for u,n,i,a in TOP)
PIC={u:i for u,_,i,_ in TOP}
data=json.dumps([{**{k:v for k,v in p.items() if k not in 'ri'},**({'h':U+PIC[p['u']]+'?w=900&q=78&auto=format&fit=crop'} if p['u'] in PIC else {})} for p in P],ensure_ascii=False,separators=(',',':'))
body=f'''<body class="home">
<a class="skip" href="#best">Skip to destinations</a>
<header class="top"><a class="logo" href="/"><img src="/logo.png" alt="Voyage-Ed Travels, home" width="118" height="42"></a>
<ul id="menu"><li><a href="/international">Abroad</a></li><li><a href="/domestic">India</a></li><li><a href="/special-fares/">Special fares</a></li><li><a href="/visa">Visas</a></li><li><a href="/education">Training</a></li><li><a href="/blog">Guides</a></li><li><a href="/lms/login.html">Student login</a></li></ul>
<a class="btn" href="#ask">Plan my trip</a><button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 22 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M1 2h20M1 8h20M1 14h13"/></svg></button></header>
<main>
<section class="hero"><img class="hero-photo" src="{HERO}&w=1920" srcset="{HERO}&w=900 900w, {HERO}&w=1400 1400w, {HERO}&w=1920 1920w" sizes="100vw" alt="A mountain road at the start of a journey" fetchpriority="high"><video id="heroVideo" muted loop playsinline preload="none" aria-hidden="true"></video>
<div class="hello"><h1>Bespoke journeys across the world</h1><p>Flights, hotels, visas and every day in between, planned for you in Mohali by people who have spent their careers in travel.</p><div class="row"><a class="btn" href="#ask">Plan my trip</a><a class="btn line" href="#best">See destinations</a></div></div></section>
<section class="sec best" id="best"><h2>Where our travellers go</h2><div class="photos">{cards}</div></section>
<section class="sec mood" id="mood"><h2 class="wish">Take me to <select id="w1" aria-label="What you feel like">{opt([('sea','the sea'),('hill','the mountains'),('snow','some snow'),('city','a big city'),('past','old stories'),('wild','the wild')])}</select> with <select id="w2" aria-label="Who is going">{opt([('c','my partner'),('f','my family'),('a','my friends'),('s','nobody, just me')])}</select> for about <select id="w3" aria-label="Budget for each person">{opt([('50000','₹50,000'),('25000','₹25,000'),('100000','₹1 lakh'),('200000','₹2 lakh'),('400000','₹4 lakh')])}</select> each.</h2>
<div class="match" id="match" aria-live="polite"></div></section>
<section class="sec fares" id="fares"><h2>Seats we are holding</h2><p class="lede">Group seats bought in advance, for flights leaving Delhi, Chandigarh and Amritsar. These are the lowest fares on the board today.</p>
<div class="board"><table><thead><tr><th>Flight</th><th>Airline</th><th>Leaves</th><th>Price</th></tr></thead><tbody id="rows"></tbody></table></div><div class="foot"><a class="btn" href="/special-fares/">See every fare</a><span id="upd"></span></div></section>
<section class="sec all" id="places-all"><h2>Everywhere we can take you</h2><p class="lede">{len(P)} trips, each with its own day by day plan. Prices are for one person, two sharing a room.</p>
{regions}</section>
<section class="sec" id="people"><div class="people"><div><h2>Your trip has a person, not a ticket number</h2><ul class="keep"><li>You get your planner's own phone number, before you go and while you are away.</li><li>If you find the same trip for less, send it to us and we will match it.</li><li>We handle the visa papers, from the checklist to the appointment.</li></ul></div>
<div><div class="person"><h3>Vishal Sharma</h3><p>Plans the holidays. More than 13 years in travel, with Cox &amp; Kings, MakeMyTrip, Yatra and Kuoni in the UK.</p><a href="tel:+917009659048">+91 70096 59048</a></div><div class="person"><h3>Sahitya Narayan Singh</h3><p>Leads the training. More than 20 years in the trade, leading airline booking system operations and holding senior roles at online travel companies.</p><a href="tel:+919818794296">+91 98187 94296</a></div></div></div></section>
<section class="sec learn" id="learn"><div class="cols"><div><h2>Learn the language airlines speak</h2><p class="lede">Behind every ticket is a line like this one. We teach college students to read it, write it and get hired for it, on the Amadeus booking system.</p>
<ul class="course"><li><b>Itinerary planning, 3 days</b><span>₹10,999</span></li><li><b>Basic GDS, 4 days</b><span>₹24,999</span></li><li><b>Combo, 7 days</b><span>₹29,999</span></li><li><b>Advanced GDS, 10 days</b><span>₹41,999</span></li></ul><p style="margin-top:28px"><a class="btn" href="/education">See the courses</a></p></div>
<div class="term"><div class="cmd" id="cmd" aria-label="An airline booking command"></div><p class="mean" id="mean" aria-live="polite"></p><div class="pick"><label>From<select id="c1"><option value="DEL">Delhi</option><option value="ATQ">Amritsar</option><option value="IXC">Chandigarh</option><option value="BOM">Mumbai</option></select></label><label>To<select id="c2"><option value="DXB">Dubai</option><option value="DPS">Bali</option><option value="YYZ">Toronto</option><option value="BKK">Bangkok</option><option value="LHR">London</option></select></label></div></div></div></section>
<section class="sec ask" id="ask"><img src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&q=72&auto=format&fit=crop" alt="" loading="lazy"><div class="in"><div><h2>Tell us where. We will do the rest.</h2><p class="lede" style="color:#fff">A planner calls you within 24 hours. If you would rather talk now, call or WhatsApp <a href="https://wa.me/917009659048?text=Hi%20Voyage-Ed%2C%20I%20want%20to%20plan%20a%20trip">+91 70096 59048</a>.</p></div>
<form class="form" id="aform" action="https://formspree.io/f/xbdwrzaq" method="POST" novalidate><input class="trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true"><input type="hidden" name="_subject" value="Website enquiry"><div class="h"><label for="fn">Your name</label><input id="fn" name="name" autocomplete="name" required></div><div class="h"><label for="fp">Phone or WhatsApp</label><input id="fp" name="phone" type="tel" inputmode="tel" autocomplete="tel" required></div><div class="h"><label for="fw">Where to</label><input id="fw" name="destination" list="pl"></div><div class="h"><label for="fd">When, roughly</label><input id="fd" name="when" placeholder="March, or 12 to 18 Feb"></div><div><label for="fm">Anything we should know</label><textarea id="fm" name="message"></textarea></div><p id="fmsg" role="status" aria-live="polite"></p><button class="btn" id="fgo">Send my trip</button><datalist id="pl">{''.join(f'<option value="{html.escape(p["n"])}">' for p in P)}</datalist></form></div></section>
</main>
<footer class="end"><div class="g"><div><img src="/logo.png" alt="Voyage-Ed Travels" width="160" height="58" loading="lazy"><p style="margin-top:20px;max-width:24em">Suite 315, Regus, 3rd Floor, Block F, GMADA Aerocity, Mohali, Punjab 140306</p></div>
<div><h3>Trips</h3><a href="/international">Abroad</a><a href="/domestic">India</a><a href="/special-fares/">Special fares</a><a href="/canada-flights">Canada flights</a><a href="/visa">Visas</a></div><div><h3>Voyage-Ed</h3><a href="/education">Training</a><a href="/lms/login.html">Student login</a><a href="/blog">Guides</a><a href="/travel-agent-chandigarh">Find us</a><a href="/privacy-policy">Privacy</a></div>
<div><h3>Talk to us</h3><a href="tel:+917009659048">+91 70096 59048</a><a href="tel:+919818794296">+91 98187 94296</a><a href="mailto:enquiry@voyage-ed.com">enquiry@voyage-ed.com</a><a href="https://www.instagram.com/voyage.ed" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/share/1Eo7P7LuBf/" target="_blank" rel="noopener">Facebook</a><a href="#" onclick="veChatOpen();return false">Ask our AI helper</a></div></div><p class="b">© 2026 Voyage-Ed Travels</p></footer>
<script type="application/json" id="places">{data}</script>
{modal}{wa}{chat}
<script>
{scripts}<script type="module" src="/assets/home.js?v=2"></script>
<script src="/assets/enhance.js?v=16" defer></script>
</body>
</html>
'''
out=head.rstrip()+'\n'+''.join(f'<script type="application/ld+json">{x}</script>\n' for x in ld)+'<meta name="theme-color" content="#0d1b3e"/>\n<link rel="preload" href="/assets/fonts/bodoni-moda-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin/>\n<link rel="preconnect" href="https://images.unsplash.com" crossorigin/>\n<link rel="stylesheet" href="/assets/home.css?v=2"/>\n<style>'+chatcss+formcss+'</style>\n</head>\n'+body
open(R+'index.html','w').write(out); open(R+'assets/home.css','w').write(css); open(R+'assets/home.js','w').write(open('src/home.js').read()); print(len(out))
