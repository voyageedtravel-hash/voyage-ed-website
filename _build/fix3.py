import re,glob,json,os
exec(open('fix2.py').read().split("# --",1)[0].split("for f in glob")[0])
DU='No. Most Indian passport holders need a UAE visa before they fly, and it is usually ready in 3 to 5 working days. Some travellers with a valid US, UK or EU visa or residence permit can get a visa on arrival.'
n=0;seen=[]
def walk(o):
    global n
    if isinstance(o,dict):
        if o.get('@type')=='Question':
            q=o['name'].lower();A=o['acceptedAnswer'];t=A['text'];y=t
            if 'georgia' in q and 'visa' in q and ('365' in t or 'without a visa' in t): y=GE
            if ('dubai' in q or 'uae' in q) and 'visa' in q and 'on arrival' in t.lower() and 'thailand' not in q: y=DU
            y=re.sub(r'Georgia is visa-free for Indians for up to 365 days\.','Georgia needs an e-visa unless you hold a valid US, UK, Schengen or similar visa.',y)
            y=y.replace('for its visa-free entry, mountain','for its simple e-visa, mountain').replace('365 days visa-free, stunning','a simple e-visa, stunning')
            y=re.sub(r'(Dubai|UAE)([^.]{0,40})[Vv]isa on [Aa]rrival[^.;]{0,80}',lambda m:m[1]+' (UAE): visa needed before you travel',y) if 'on arrival (not visa-free) for Indian' not in y else DU
            y=y.replace('60 days','30 days') if 'thailand' in q and 'visa' in q and 'tourist visa' not in y.lower() else y
            if y!=t: A['text']=y;n+=1;seen.append((o['name'][:60],t[:110],y[:110]))
        for v in o.values(): walk(v)
    elif isinstance(o,list): [walk(v) for v in o]
for f in glob.glob('**/*.html',recursive=True):
    s=a=rd(f)
    def fx(m):
        try:j=json.loads(m[2])
        except: return m[0]
        k=json.dumps(j);walk(j);return m[0] if json.dumps(j)==k else m[1]+json.dumps(j,ensure_ascii=False)+'</script>'
    s=re.sub(r'(<script type="application/ld\+json">)(.*?)</script>',fx,s,flags=re.S)
    if 'georgia' in f and f.startswith('blog/'):
        s=s.replace('Batumi. Visa-free for Indians.','Batumi. E-visa help included.').replace('Indians 2026. Visa-free, costs','Indians 2026. E-visa, costs').replace('for its visa-free entry','for its simple e-visa')
    if f=='blog/summer-holiday-packages-india-2026.html': s=s.replace('the smart international pick: visa-free, cool','the smart international pick: simple e-visa, cool')
    if f=='blog.html': s=s.replace('Indians 2026. Visa-free, costs','Indians 2026. E-visa, costs')
    s=s.replace('</strong> Visa on Arrival — free for most Indian passport holders. Stamped on arrival, 30-day stay.','</strong> Visa needed before you fly, usually ready in 3 to 5 working days.')
    if 'best-international' in f: s=s.replace('₹22,999</td><td>Visa on Arrival</td>','₹32,900</td><td>Pre-arranged visa</td>')
    if s!=a: open(f,'w').write(s)
[print(x) for x in seen]
s=rd('llms.txt'); 
for k,u in (('Dubai & Abu Dhabi','dubai-abu-dhabi'),('Bali','bali'),('Vietnam','vietnam'),('Sri Lanka','sri-lanka'),('Kashmir','kashmir'),('Ladakh','ladakh')): s=re.sub(rf'^- {re.escape(k)}: .*?from ₹[\d,]+',f'- {k}: from {inr(low(u))}',s,flags=re.M)
s=s.replace('visa-free and trending destinations','popular destinations').replace('Specialities: Visa-free destination packages','Specialities: Holiday packages with visa help').replace('with easy e-visa','visa-free for 14 days'); open('llms.txt','w').write(s)
