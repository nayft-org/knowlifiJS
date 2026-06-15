import json, random, os
from datetime import datetime, timedelta

random.seed(42)
OUT = os.path.dirname(os.path.abspath(__file__))

def rid(prefix, n=6):
    return f"{prefix}-{random.randint(10**(n-1), 10**n-1)}"

def rdate(start_year=2025, end_year=2026):
    start = datetime(start_year,1,1)
    end = datetime(end_year,12,31)
    delta = (end-start).days
    return start + timedelta(days=random.randint(0, delta))

def ts(fmt=None, d=None):
    d = d or rdate()
    fmt = fmt or random.choice(["iso","iso_z","epoch","slash","text","rfc"])
    if fmt == "iso":
        return d.strftime("%Y-%m-%dT%H:%M:%S")
    if fmt == "iso_z":
        return d.strftime("%Y-%m-%dT%H:%M:%SZ")
    if fmt == "epoch":
        return int(d.timestamp())
    if fmt == "slash":
        return d.strftime("%m/%d/%Y")
    if fmt == "text":
        return d.strftime("%B %d, %Y")
    if fmt == "rfc":
        return d.strftime("%a, %d %b %Y %H:%M:%S GMT")
    return d.strftime("%Y-%m-%d")

def maybe(val, p=0.85):
    return val if random.random() < p else None

def drop_none(d):
    if isinstance(d, dict):
        return {k: drop_none(v) for k, v in d.items() if v is not None}
    if isinstance(d, list):
        return [drop_none(x) for x in d]
    return d

def save(name, records):
    path = os.path.join(OUT, f"{name}.json")
    with open(path, "w") as f:
        json.dump(records, f, indent=2)
    print(f"{name}: {len(records)} records")

# ---------- shared word banks ----------
COMPANIES = ["Nexora Inc.","Vertex Holdings","Brightline Corp","Quantix Systems","Helios Energy","Orbital Dynamics",
  "Cedarwood Group","Pinnacle Mutual","Aurora Biotech","Stratos Logistics","Granite Capital","Solace Health",
  "Marlow & Co.","Tidewater Shipping","Falcon Robotics","Crestview Properties","Northgate Retail","Ironclad Defense",
  "Lumina Pharma","Vantix Corp","Meridian Financial","GlobalBank","Apex Pharmaceuticals","RouteSense","NeuroLeap",
  "Helios Grid","TechGiant Corp","Brandt Automotive AG","Innotech Semiconductor","Oceanic Carriers Ltd."]
PEOPLE = ["Marcus Thibodeaux","Lena Forsythe","Priya Anand","Thomas Wexler","Lin Mei Cheng","Kenji Tanaka",
  "Marcus Webb","Andre Silva","Joao Pereira","Aisha Carter","Tom Reilly","Devon Blake","Jayson Tatum","LeBron James",
  "Casemiro","Joshua Kimmich","Declan Rice","Novak Djokovic","Carlos Alcaraz","J. Reyes","Marcus Lin","Anh Tran"]
CITIES = ["Austin, TX","Lagos, Nigeria","Rotterdam, NL","Singapore","Barcelona, Spain","Mumbai, India","Tokyo, Japan",
  "Denver, CO","Lafayette, LA","Stuttgart, Germany","Shanghai, CN","Dubai, UAE","Manchester, UK","Cairo, Egypt",
  "Sao Paulo, Brazil","Toronto, Canada","Sydney, Australia","Nairobi, Kenya","Seoul, South Korea","Lisbon, Portugal"]
COUNTRIES = ["USA","UK","Germany","Brazil","India","Nigeria","Canada","Australia","Japan","South Korea","France","Mexico"]

DOMAINS = []

def register(name, fn):
    DOMAINS.append((name, fn))

# ---------- 1. Cryptocurrency News ----------
def crypto():
    assets = ["BTC","ETH","SOL","XRP","ADA","DOGE","AVAX","LINK","MATIC","DOT"]
    events = ["network_upgrade","price_surge","price_crash","exchange_listing","regulatory_action","hack","etf_approval","partnership"]
    out = []
    for i in range(100):
        a = random.choice(assets)
        e = random.choice(events)
        rec = {
            "headline": f"{a} {random.choice(['Surges','Drops','Stabilizes','Rallies'])} as {e.replace('_',' ')} unfolds",
            "body": f"{a} saw significant market activity today following a {e.replace('_',' ')} event. Analysts at {random.choice(COMPANIES)} noted the price moved {random.randint(1,40)}% within {random.randint(1,48)} hours, with trading volume reaching ${random.randint(100,9000)}M across major exchanges.",
            "createdAt": ts(),
            "asset": a,
            "eventType": e,
            "id": rid("CRYPTO"),
            "source": random.choice(["CoinDesk","CoinTelegraph","The Block","Decrypt"]),
            "priceChangePercent": maybe(random.choice([1,-1])*random.randint(1,40)),
            "metadata": maybe({"volumeUSD": random.randint(10**8, 9*10**9), "exchange": random.choice(["Binance","Coinbase","Kraken","OKX"])}, 0.6)
        }
        out.append(drop_none(rec))
    save("crypto", out)
register("crypto", crypto)

# ---------- 2. Stock Market News ----------
def stock():
    tickers = ["TSLA","AAPL","NVDA","MSFT","AMZN","GOOGL","META","JPM","XOM","WMT"]
    out = []
    for i in range(100):
        t = random.choice(tickers)
        direction = random.choice(["jumped","slid","plunged","climbed","held steady"])
        pct = random.randint(1,15)
        rec = {
            "title": f"{t} Shares {direction.title()} {pct}% After {random.choice(['Earnings Report','Analyst Downgrade','Product Announcement','Guidance Cut','M&A Rumor'])}",
            "summary": f"{t} {direction} amid trading after the company {random.choice(['reported quarterly results','announced a new product line','revised its full-year guidance','faced regulatory scrutiny'])}. The stock {random.choice(['outperformed','underperformed'])} the broader {random.choice(['NASDAQ','S&P 500','Dow Jones'])} index.",
            "published": ts(fmt=random.choice(["slash","text","rfc"])),
            "exchange": random.choice(["NASDAQ","NYSE"]),
            "symbol": t,
            "id": rid("STK"),
            "analystRatings": maybe(random.sample(["Buy","Hold","Sell","Overweight","Underweight"], k=random.randint(1,3))),
            "priceUSD": maybe(round(random.uniform(20,900),2))
        }
        out.append(drop_none(rec))
    save("stock", out)
register("stock", stock)

