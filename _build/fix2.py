import re,glob,json,os,collections
R='/home/claude/voyage-ed-website/';os.chdir(R);C=collections.Counter()
rd=lambda f:open(f,encoding='utf8').read()
low=lambda u:min(int(x.replace(',','')) for x in re.findall(r'pkg-card-price-amt">\s*₹?([\d,]+)',rd(u+'-packages.html')))
inr=lambda n:'₹'+re.sub(r'(?<=\d)(?=(\d\d)+$)',',',str(n)[:-3])+','+str(n)[-3:]
L={'Thailand':'thailand','Bali':'bali','Dubai':'dubai-abu-dhabi','Kashmir':'kashmir','Ladakh':'ladakh','Georgia':'georgia','Kazakhstan':'kazakhstan','Vietnam':'vietnam','Maldives':'maldives','Singapore and Malaysia':'singapore-malaysia','Europe':'prague-budapest-poland','Japan and Korea':'japan-korea'}
VR="Visa rules for Indian passport holders: Thailand visa-free for 30 days; Bali visa on arrival; Maldives free visa on arrival; Kazakhstan visa-free 14 days; Georgia needs an e-visa unless the traveller holds a valid US, UK, Schengen, Canada, Australia, Japan or GCC visa or residence permit; Dubai/UAE needs a visa before travel; Vietnam e-visa; Sri Lanka free ETA online; Malaysia needs an e-visa from 1 January 2027; Europe needs a Schengen visa. Always say our team confirms the current rule."
PK='PACKAGES (starting price per person, land package on twin sharing, estimates only): '+' | '.join(f'{k} from {inr(low(v))}' for k,v in L.items())+'.\n\n'+VR
GE='You need an e-visa unless you hold a valid visa or residence permit from the US, UK, a Schengen country, Canada, Australia, Japan or a GCC country, which lets you stay up to 90 days. There is no visa on arrival, and travel insurance is compulsory.'
ANY=[('Yes. Indians can visit Georgia visa-free for up to 365 days. Just a valid Indian passport is required — no application, no fee.',GE),
('Yes — Georgia has offered visa-free entry to Indian passport holders since 2023. You can stay up to 365 days without a visa. Just a valid passport and sufficient funds required.',GE),
('Georgia and Thailand are visa-free for Indian passport holders in 2026. Bali offers visa on arrival. These three are the easiest honeymoon destinations paperwork-wise.','Thailand is visa-free for Indian passport holders for 30 days, Bali offers a visa on arrival, and Georgia needs a simple e-visa. These three are among the easiest honeymoon destinations paperwork-wise.'),
('visa-free Georgia and Thailand','visa-free Thailand, e-visa Georgia'),('offers cool alpine weather and visa-free entry','offers cool alpine weather on a simple e-visa'),
('Dubai is family-friendly, visa-on-arrival friendly, and has','Dubai is family-friendly, needs only a quick pre-arranged visa, and has'),
('choose a visa-free destination — Thailand, Georgia, Maldives, Nepal, or Bhutan','choose a destination with easy entry: Thailand, Maldives, Nepal or Bhutan'),
('Malaysia is visa-free for Indians.','Malaysia needs an e-visa from 1 January 2027.'),
('Thailand, Georgia, Bali, Dubai — we offer packages to all top visa-free destinations.','Thailand, Bali, Kazakhstan, Maldives: we plan trips to all the easy-entry destinations.'),
("Indians are now visa-free in Thailand (2024 onwards)",'Indians can visit Thailand visa-free for up to 30 days'),
("we've been sending North Indian travellers to Georgia since 2023 and the demand has only grown","we plan Georgia trips for travellers from across North India"),
('all visa-free and at unbeatable prices','all visa-free for 30 days and at great prices')]
GEO=[('visa-free entry, stunning mountains','a simple e-visa, stunning mountains'),('all completely visa-free and surprisingly','all on a simple e-visa and surprisingly'),('all visa-free for Indians, all at prices','all on a simple e-visa, all at prices'),('Visa-Free for Indians','Simple e-visa for Indians'),('Visa-free, flights included','E-visa help, fully customised'),('It is visa-free, vegetarian-friendly','It is easy on paperwork (a simple e-visa), vegetarian-friendly'),('Visa-free (365 days)','E-visa, or none with a valid US/UK/Schengen visa'),('if you want visa-free entry, mountains','if you want easy entry, mountains'),('No visa required','E-visa applied for online'),]
for f in glob.glob('**/*.html',recursive=True)+['llms.txt','packages-data.js','assets/ve-knowledge.json','assets/search-index.json']:
    s=a=rd(f)
    s=re.sub(r'^PACKAGES: Thailand.*$',lambda m:PK,s,flags=re.M)
    for x,y in ANY:
        C[x[:40]]+=s.count(x); s=s.replace(x,y)
    if 'georgia' in f and f.startswith('blog/'):
        for x,y in GEO: C['G '+x[:30]]+=s.count(x); s=s.replace(x,y)
    if s!=a: open(f,'w').write(s)
def sub(f,l):
    s=rd(f)
    for x,y in l:
        if x not in s: print('MISSING',f,x[:70]); continue
        s=s.replace(x,y)
    open(f,'w').write(s)
sub('packages-data.js',[('As of 2024, Indians get visa-free entry for 60 days for tourism','Indians get visa-free entry for tourism for up to 30 days (cut from 60 days on 15 September 2026)')])
sub('llms.txt',[('Visa-free Georgia trips from','Georgia trips from'),('Visa-free entry rules for Georgia','Who needs an e-visa for Georgia and who does not'),('- Georgia: 6D visa-free from ₹45,000',f'- Georgia: from {inr(low("georgia"))}'),('visa-free from ₹16,999',f'visa-free for 30 days, from {inr(low("thailand"))}'),('Yes, up to 365 days with a valid Indian passport.',GE),('Is Thailand visa-free for Indians? Yes, since November 2023.','Is Thailand visa-free for Indians? Yes, for tourism, up to 30 days.'),('Visa-free destination specialists (Georgia, Thailand, Kazakhstan, Azerbaijan, Uzbekistan)','Specialists in Thailand, Georgia, Kazakhstan, Azerbaijan and Uzbekistan')])
s=rd('sitemap.xml'); s=re.sub(r'(<loc>https://voyage-ed\.com/[\w-]+-packages/[\w-]+)(</loc>)',r'\1.html\2',s); open('sitemap.xml','w').write(s)
print({k:v for k,v in C.items() if v}, [k for k,v in C.items() if not v])
