import re,glob,os,collections
R='/home/claude/voyage-ed-website/';os.chdir(R);C=collections.Counter()
low=lambda u:min(int(x.replace(',','')) for x in re.findall(r'pkg-card-price-amt">\s*₹?([\d,]+)',open(u+'-packages.html').read()))
f2=lambda n:re.sub(r'(?<=\d)(?=(\d\d)+$)',',',str(n)[:-3])+','+str(n)[-3:]
D={'Thailand':'thailand','Bali':'bali','Dubai':'dubai-abu-dhabi','Maldives':'maldives','Kashmir':'kashmir','Georgia':'georgia','Ladakh':'ladakh','Kerala':'kerala','Goa':'goa','Rajasthan':'rajasthan','Himachal':'himachal','Vietnam':'vietnam','Sri Lanka':'sri-lanka','Kazakhstan':'kazakhstan','Azerbaijan':'azerbaijan','Almaty':'kazakhstan','Andaman':'andaman-nicobar','Turkey':'turkey','Uttarakhand':'uttarakhand','Europe':'prague-budapest-poland'}
M={k:low(v) for k,v in D.items()}
F=['international.html','domestic.html','travel.html','go.html','links.html','blog.html','llms.txt','visa.html']+[f for f in glob.glob('blog/*.html')]+glob.glob('travel-agent-*.html')
for f in F:
    s=a=open(f).read()
    def fx(m):
        n=int(m[3].replace(',','')); t=M[m[1]]
        if n>=t or n<6000: return m[0]
        C[f]+=1; return m[1]+m[2]+'₹'+f2(t)
    s=re.sub(r'\b('+'|'.join(D)+r')((?:</?\w+[^>]*>|\s|&nbsp;| packages?| Packages?| tours?| trips?| tour packages?| from| From|—|–|-|:|·|\(){0,7})₹([\d,]{5,8})(?![\d,]*/(?:day|night))',fx,s)
    s=s.replace('GDS certification, IATA diploma, airline ticketing','GDS certification and airline ticketing')
    if s!=a: open(f,'w').write(s)
# education fees repeated elsewhere
for f in glob.glob('*.html'):
    s=a=open(f).read(); s=re.sub(r'(Combo(?: Program)? — )₹24,999',r'\1₹29,999',s); s=re.sub(r'(Basic GDS — )₹19,999',r'\1₹24,999',s); s=re.sub(r'(Advanced(?: GDS)? — )₹36,999',r'\1₹41,999',s)
    if s!=a: open(f,'w').write(s);C['fees '+f]+=1
# titles that shout
def calm(t):
    keep={'UK','US','USA','NZ','KL','UAE','UNESCO','GDS'}; small={'and','of','with','the','in','by','to','or'}
    w=re.split(r'(\s+|\+|-|&amp;|&|/|\(|\))',t); return ''.join(x if (x in keep or not x.isupper() or len(x)<2 or x=='&amp;') else (x.lower() if x.lower() in small else x.capitalize()) for x in w)
for f in glob.glob('*-packages.html')+glob.glob('*-packages/*.html'):
    s=a=open(f).read()
    s=re.sub(r'(<(?:h[123]|div|a|p)[^>]*class="[^"]*(?:pkg-card-title|pkg-title|dest-title)[^"]*"[^>]*>)([^<]+)',lambda m:m[1]+calm(m[2]),s)
    if s!=a: open(f,'w').write(s); C['titles']+=1
f='blog/cheapest-time-fly-delhi-toronto-2026-2027.html';s=open(f).read();s=s.replace("document.querySelector('.hamburger').addEventListener","document.querySelector('.hamburger')&&document.querySelector('.hamburger').addEventListener");open(f,'w').write(s)
print(dict(C)); print(M)
n=0
for f in glob.glob('**/*.html',recursive=True):
    s=a=open(f).read()
    s=re.sub(r'onclick="((?:return )?veOpen\(\{)destination:"([^"<>]*)"((?:,\w+:"[^"<>]*")*)\}\)(;?(?:return false;?)?)"',lambda m:'onclick="'+m[1]+"destination:'"+m[2].replace("'","\\'")+"'"+m[3].replace('"',"'")+'})'+m[4]+'"',s)
    s=re.sub(r'(<h3 class="pkg-card-title"><a [^>]*>)([^<]+)',lambda m:m[1]+calm(m[2]),s)
    if s!=a:n+=1;open(f,'w').write(s)
print('buttons/titles',n, len([1 for f in glob.glob('**/*.html',recursive=True) if re.search(r'onclick="[^"]*\{destination:"',open(f).read())]))