# ---------- 3. Construction Projects ----------
def construction():
    out = []
    proj_types = ["Transit Hub","Highway Overpass","Residential Tower","Bridge Expansion","Stadium Renovation","Hospital Wing","Tunnel","Airport Terminal"]
    for i in range(100):
        rec = {
            "project": {
                "name": f"{random.choice(CITIES).split(',')[0]} {random.choice(proj_types)}",
                "summary": f"Construction of a new {random.choice(proj_types).lower()} has reached {random.choice(['the planning stage','groundbreaking','the halfway point','final inspection'])}. The project, led by {random.choice(COMPANIES)}, aims to {random.choice(['improve regional connectivity','add capacity for growing populations','modernize aging infrastructure','reduce congestion'])}.",
                "status": random.choice(["planning","in_progress","construction_started","on_hold","completed"]),
                "budgetUSD": random.randint(5_000_000, 2_000_000_000),
                "contractor": random.choice(COMPANIES),
                "startDate": ts(fmt="date"),
                "expectedCompletion": ts(fmt="date", d=rdate(2027,2031))
            },
            "ref": rid("CN")
        }
        if random.random() < 0.3:
            rec["project"]["location"] = {"city": random.choice(CITIES), "coords": {"lat": round(random.uniform(-60,60),4), "lon": round(random.uniform(-180,180),4)}}
        out.append(drop_none(rec))
    save("construction", out)
register("construction", construction)

# ---------- 4. Healthcare Updates ----------
def healthcare():
    out = []
    for i in range(100):
        facility = f"{random.choice(['St. Margaret','Cedar Valley','Greenwood','Lakeside','Hillcrest','Riverbend'])} {random.choice(['Regional Medical Center','Care Network','Pediatric Clinic','General Hospital','Urgent Care'])}"
        rec = {
            "update": {
                "facility": facility,
                "notice": f"{facility} announced {random.choice(['the reopening of its ER wing','a new telehealth program','an expansion of ICU capacity','a partnership with a regional health network','staffing changes in its emergency department'])}. The change is expected to {random.choice(['reduce patient wait times','improve outcomes for critical patients','expand access to underserved communities'])}.",
                "effectiveDate": ts(fmt="date"),
                "department": random.choice(["Emergency Services","Pediatrics","Oncology","Cardiology","Administration"]),
            },
            "id": rid("HC")
        }
        if random.random() < 0.5:
            rec["update"]["contact"] = {"name": random.choice(PEOPLE), "role": random.choice(["Chief of Emergency Medicine","Director of Nursing","Hospital Administrator","Chief Medical Officer"])}
        if random.random() < 0.3:
            rec["update"]["stats"] = {"bedsAdded": random.randint(5,50), "staffHired": random.randint(2,100)}
        out.append(drop_none(rec))
    save("healthcare", out)
register("healthcare", healthcare)

# ---------- 5. Pharmaceutical Research ----------
def pharma():
    out = []
    for i in range(100):
        drug = f"{random.choice(['ONC','NZ','CX','BTX','RVX'])}-{random.randint(100,999)}"
        cond = random.choice(["pancreatic cancer","Alzheimer's disease","rheumatoid arthritis","type 2 diabetes","atrial fibrillation","major depressive disorder"])
        phase = random.choice(["I","Ib","II","III"])
        rec = {
            "study": {
                "title": f"Phase {phase} Trial Results for {drug} in {cond.title()} Patients",
                "abstract": f"A {random.choice(['multi-center','single-arm','randomized double-blind'])} Phase {phase} trial of {drug}, developed by {random.choice(COMPANIES)}, showed a {random.randint(10,60)}% {random.choice(['reduction in disease progression','improvement in primary endpoint','response rate'])} among {random.randint(50,500)} enrolled patients. Common adverse events included {random.choice(['fatigue','nausea','mild neutropenia','headache'])}.",
                "sponsor": random.choice(COMPANIES),
                "trialId": f"NCT{random.randint(10000000,99999999)}",
                "publishedDate": ts(fmt="date"),
                "phase": phase,
                "participants": random.randint(50,500)
            }
        }
        out.append(drop_none(rec))
    save("pharma", out)
register("pharma", pharma)

# ---------- 6. Insurance Claims ----------
def insurance():
    out = []
    claim_types = ["Auto - Collision","Property Damage","Auto - Theft","Flood Damage","Liability","Workers Compensation","Travel"]
    for i in range(100):
        ct = random.choice(claim_types)
        rec = {
            "claimId": rid("CLM"),
            "policyHolder": random.choice(PEOPLE),
            "claimType": ct,
            "narrative": f"Policyholder filed a {ct.lower()} claim following an incident in {random.choice(CITIES)}. Estimated cost of damages is between ${random.randint(1,20)*1000} and ${random.randint(20,50)*1000}. The claim is currently {random.choice(['under adjuster review','pending documentation','approved for payout','denied pending appeal'])}.",
            "dateOfLoss": ts(fmt="date"),
            "status": random.choice(["pending_review","approved","denied","awaiting_quote","closed"]),
        }
        if random.random() < 0.6:
            rec["metadata"] = {"submittedVia": random.choice(["mobile_app","web_portal","agent","phone"]), "adjusterAssigned": random.choice(PEOPLE), "priority": random.choice(["low","normal","high"])}
        if random.random() < 0.3:
            rec["estimatedRangeUSD"] = sorted([random.randint(1000,20000), random.randint(20000,60000)])
        out.append(drop_none(rec))
    save("insurance", out)
register("insurance", insurance)

# ---------- 7. Legal Case Updates ----------
def legal():
    out = []
    for i in range(100):
        p1, p2 = random.sample(COMPANIES, 2)
        rec = {
            "case": {
                "referenceId": f"CASE-{random.choice(['IL','NY','CA','TX','FL'])}-{random.randint(2025,2026)}-{random.randint(10000,99999)}",
                "court": f"{random.choice(['Circuit Court of','Superior Court of','District Court for the'])} {random.choice(['Cook County','Los Angeles County','S.D.N.Y.','N.D. Cal.','Harris County'])}",
                "details": {
                    "description": f"Plaintiff {p1} filed suit against {p2} alleging {random.choice(['breach of contract','patent infringement','antitrust violations','employment discrimination','fraud'])} related to a ${random.randint(1,500)}M {random.choice(['development deal','licensing agreement','supply contract','merger agreement'])}.",
                    "outcome": random.choice(["pending","settled","dismissed","class_certified","ruling_issued"])
                },
                "filedOn": ts(fmt="date"),
                "parties": {"plaintiff": p1, "defendant": p2}
            }
        }
        out.append(drop_none(rec))
    save("legal", out)
register("legal", legal)

# ---------- 8. Court Filings ----------
def court_filings():
    out = []
    for i in range(100):
        rec = {
            "filing": {
                "docketNumber": f"{random.randint(1,3)}:{random.randint(24,26)}-{random.choice(['cv','cr'])}-{random.randint(1000,9999)}",
                "court": f"U.S. District Court, {random.choice(['S.D.N.Y.','E.D. Cal.','N.D. Ill.','D. Mass.','W.D. Tex.'])}",
                "type": random.choice(["Motion to Dismiss","Indictment","Class Action Complaint","Summary Judgment Motion","Plea Agreement"]),
                "filer": f"{random.choice(['Goldstein & Pratt LLP','Sullivan & Cromwell','Federal Prosecutors','Baker McKenzie'])} on behalf of {random.choice(COMPANIES)}",
                "summaryText": f"{random.choice(COMPANIES)} {random.choice(['has filed','was named in','responded to'])} a {random.choice(['motion to dismiss','class action complaint','indictment'])} alleging {random.choice(['antitrust violations','securities fraud','wire fraud','breach of fiduciary duty'])} involving approximately {random.randint(100,5000)} affected parties.",
                "filingDate": ts(fmt="text")
            }
        }
        out.append(drop_none(rec))
    save("court_filings", out)
register("court_filings", court_filings)

# ---------- 9. Government Policy Announcements ----------
def gov_policy():
    out = []
    agencies = ["Dept. of Energy","EPA","Dept. of Transportation","Dept. of Health","Treasury Department","FTC","Dept. of Education","Dept. of Defense"]
    for i in range(100):
        ag = random.choice(agencies)
        rec = {
            "announcement": {
                "agency": ag,
                "headline": f"{ag} Announces ${random.randint(1,10)}B {random.choice(['Grant Program','Regulatory Initiative','Infrastructure Plan','Subsidy Program'])} for {random.choice(['Grid Modernization','Clean Transportation','Rural Broadband','Public Health Access','School Funding'])}",
                "details": f"The {ag} unveiled a new program aimed at {random.choice(['upgrading aging infrastructure','expanding access in underserved regions','reducing emissions','funding new research initiatives'])} across {random.randint(5,40)} states. Applications open {ts(fmt='date')}, with awards expected by {random.choice(['Q1 2027','Q3 2026','Q4 2027'])}.",
                "effectiveDate": ts(fmt="date"),
                "policyRef": f"{ag.split()[0].upper()}-{random.randint(2026,2027)}-{random.randint(100,999)}"
            }
        }
        out.append(drop_none(rec))
    save("gov_policy", out)
register("gov_policy", gov_policy)

# ---------- 10. Smart City Programs ----------
def smart_city():
    out = []
    for i in range(100):
        city = random.choice(CITIES).split(",")[0]
        rec = {
            "payload": {
                "program": f"{city} Smart {random.choice(['Grid','Mobility','Infrastructure','Transit'])} Initiative",
                "events": [
                    {"message": f"{random.choice(['Sensor deployment','Pilot rollout','AI traffic optimization','Public Wi-Fi expansion'])} completed across {random.randint(50,2000)} {random.choice(['intersections','locations','households','bus stops'])}", "severity": "info", "timestamp": ts()},
                    {"message": f"Program reduced {random.choice(['average commute time','energy consumption','water usage','air pollution'])} by {random.randint(5,30)}% in pilot zones", "severity": "success", "timestamp": ts()}
                ],
                "city": random.choice(CITIES),
                "leadAgency": f"{city} Smart Infrastructure Office"
            }
        }
        if random.random() < 0.4:
            rec["payload"]["events"].append({"message": f"Minor outage affected {random.choice(['sensor network','data collection','traffic signals'])} for {random.randint(1,8)} hours", "severity": "warning", "timestamp": ts()})
        out.append(drop_none(rec))
    save("smart_city", out)
register("smart_city", smart_city)

# ---------- 11. Education News ----------
def education():
    out = []
    for i in range(100):
        district = f"{random.choice(['Lincoln Heights','Riverside','Oakdale','Maple Grove','Westfield'])} {random.choice(['School District','Unified District','Public Schools'])}"
        rec = {
            "newsItem": f"{district} announced a partnership with {random.choice(['Code4Future','EduTech Partners','LearnLab','BrightPath Foundation'])} to provide {random.choice(['free coding bootcamps','tutoring programs','STEM scholarships','mental health resources'])} to {random.choice(['all high school juniors','elementary students','underserved communities'])} starting {random.choice(['fall 2026','spring 2027','next semester'])}. The program will be funded through a ${random.randint(1,5)}.{random.randint(0,9)}M {random.choice(['state education grant','federal grant','private donation'])}.",
            "id": f"EDU-{random.randint(10,99)}",
            "date": ts(fmt="date"),
            "tags": random.sample(["education","STEM","grant","partnership","funding","equity","technology"], k=random.randint(2,4))
        }
        out.append(drop_none(rec))
    save("education", out)
register("education", education)

# ---------- 12. University Research ----------
def university_research():
    out = []
    unis = ["University of Manchester","Stanford University","ETH Zurich","MIT","University of Tokyo","Oxford University","Caltech","University of Toronto"]
    fields = ["Materials Science","Genetics","Astrophysics","Computer Science","Climate Science","Neuroscience"]
    for i in range(100):
        rec = {
            "researchPaper": {
                "institution": random.choice(unis),
                "department": f"Faculty of {random.choice(fields)}",
                "title": f"{random.choice(['Novel','Breakthrough','Record-Setting'])} {random.choice(['Battery Technology','Gene Editing Technique','Solar Cell Design','Quantum Algorithm','Climate Model'])} Achieves {random.randint(10,99)}% Improvement",
                "authors": random.sample(PEOPLE, k=random.randint(1,3)),
                "findings": f"Researchers demonstrated a {random.choice(['novel','significantly improved','cost-effective'])} approach that achieves {random.randint(60,99)}% {random.choice(['efficiency','accuracy','stability'])}, a substantial improvement over conventional methods which typically achieve {random.randint(20,60)}%.",
                "publicationDate": ts(fmt="text"),
                "doi": f"10.{random.randint(1000,9999)}/{random.choice(['nat','sci','jacs'])}.{random.randint(2026,2027)}.{random.randint(1000,9999)}"
            }
        }
        out.append(drop_none(rec))
    save("university_research", out)
register("university_research", university_research)

# ---------- 13. Sports Events ----------
def sports():
    out = []
    leagues = ["NBA","NFL","World Athletics Championships","Olympics","Tennis Grand Slam","FIFA World Cup Qualifiers"]
    for i in range(100):
        p1, p2 = random.sample(PEOPLE, 2)
        rec = {
            "event": {
                "name": f"{random.choice(leagues)} - {random.choice(['Final','Semifinal','Quarterfinal','Regular Season Game','Championship Match'])}",
                "location": f"{random.choice(['National Stadium','Madison Square Garden','Wembley Stadium','Olympic Arena'])}, {random.choice(CITIES).split(',')[0]}",
                "result": f"{p1} {random.choice(['won','defeated','beat'])} {p2} {random.choice(['with a final score of','in a thrilling match,','convincingly,'])} {random.randint(80,130)}-{random.randint(70,120)}.",
                "date": ts(fmt="slash"),
                "venueCapacity": random.randint(15000,90000)
            }
        }
        if random.random() < 0.5:
            rec["event"]["medalists"] = {"gold": p1, "silver": p2, "bronze": random.choice(PEOPLE)}
        out.append(drop_none(rec))
    save("sports", out)
register("sports", sports)

# ---------- 14. Football Transfer News ----------
def football_transfers():
    out = []
    clubs = ["Real Madrid","Barcelona","Manchester United","Manchester City","Bayern Munich","Arsenal","Liverpool","PSG","Juventus","Chelsea"]
    for i in range(100):
        c1, c2 = random.sample(clubs, 2)
        player = random.choice(PEOPLE)
        confirmed = random.random() < 0.5
        if confirmed:
            rec = {
                "transferConfirmed": {
                    "league": random.choice(["Premier League","La Liga","Bundesliga","Serie A","Ligue 1"]),
                    "player": player,
                    "fromClub": c1,
                    "toClub": c2,
                    "feeGBP": random.randint(5_000_000, 120_000_000),
                    "contractYears": random.randint(2,6),
                    "announcement": f"{c2} have officially confirmed the signing of {player} from {c1}. The player has signed a {random.randint(2,6)}-year contract and becomes the club's marquee {random.choice(['summer','winter'])} addition.",
                    "officialDate": ts(fmt="date")
                }
            }
        else:
            rec = {
                "transferRumor": f"{c2} are reportedly considering a move for {player} from {c1}, according to {random.choice(['Fabrizio Romano','Sky Sports','The Athletic','Marca'])}. The fee is rumored to be around €{random.randint(10,100)}M, though neither club has commented publicly.",
                "clubsInvolved": [c1, c2],
                "playerName": player,
                "credibility": random.choice(["unconfirmed","Tier 1 source","speculative"]),
                "reportedAt": ts()
            }
        out.append(drop_none(rec))
    save("football_transfers", out)
register("football_transfers", football_transfers)

# ---------- 15. Movie Industry News ----------
def movies():
    out = []
    titles = ["Nebula's Edge","The Lighthouse Keeper's Daughter","Galactic Reckoning","Crimson Tide Rising","Echoes of Tomorrow","The Last Frontier","Shadow Protocol"]
    studios = ["Apex Pictures","Universal Pictures","A24","Warner Bros.","Paramount","Sony Pictures","Lionsgate"]
    for i in range(100):
        rec = {
            "filmUpdate": {
                "title": random.choice(titles) + (f" {random.randint(2,3)}" if random.random()<0.2 else ""),
                "studio": random.choice(studios),
                "synopsis": f"The {random.choice(['long-delayed','highly anticipated','controversial'])} film has {random.choice(['set a release date of','seen its budget balloon to','wrapped principal photography ahead of'])} {random.choice(['March 2027','a $'+str(random.randint(100,300))+'M budget','its premiere'])}. The film stars {random.choice(PEOPLE)} and {random.choice(PEOPLE)}.",
                "director": random.choice(PEOPLE),
                "budget": f"${random.randint(50,300)}M (estimated)",
                "releaseDate": ts(fmt="date", d=rdate(2026,2028)),
                "cast": random.sample(PEOPLE, k=2)
            }
        }
        out.append(drop_none(rec))
    save("movies", out)
register("movies", movies)

# ---------- 16. Streaming Platform Updates ----------
def streaming():
    out = []
    platforms = ["StreamFlix","Disney+","Netflix","Spotify","Hulu","Max","Prime Video"]
    for i in range(100):
        platform = random.choice(platforms)
        rec = {
            "platformUpdate": {
                "service": platform,
                "headline": f"{platform} {random.choice(['Adds Offline Downloads for Premium Tier','Raises Subscription Prices','Launches New AI Recommendation Feature','Expands to New Markets','Announces Ad-Supported Tier Changes'])}",
                "body": f"{platform} announced changes affecting {random.choice(['Premium subscribers','all users','ad-supported tier users'])} in {random.randint(10,50)} countries. The update {random.choice(['will roll out starting next week','is part of a broader push to compete with rivals','follows user feedback from the past quarter'])}.",
                "rolloutDate": ts(fmt="date"),
                "regions": random.sample(["US","CA","UK","DE","FR","AU","JP","BR","IN"], k=random.randint(2,5))
            }
        }
        out.append(drop_none(rec))
    save("streaming", out)
register("streaming", streaming)

# ---------- 17. Ecommerce Product Launches ----------
def ecommerce():
    out = []
    brands = ["Voltrix","Amazon Basics","Samsung","Apple","Anker","Logitech","Sony","Bose"]
    products = ["AeroBuds Pro","Smart Home Hub v3","Galaxy Tab Ultra","Wireless Charger Max","Noise-Cancelling Headphones X1","Smart Display 10\""]
    for i in range(100):
        price = round(random.uniform(19.99, 999.99),2)
        rec = {
            "productLaunch": {
                "brand": random.choice(brands),
                "productName": random.choice(products),
                "description": f"{random.choice(brands)} unveiled its new {random.choice(products)} featuring {random.choice(['adaptive noise cancellation','40-hour battery life','Matter protocol support','AI-powered assistant integration','a titanium chassis'])}. Pre-orders open {ts(fmt='date')} at ${price}.",
                "launchDate": ts(fmt="date"),
                "price": price,
                "currency": "USD",
                "category": random.choice(["Consumer Electronics","Smart Home","Wearables","Audio"])
            }
        }
        out.append(drop_none(rec))
    save("ecommerce", out)
register("ecommerce", ecommerce)

# ---------- 18. Retail Sales Reports ----------
def retail():
    out = []
    regions = ["Northeast US","Midwest US","Southern Europe","Southeast Asia","Western Canada","UK & Ireland"]
    for i in range(100):
        total = random.randint(1_000_000_000, 100_000_000_000)
        rec = {
            "reportTitle": f"Q{random.randint(1,4)} {random.choice([2025,2026])} Retail Sales Report - {random.choice(regions)}",
            "narrative": f"Retail sales across {random.choice(regions)} {random.choice(['rose','fell','held flat'])} {random.randint(1,8)}.{random.randint(0,9)}% quarter-over-quarter, driven primarily by {random.choice(['apparel','electronics','home goods','grocery'])}. {random.choice(['Electronics sales declined','Apparel sales surged','Online sales outpaced in-store'])} as consumers {random.choice(['adjusted to new pricing','responded to promotional campaigns','delayed discretionary purchases'])}.",
            "region": random.choice(regions),
            "quarter": f"Q{random.randint(1,4)}-{random.choice([2025,2026])}",
            "metrics": {
                "totalSalesUSD": total,
                "yoyGrowthPercent": round(random.uniform(-5,10),1),
                "qoqGrowthPercent": round(random.uniform(-5,10),1)
            },
            "generatedAt": ts()
        }
        out.append(drop_none(rec))
    save("retail", out)
register("retail", retail)

# ---------- 19. Manufacturing Updates ----------
def manufacturing():
    out = []
    for i in range(100):
        company = random.choice(COMPANIES)
        rec = {
            "factoryUpdate": {
                "site": f"{company} Plant {random.randint(1,12)}, {random.choice(CITIES).split(',')[0]}",
                "manufacturer": company,
                "summary": f"The plant {random.choice(['resumed full production after a shutdown caused by','opened a new production line for','paused operations due to','received certification for'])} {random.choice(['a robotics software malfunction','a new robotics product line','a supply shortage','quality control upgrades'])}. {random.choice(['Output is expected to reach normal capacity by end of month.','The facility will create '+str(random.randint(100,2000))+' new jobs.','Investigations are ongoing.'])}",
                "downtimeDays": maybe(random.randint(1,30), 0.5),
                "resumedOn": ts(fmt="date"),
                "affectedLines": maybe(random.sample(["A1","A2","A3","B1","B2","C1"], k=random.randint(1,3)), 0.6)
            }
        }
        out.append(drop_none(rec))
    save("manufacturing", out)
register("manufacturing", manufacturing)

# ---------- 20. Supply Chain Events ----------
def supply_chain():
    out = []
    for i in range(100):
        rec = {
            "supplyChainAlert": {
                "id": rid("SC-ALERT"),
                "description": f"A {random.choice(['fire','flood','labor strike','power outage','cyberattack'])} at a major {random.choice(['semiconductor packaging facility','automotive parts plant','textile manufacturing hub','chemical processing plant'])} in {random.choice(CITIES)} has disrupted shipments of {random.choice(['memory chips','automotive components','raw materials','finished goods'])} to at least {random.randint(2,15)} major OEMs. Recovery timeline estimated at {random.randint(1,12)} weeks.",
                "affectedSuppliers": random.sample(COMPANIES, k=random.randint(1,3)),
                "impactLevel": random.choice(["low","medium","high","critical"]),
                "reportedOn": ts(fmt="slash")
            }
        }
        out.append(drop_none(rec))
    save("supply_chain", out)
register("supply_chain", supply_chain)

# ---------- 21. Logistics Tracking ----------
def logistics():
    out = []
    carriers = ["Maersk","FedEx","UPS","DHL","XPO Logistics","CMA CGM"]
    for i in range(100):
        rec = {
            "trackingUpdate": {
                "shipmentId": rid("LOG", 6) + "-" + random.choice(["XJ","QT","ML","RT"]),
                "carrier": random.choice(carriers),
                "currentStatus": random.choice(["In Transit","Delivered","Customs Hold","Delayed","Out for Delivery"]),
                "lastScan": {
                    "location": f"Port of {random.choice(['Rotterdam','Shanghai','Los Angeles','Singapore','Hamburg'])}",
                    "timestamp": ts(),
                    "note": f"Container {random.choice(['offloaded from vessel','loaded onto truck','cleared customs','flagged for inspection'])}, {random.choice(['awaiting customs clearance','en route to final destination','pending documentation'])}"
                },
                "estimatedArrival": ts(fmt="date"),
                "origin": random.choice(CITIES),
                "destination": random.choice(CITIES)
            }
        }
        out.append(drop_none(rec))
    save("logistics", out)
register("logistics", logistics)

# ---------- 22. Airline Industry Updates ----------
def airline():
    out = []
    airlines = ["Delta Air Lines","Ryanair","Singapore Airlines","United Airlines","Emirates","Lufthansa","Southwest Airlines"]
    for i in range(100):
        airl = random.choice(airlines)
        topic = random.choice(["cancellations","new route","fleet order","price change","loyalty program update"])
        if topic == "cancellations":
            rec = {
                "headline": f"{airl} Cancels {random.randint(20,300)} Flights as {random.choice(CITIES).split(',')[0]} Hub Faces Severe Weather",
                "body": f"{airl} canceled approximately {random.randint(20,300)} flights due to {random.choice(['severe thunderstorms','a ground stop','a technical outage','air traffic control issues'])}. The airline says affected passengers can rebook for free.",
                "createdAt": ts(),
                "airline": airl,
                "flightsAffected": random.randint(20,300)
            }
        else:
            rec = {
                "airlineUpdate": {
                    "carrier": airl,
                    "headline": f"{airl} {random.choice(['Orders New Aircraft Fleet','Announces New Direct Route','Adjusts Ticket Pricing Strategy'])}",
                    "body": f"{airl} {random.choice(['finalized an order for','announced a new route to','revised its pricing for'])} {random.choice(['150 Boeing 737 MAX 10 jets','a direct service to '+random.choice(CITIES),'economy class tickets'])}, as part of its {random.choice(['fleet renewal strategy','international expansion plans','cost-reduction initiative'])}.",
                    "completionDate": ts(fmt="date")
                }
            }
        out.append(drop_none(rec))
    save("airline", out)
register("airline", airline)

# ---------- 23. Maritime Shipping ----------
def maritime():
    out = []
    for i in range(100):
        rec = {
            "maritimeReport": {
                "vesselName": f"MV {random.choice(['Pacific Dawn','Atlantic Horizon','Northern Star','Ocean Voyager','Coral Express'])}",
                "imo": str(random.randint(9000000,9999999)),
                "incident": f"{random.choice(['Engine room fire','Grounding incident','Cargo shift','Collision with another vessel'])} reported approximately {random.randint(10,500)}nm off the coast of {random.choice(['Sri Lanka','Somalia','Indonesia','Greece'])}. {random.choice(['All crew members evacuated safely','No injuries reported','Vessel is under tow by salvage tugs','Investigation underway'])}.",
                "operator": random.choice(COMPANIES),
                "incidentDate": ts(fmt="date"),
                "cargoType": random.choice(["Containerized goods","Crude oil","Bulk grain","LNG"]),
                "status": random.choice(["under_tow","resolved","under_investigation","adrift"])
            }
        }
        out.append(drop_none(rec))
    save("maritime", out)
register("maritime", maritime)

# ---------- 24. Energy Sector News ----------
def energy():
    out = []
    companies = ["Saudi Aramco","ExxonMobil","Shell","BP","Chevron","TotalEnergies"]
    for i in range(100):
        company = random.choice(companies)
        net_income = random.randint(1_000_000_000, 35_000_000_000)
        rec = {
            "energyNews": {
                "headline": f"{company} Reports {random.choice(['Record','Lower-Than-Expected','Strong'])} Q{random.randint(1,4)} Profit Amid {random.choice(['Falling Oil Prices','Rising Demand','Market Volatility'])}",
                "summary": f"{company} posted net income of ${net_income/1e9:.1f}B for Q{random.randint(1,4)} {random.choice([2025,2026])}, {random.choice(['beating','missing'])} analyst expectations as Brent crude averaged ${random.randint(55,95)}/barrel. The company attributed results to {random.choice(['cost-cutting in refining operations','strong LNG demand','divestments of non-core assets'])}.",
                "company": company,
                "netIncomeUSD": net_income,
                "publishedAt": ts(fmt="date")
            }
        }
        out.append(drop_none(rec))
    save("energy", out)
register("energy", energy)

# ---------- 25. Renewable Energy Projects ----------
def renewable_energy():
    out = []
    for i in range(100):
        cap = round(random.uniform(0.1, 3.0),1)
        rec = {
            "renewableProject": {
                "name": f"{random.choice(['Sahara Solar Corridor','Hornsea','Pilbara Green Hydrogen Hub','North Sea Wind Array','Atacama Solar Park'])} - Phase {random.randint(1,5)}",
                "location": random.choice(CITIES),
                "developer": random.choice(["ACWA Power","Ørsted","Fortescue Future Industries","NextEra Energy","Iberdrola"]),
                "details": f"A consortium {random.choice(['received final regulatory approval for','broke ground on','announced FID on'])} a ${random.randint(1,10)}.{random.randint(0,9)}B project expected to {random.choice(['add '+str(cap)+'GW of capacity','produce '+str(random.randint(50,300))+',000 tonnes of green hydrogen annually','power over 1 million homes'])} once operational by {random.randint(2028,2032)}.",
                "investmentUSD": random.randint(1_000_000_000, 10_000_000_000),
                "capacityGW": cap,
                "expectedOperational": random.randint(2028,2032)
            }
        }
        out.append(drop_none(rec))
    save("renewable_energy", out)
register("renewable_energy", renewable_energy)

# ---------- 26. Climate Reports ----------
def climate():
    out = []
    for i in range(100):
        rec = {
            "climateReport": {
                "title": f"{random.choice(['IPCC Interim Briefing','WRI Annual Report','NOAA Climate Bulletin','UNEP Assessment'])}: {random.choice(['Arctic Sea Ice Hits Near-Record Low','Global Deforestation Rates Decline','Ocean Temperatures Reach New High','Extreme Weather Events Increase'])}",
                "findings": f"Data shows {random.choice(['Arctic sea ice extent','global deforestation rates','average ocean surface temperatures','extreme weather frequency'])} {random.choice(['declined','increased','reached a new record'])} by {random.randint(1,20)}% compared to {random.choice(['the previous year','the 2020 baseline','the 10-year average'])}. Scientists warn this could {random.choice(['accelerate permafrost thaw','exacerbate coastal flooding','impact global food security'])}.",
                "issuedBy": random.choice(["Intergovernmental Panel on Climate Change","World Resources Institute","NOAA","UNEP"]),
                "month": f"{random.choice(['January','March','May','September','November'])} {random.choice([2025,2026])}",
                "regionsOfConcern": random.sample(["Siberia","Northern Canada","Greenland","Amazon Basin","Sahel","Southeast Asia"], k=random.randint(1,3))
            }
        }
        out.append(drop_none(rec))
    save("climate", out)
register("climate", climate)

# ---------- 27. Agriculture News ----------
def agriculture():
    out = []
    crops = ["Soybeans","Corn","Wheat","Coffee","Rice","Cotton"]
    for i in range(100):
        crop = random.choice(crops)
        country = random.choice(["Brazil","USA","India","Vietnam","Argentina","Australia"])
        vol = random.randint(1_000_000, 110_000_000)
        rec = {
            "agriUpdate": f"{country} {crop.lower()} exports are projected to hit {('a record ' if random.random()<0.5 else '')}{vol/1e6:.0f} million tonnes for the {random.choice(['2025/26','2026/27'])} season, according to {random.choice(['the USDA','CONAB','local agriculture ministry'])}, as {random.choice(['favorable rainfall boosted yields','drought conditions reduced output','new farming techniques improved efficiency'])}. {random.choice(['Logistics bottlenecks could delay shipments.','Prices are expected to remain stable.','Farmers report strong demand from export markets.'])}",
            "country": country,
            "commodity": crop,
            "season": random.choice(["2025/26","2026/27"]),
            "projectedVolumeTonnes": vol,
            "reportDate": ts(fmt="date")
        }
        out.append(drop_none(rec))
    save("agriculture", out)
register("agriculture", agriculture)

# ---------- 28. Food Industry Reports ----------
def food_industry():
    out = []
    companies = ["Nestle","Kraft Heinz","Unilever","JDE Peet's","PepsiCo","General Mills","Tyson Foods"]
    for i in range(100):
        topic = random.choice(["recall","price_increase","commodity_report","new_product"])
        company = random.choice(companies)
        if topic == "recall":
            rec = {
                "foodIndustry": {
                    "company": company,
                    "headline": f"{company} Recalls {random.choice(['Frozen Pizza','Packaged Salad','Snack Bars','Canned Soup'])} Products Over {random.choice(['Undeclared Allergen','Possible Contamination','Mislabeling'])}",
                    "details": f"{company} has issued a voluntary recall of select products sold in {random.choice(['the US and Canada','Europe','multiple countries'])} due to {random.choice(['undeclared milk allergens','possible listeria contamination','incorrect labeling'])}. {random.choice(['No illnesses have been reported.','Several illnesses are under investigation.'])}",
                    "recallDate": ts(fmt="date"),
                    "affectedMarkets": random.sample(["US","CA","UK","DE","FR"], k=random.randint(1,3))
                }
            }
        else:
            commodity = random.choice(["Coffee","Cocoa","Wheat","Sugar","Beef"])
            rec = {
                "foodReport": f"Global {commodity.lower()} prices hit a {random.randint(2,15)}-year high as adverse weather in {random.choice(['Vietnam','Brazil','West Africa','Argentina'])} reduced yields by an estimated {random.randint(5,25)}%. Major producers including {company} have signaled upcoming price changes for consumers.",
                "commodity": commodity,
                "affectedCompanies": [company],
                "ts": ts(fmt="iso_z")
            }
        out.append(drop_none(rec))
    save("food_industry", out)
register("food_industry", food_industry)

# ---------- 29. Real Estate Projects ----------
def real_estate():
    out = []
    for i in range(100):
        rec = {
            "realEstateProject": {
                "developmentName": f"{random.choice(['Marina Bay','Skyline','Harbor View','Crescent Park','Riverfront'])} {random.choice(['Towers','Residences','Plaza','Estates'])}",
                "developer": random.choice(COMPANIES),
                "narrative": f"{random.choice(COMPANIES)} {random.choice(['broke ground on','announced plans for','completed'])} a ${random.randint(100,3000)}M mixed-use development featuring {random.randint(1,4)} {random.choice(['residential towers','office buildings','retail complexes'])}. Completion is slated for {random.choice(['late 2028','2029','2030'])}.",
                "location": random.choice(CITIES),
                "totalUnits": random.randint(100,3000),
                "investmentUSD": random.randint(100_000_000, 3_000_000_000),
                "expectedCompletion": random.choice(["2028-Q4","2029-Q2","2030-Q1","2029-Q4"])
            }
        }
        out.append(drop_none(rec))
    save("real_estate", out)
register("real_estate", real_estate)

# ---------- 30. Hotel Industry Updates ----------
def hotel():
    out = []
    brands = ["Ritz-Carlton","Hilton","Marriott","Four Seasons","Hyatt","InterContinental"]
    for i in range(100):
        brand = random.choice(brands)
        rec = {
            "hotelNews": f"{brand} announced {random.choice(['plans to open its first property in '+random.choice(COUNTRIES), 'an '+str(random.randint(6,24))+'-month renovation of its flagship property', 'a new loyalty program partnership', 'the closure of one of its properties'])}, set to {random.choice(['debut in '+str(random.randint(2027,2030)),'begin next quarter','complete by '+str(random.randint(2027,2029))])}. The announcement comes as part of {brand}'s broader push into {random.choice(['emerging tourism markets','luxury conference business','sustainable hospitality'])}.",
            "brand": brand,
            "rooms": maybe(random.randint(80,400), 0.6),
            "expectedOpening": maybe(str(random.randint(2027,2030)), 0.5),
            "id": rid("HTL")
        }
        out.append(drop_none(rec))
    save("hotel", out)
register("hotel", hotel)

# ---------- 31. Tourism Reports ----------
def tourism():
    out = []
    for i in range(100):
        country = random.choice(["Thailand","Spain","Mexico","Japan","Italy","UAE","Greece","Egypt"])
        arrivals = random.randint(1_000_000, 30_000_000)
        rec = {
            "tourismReport": {
                "country": country,
                "summary": f"{country} welcomed {arrivals/1e6:.1f} million foreign tourists in the {random.choice(['first five months of','first half of','past quarter of'])} {random.choice([2025,2026])}, {random.choice(['up','down'])} {random.randint(1,20)}% year-over-year, with {random.choice(['Chinese','Indian','American','European'])} visitors leading {random.choice(['growth','the decline'])}.",
                "period": f"{random.choice(['Jan-May','Jan-Jun','Q1'])} {random.choice([2025,2026])}",
                "arrivals": arrivals,
                "topSourceMarkets": random.sample(["China","India","South Korea","USA","Germany","UK"], k=random.randint(1,3))
            }
        }
        out.append(drop_none(rec))
    save("tourism", out)
register("tourism", tourism)

# ---------- 32. Cybersecurity Incidents ----------
def cybersecurity():
    out = []
    for i in range(100):
        company = random.choice(COMPANIES)
        rec = {
            "incidentReport": {
                "company": company,
                "category": "Cybersecurity Incident",
                "narrative": f"{company} confirmed a {random.choice(['breach','ransomware attack','phishing campaign','denial-of-service attack'])} affecting approximately {random.randint(10000, 5000000)} {random.choice(['customer records','user accounts','internal systems'])}. The incident occurred via {random.choice(['a third-party vendor misconfiguration','a phishing email targeting employees','an unpatched VPN appliance','a compromised admin credential'])}. The company has notified {random.choice(['regulators','affected customers','law enforcement'])}.",
                "discoveredDate": ts(fmt="date"),
                "disclosedDate": ts(fmt="date"),
                "recordsAffected": random.randint(10000,5000000),
                "regulatorNotified": random.choice([True,False])
            }
        }
        out.append(drop_none(rec))
    save("cybersecurity", out)
register("cybersecurity", cybersecurity)

# ---------- 33. Data Breach Reports ----------
def data_breach():
    out = []
    groups = ["ShadowLynx","DarkHydra","CrimsonFox","NightWraith","BlackOrchid"]
    for i in range(100):
        org = random.choice(COMPANIES)
        rec = {
            "breachReport": {
                "org": org,
                "details": {
                    "description": f"{org} disclosed a ransomware attack attributed to the '{random.choice(groups)}' group, which encrypted {random.choice(['scheduling systems','customer databases','internal file servers'])} across {random.randint(2,30)} {random.choice(['clinics','offices','data centers'])}. The attackers demanded ${random.randint(1,10)}M in cryptocurrency. The company says {random.choice(['no data was exfiltrated','an investigation into data exfiltration is ongoing','some customer data may have been accessed'])}.",
                    "outcome": random.choice(["ongoing_investigation","resolved","ransom_paid","ransom_refused"])
                },
                "ransomGroup": random.choice(groups),
                "ransomDemandUSD": random.randint(1_000_000, 10_000_000),
                "dateDetected": ts()
            }
        }
        out.append(drop_none(rec))
    save("data_breach", out)
register("data_breach", data_breach)

# ---------- 34. Technology Product Releases ----------
def tech_products():
    out = []
    companies = ["Quantix Systems","Nvidia","Apple","Microsoft","Samsung","Google","Intel","AMD"]
    for i in range(100):
        company = random.choice(companies)
        rec = {
            "techRelease": {
                "company": company,
                "product": f"{random.choice(['Q-7 Neural Processor','Rubin GPU Architecture','iPhone 18','Copilot for File Explorer','Galaxy Z Fold Ultra','Surface Pro 12'])}",
                "announcement": f"{company} unveiled its {random.choice(['next-gen','redesigned','flagship'])} product claiming {random.choice([str(random.randint(2,5))+'x the performance of its predecessor','a redesigned chassis with new materials','breakthrough AI integration features'])}. {random.choice(['Mass production begins next quarter.','Pre-orders open soon.','Availability is expected later this year.'])}",
                "releaseWindow": f"Q{random.randint(1,4)} {random.choice([2026,2027])}",
                "specs": maybe({"powerDrawWatts": random.randint(5,50), "processNode": random.choice(["3nm","4nm","5nm"])}, 0.5)
            }
        }
        out.append(drop_none(rec))
    save("tech_products", out)
register("tech_products", tech_products)

# ---------- 35. Startup Funding Announcements ----------
def startup_funding():
    out = []
    startups = ["RouteSense","NeuroLeap","Helios Grid","DataForge","CarbonLoop","PixelMint","QuantumLeap AI","BioSync"]
    investors = ["Sequoia Capital","Accel","Founders Fund","Andreessen Horowitz","Khosla Ventures","ARCH Venture Partners","Tiger Global"]
    for i in range(100):
        startup = random.choice(startups)
        amount = random.randint(2_000_000, 200_000_000)
        rec = {
            "fundingNews": f"{random.choice(['AI logistics','Biotech','Climate tech','Fintech','Cybersecurity'])} startup {startup} has raised ${amount/1e6:.0f}M in a {random.choice(['Series A','Series B','Series C','Seed'])} round led by {random.choice(investors)}, with participation from {random.choice(investors)} and {random.choice(investors)}. The company plans to {random.choice(['expand into European markets','double its engineering headcount','launch its first commercial product','accelerate R&D'])}.",
            "company": startup,
            "amountUSD": amount,
            "leadInvestor": random.choice(investors),
            "date": ts(fmt="date"),
            "id": rid("VC")
        }
        out.append(drop_none(rec))
    save("startup_funding", out)
register("startup_funding", startup_funding)

# ---------- 36. Venture Capital Activity ----------
def vc_activity():
    out = []
    for i in range(100):
        total = random.randint(20_000_000_000, 150_000_000_000)
        rec = {
            "vcActivity": {
                "headline": f"Global VC Funding {random.choice(['Rebounds','Falls','Surges'])} to ${total/1e9:.0f}B in Q{random.randint(1,4)} {random.choice([2025,2026])}",
                "summary": f"Venture capital investment globally {random.choice(['rose','declined'])} to ${total/1e9:.0f} billion, {random.choice(['a sharp rebound driven by mega-rounds in AI infrastructure','a decline reflecting investor caution','steady growth across multiple sectors'])}. The US accounted for roughly {random.randint(40,60)}% of total deal value, per {random.choice(['PitchBook','Crunchbase','CB Insights'])} data.",
                "period": f"Q{random.randint(1,4)} {random.choice([2025,2026])}",
                "totalUSD": total,
                "topSectors": random.sample(["AI Infrastructure","Climate Tech","Biotech","Fintech","Cybersecurity","Robotics"], k=random.randint(2,3))
            }
        }
        out.append(drop_none(rec))
    save("vc_activity", out)
register("vc_activity", vc_activity)

# ---------- 37. Telecommunications Updates ----------
def telecom():
    out = []
    operators = ["Vodafone","AT&T","Verizon","T-Mobile","Orange","Deutsche Telekom","Airtel"]
    for i in range(100):
        op = random.choice(operators)
        topic = random.choice(["rollout","outage","pricing","network_shutdown"])
        if topic == "outage":
            rec = {
                "telecomAlert": f"A major {random.choice(['fiber cut','data center outage','software bug'])} disrupted connectivity across parts of {', '.join(random.sample(COUNTRIES,2))} for nearly {random.randint(1,12)} hours. Service providers {random.choice(['rerouted traffic through alternate cables','restored service after a manual reboot','are still investigating the root cause'])}.",
                "outageDurationHours": random.randint(1,12),
                "incidentDate": ts(fmt="date"),
                "id": rid("TEL-OUTAGE")
            }
        else:
            rec = {
                "telecomUpdate": {
                    "operator": op,
                    "headline": f"{op} {random.choice(['Completes 5G Standalone Rollout','Announces Legacy Network Shutdown','Revises Pricing Plans'])} Across {random.randint(5,40)} {random.choice(['Cities','Regions','Markets'])}",
                    "body": f"{op} announced {random.choice(['deployment of 5G Standalone architecture','plans to decommission its legacy copper network','new pricing tiers for mobile plans'])}, promising {random.choice(['lower latency for enterprise applications','a transition to fiber alternatives','more flexible plans for consumers'])}.",
                    "completionDate": ts(fmt="date")
                }
            }
        out.append(drop_none(rec))
    save("telecom", out)
register("telecom", telecom)

# ---------- 38. Space Exploration News ----------
def space():
    out = []
    agencies = ["NASA","ESA","SpaceX","Roscosmos","JAXA","ISRO"]
    for i in range(100):
        agency = random.choice(agencies)
        rec = {
            "spaceNews": {
                "agency": agency,
                "mission": f"{random.choice(['Artemis IV','Starship Flight','JUICE','Europa Clipper','Chandrayaan','Mars Sample Return'])} {random.randint(1,20) if random.random()<0.3 else ''}".strip(),
                "narrative": f"{agency} {random.choice(['confirmed','announced','completed'])} {random.choice(['a six-month delay for its crewed lunar mission','a successful gravity assist maneuver','an integrated flight test with a successful booster catch','the deployment of a new satellite constellation'])}. {random.choice(['The mission will carry a crew of '+str(random.randint(2,7))+' astronauts.','The spacecraft is now on course for arrival in '+str(random.randint(2028,2032))+'.','Minor anomalies were reported but the mission continues nominally.'])}",
                "date": ts(fmt="date")
            }
        }
        out.append(drop_none(rec))
    save("space", out)
register("space", space)

# ---------- 39. Defense Sector Updates ----------
def defense():
    out = []
    contractors = ["Lockheed Martin","BAE Systems","Raytheon","Northrop Grumman","General Dynamics","Boeing Defense"]
    for i in range(100):
        contractor = random.choice(contractors)
        value = random.randint(500_000_000, 10_000_000_000)
        rec = {
            "defenseUpdate": f"The {random.choice(['U.S. Department of Defense','UK Ministry of Defence','Indian Ministry of Defence','German Bundeswehr'])} awarded a ${value/1e9:.1f}B contract to {contractor} for the production of {random.choice(['next-generation hypersonic missile defense systems','new naval frigates','advanced fighter jet components','autonomous reconnaissance drones'])}. The contract spans {random.randint(3,10)} years and includes deployment to bases in {', '.join(random.sample(['Guam','Alaska','Okinawa','Diego Garcia','Ramstein'],2))}.",
            "contractor": contractor,
            "contractValueUSD": value,
            "durationYears": random.randint(3,10),
            "awardDate": ts(fmt="slash")
        }
        out.append(drop_none(rec))
    save("defense", out)
register("defense", defense)

# ---------- 40. NGO Reports ----------
def ngo():
    out = []
    orgs = ["Doctors Without Borders","UNICEF","Amnesty International","Oxfam","Red Cross","World Food Programme"]
    for i in range(100):
        org = random.choice(orgs)
        affected = random.randint(10000, 2000000)
        rec = {
            "ngoReport": {
                "organization": org,
                "summary": f"{org} reports it has {random.choice(['treated','assisted','documented cases affecting'])} over {affected:,} {random.choice(['people','children','cholera cases','displaced families'])} in {random.choice(['flood-affected regions of South Sudan','conflict zones in the Sahel','drought-stricken areas of East Africa','refugee camps in the Middle East'])}. The organization is {random.choice(['calling for urgent international funding','appealing for volunteer medical staff','requesting additional supplies'])}.",
                "region": random.choice(["South Sudan","Sahel","East Africa","Middle East","Southeast Asia"]),
                "casesTreated": affected,
                "reportPeriod": f"{random.choice(['Jan-Mar','Apr-Jun','Jul-Sep','Oct-Dec'])} {random.choice([2025,2026])}"
            }
        }
        out.append(drop_none(rec))
    save("ngo", out)
register("ngo", ngo)

# ---------- run all ----------
if __name__ == "__main__":
    for name, fn in DOMAINS:
        fn()
    print(f"\nTotal domains: {len(DOMAINS)}, total records: {len(DOMAINS)*100}")
