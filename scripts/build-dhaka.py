"""Turns raw OpenStreetMap extracts into src/data/dhaka.json.

Usage: python scripts/build-dhaka.py <folder with food.json, shop.json, geo.json>
The three files are Overpass API answers for the box 23.66,90.32,23.91,90.52 (queries in README.md).
Data (c) OpenStreetMap contributors, Open Database License.
"""
import json, math, re, sys
from collections import Counter, defaultdict

src = sys.argv[1]
load = lambda n: json.load(open(f'{src}/{n}.json', encoding='utf8'))['elements']
food, shop, geo = load('food'), load('shop'), load('geo')

LAT0, LON0 = 23.78, 90.40
KY, KX = 110_750, 111_320 * math.cos(math.radians(LAT0))
xy = lambda lat, lon: (round((lon - LON0) * KX), round((LAT0 - lat) * KY))  # metres, y grows south

def rings(rel):
    """Joins the open ways of a multipolygon into closed rings."""
    segs = [[(p['lat'], p['lon']) for p in m['geometry']] for m in rel['members'] if m.get('geometry') and len(m['geometry']) > 1]
    out = []
    while segs:
        r = segs.pop()
        grew = True
        while r[0] != r[-1] and grew:
            grew = False
            for i, s in enumerate(segs):
                if s[0] == r[-1]: r += s[1:]
                elif s[-1] == r[-1]: r += s[::-1][1:]
                else: continue
                segs.pop(i); grew = True; break
        out.append(r)
    return out

def inside(lat, lon, ring):
    hit = False
    for (a, b), (c, d) in zip(ring, ring[1:]):
        if (a > lat) != (c > lat) and lon < (d - b) * (lat - a) / (c - a) + b: hit = not hit
    return hit

def simplify(pts, tol):
    if len(pts) < 3: return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    L = math.hypot(bx - ax, by - ay)
    far, k = 0, 0
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        d = abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L if L else math.hypot(px - ax, py - ay)
        if d > far: far, k = d, i
    return simplify(pts[:k + 1], tol)[:-1] + simplify(pts[k:], tol) if far > tol else [pts[0], pts[-1]]

city = max(rings(next(e for e in geo if e['type'] == 'relation' and e['tags'].get('name:en') == 'Dhaka Metropolitan')), key=len)

# ---- neighbourhoods people actually use in an address
AREAS = {'Uttara': None, 'Uttarkhan': 'Uttar Khan', 'Dakshinkhan': 'Dokkhin Khan', 'Khilkhet': None, 'Nikunja': 'Nikunja 2', 'Bashundhara R/A': 'Bashundhara Residential Area', 'Baridhara': None,
 'Badda': 'Middle Badda', 'Shahjadpur': None, 'Gulshan 1': None, 'Gulshan 2': None, 'Banani': None, 'Mohakhali': None, 'Niketan': None, 'Tejgaon': None, 'Farmgate': None, 'Agargaon': None, 'Shyamoli': None,
 'Kallyanpur': None, 'Adabar': None, 'Mohammadpur': None, 'Lalmatia': None, 'Dhanmondi': None, 'Kalabagan': 'Kolabagan', 'Hazaribagh': None, 'Mirpur 1': None, 'Mirpur 2': None, 'Mirpur 11': None, 'Mirpur 12': None,
 'Mirpur 13': None, 'Pallabi': None, 'Kazipara': None, 'Shewrapara': None, 'Kafrul': 'East Kafrul', 'Moghbazar': 'Mogbazar', 'Malibagh': None, 'Shantinagar': None, 'Siddheshwari': 'Shiddheswari', 'Rampura': None, 'Banasree': None,
 'Khilgaon': None, 'Basabo': 'Middle Bashabo', 'Mugda': None, 'Motijheel': None, 'Paltan': None, 'Segunbagicha': None, 'Gulistan': None, 'Wari': None, 'Lakshmibazar': None, 'Islampur': None, 'Jatrabari': None,
 'Kamrangirchar': 'Kamrangirchor', 'Demra': None, 'Jurain': 'New Jurain', 'Katabon': None, 'Bhatara': None, 'Vashantek': 'Bhashantek', 'Satarkul': None}
EXTRA = {'Mirpur 10': (23.8069, 90.3687), 'Mirpur 14': (23.7985, 90.3872), 'Shahbagh': (23.7389, 90.3958), 'Dhaka University': (23.7315, 90.3955), 'New Market': (23.7333, 90.3837), 'Lalbagh': (23.7189, 90.3881),
 'Chawkbazar': (23.7163, 90.3957), 'Bangshal': (23.7187, 90.4044), 'Wari': (23.7180, 90.4180), 'Nazimuddin Road': (23.7222, 90.3990), 'Karwan Bazar': (23.7509, 90.3934), 'Cantonment': (23.8220, 90.4010), 'Hatirjheel': (23.7625, 90.4130), 'Airport': (23.8513, 90.4080)}
spots = defaultdict(list)
for e in shop:
    if 'place' in e['tags']:
        c = e.get('center', e); spots[(e['tags'].get('name:en') or e['tags']['name']).strip()].append((c['lat'], c['lon']))
areas = dict(EXTRA)
for show, key in AREAS.items():
    if show in areas: continue
    got = spots.get(key or show)
    if not got: print('no spot for', show); continue
    areas[show] = tuple(sum(v) / len(got) for v in zip(*got))
for s in range(1, 19):  # Uttara is large, so every sector counts as Uttara
    for i, p in enumerate(spots.get(f'Sector {s}', [])): areas[f'Uttara#{s}.{i}'] = p

# ---- what a place serves, from its cuisine tag and its own name
KINDS = [('Biriyani', r'bir[iy]+an|kacchi|tehari|haji |nanna|biryani|বিরিয়ানি|কাচ্চি|তেহারি'), ('Bangla food', r'bangla|regional|local|vor?ta|bhorta|vat|hotel|bhoj|hotel|হোটেল|রেস্তোর|ভাত|bengali|boarding|বোর্ডিং'),
 ('Kabab and grill', r'kebab|kabab|kabob|grill|barbecue|bbq|steak|shawa?rma|naan|কাবাব|tikka'), ('Burgers and chicken', r'burger|chicken|fried|kfc|bfc|cfc|popeyes|chillox|wings|sandwich|takeout'), ('Pizza and pasta', r"pizza|pasta|italian|domino"),
 ('Chinese and Asian', r'chinese|asian|thai|japan|korean|sushi|ramen|noodle|malaysian|vietnam|wok|dumpling|momo|china'), ('Indian', r'indian|dosa|mughal|delhi|curry|punjab'), ('Sweets and bakery', r'cake|sweet|mis(h|t)|bak(e|er)|pastry|confection|dessert|bread|donut|মিষ্টি|মিষ্টান্ন'),
 ('Tea and coffee', r'coffee|tea\b|cafe|café|cha\b|chai|espresso|চা'), ('Street snacks', r'fuc?h?ka|fuska|chotpoti|chatpati|singara|puri|street|jhal|halim|pitha|ফুচকা|চটপটি'), ('Ice cream and juice', r'ice.?cream|juice|lassi|gelato|movenpick|smoothie|জুস')]
BY_TAG = {'cafe': 8, 'ice_cream': 10, 'bakery': 7, 'confectionery': 7, 'pastry': 7, 'tea': 8, 'coffee': 8}
TYPES = {'restaurant': 'Restaurant', 'fast_food': 'Fast food', 'cafe': 'Cafe', 'food_court': 'Food court', 'ice_cream': 'Ice cream', 'bakery': 'Bakery', 'confectionery': 'Sweet shop', 'pastry': 'Pastry shop', 'tea': 'Tea stall', 'coffee': 'Coffee shop'}
SKIP = re.compile(r'^(vendors?|street vendors?|canteen|restaurants?|bakery|cafe|hotel|shop|fast food|food court|tea stalls?|tong|test|n/?a|তেল)$|\bvilla\b|\bmonjil\b|\bmanzil\b|\bstore\b.*\bmobile\b|closed|bondho', re.I)
latin = lambda s: not re.search(r'[^\x00-\u024f\u2010-\u2027]', s)
has_bangla = lambda s: bool(re.search(r'[\u0980-\u09ff]', s))

rows, seen, dropped = [], defaultdict(list), Counter()
for e in food + [x for x in shop if 'shop' in x['tags']]:
    t, c = e['tags'], e.get('center', e)
    lat, lon = c['lat'], c['lon']
    if not inside(lat, lon, city): dropped['outside the city'] += 1; continue
    name = t['name']
    if not latin(name) and t.get('name:en'): name = t['name:en']
    if not latin(name) and not has_bangla(name): dropped['script'] += 1; continue
    name = re.sub(r'\s+', ' ', name).strip(' ,.-')
    if len(name) > 44: name = re.split(r'\s*[,|(]\s*|\s-\s', name)[0][:44].strip()
    if len(name) < 2 or SKIP.search(name): dropped['no real name'] += 1; continue
    if name.isupper() and len(name) > 6 or name.islower(): name = re.sub(r"[A-Za-z][A-Za-z']*", lambda m: m[0][0].upper() + m[0][1:].lower(), name)
    x, y = xy(lat, lon); key = re.sub(r'\W', '', name.lower())
    if any(math.hypot(x - a, y - b) < 70 for a, b in seen[key]): dropped['listed twice'] += 1; continue
    seen[key].append((x, y))
    kind = t['amenity'] if t.get('amenity') in TYPES else t['shop']
    text = ' '.join([name, t.get('cuisine', ''), t.get('name:en', '')]).lower().replace('_', ' ').replace(';', ' ')
    ks = {i for i, (_, rx) in enumerate(KINDS) if re.search(rx, text)}
    if kind in BY_TAG: ks.add(BY_TAG[kind])
    area = min(areas, key=lambda a: math.hypot(*(p - q for p, q in zip((x, y), xy(*areas[a]))))).split('#')[0]
    street = t.get('addr:street', ''); street = street if latin(street) and len(street) < 48 else ''
    hours = t.get('opening_hours', ''); hours = hours if re.fullmatch(r'(Mo-Su )?[0-9]{2}:[0-9]{2}-[0-9]{2}:[0-9]{2}|24/7', hours) else ''
    rows.append((name, x, y, area, TYPES[kind], sorted(ks), street, hours.replace('Mo-Su ', '')))

names = [a for a, _ in Counter(r[3] for r in rows).most_common()]
types = [a for a, _ in Counter(r[4] for r in rows).most_common()]
rows.sort(key=lambda r: (names.index(r[3]), r[0].lower()))
places = [[r[0], r[1], r[2], names.index(r[3]), types.index(r[4]), sum(1 << k for k in r[5]), *([r[6], r[7]] if r[7] else [r[6]] if r[6] else [])] for r in rows]

# ---- streets and water, enough to draw the city
flat = lambda pts: [v for p in pts for v in p]
box = lambda pts: any(-9000 < x < 13500 and -14500 < y < 14000 for x, y in pts)
rank = {'motorway': 3, 'trunk': 3, 'primary': 2, 'secondary': 1}
roads = [[rank[e['tags']['highway']], *flat(simplify([xy(p['lat'], p['lon']) for p in e['geometry']], 9))] for e in geo if e['type'] == 'way' and 'highway' in e['tags']]
water = []
for e in geo:
    if e['tags'].get('natural') != 'water': continue
    for r in ([[(p['lat'], p['lon']) for p in e['geometry']]] if e['type'] == 'way' else rings(e)):
        pts = [xy(*p) for p in r]
        size = abs(sum(a * d - b * c for (a, b), (c, d) in zip(pts, pts[1:]))) / 2
        if len(pts) > 3 and size > 30_000 and box(pts): water.append(flat(simplify(pts[:len(pts) // 2], 14)[:-1] + simplify(pts[len(pts) // 2:], 14)))

data = {'asOf': '2026-12-31', 'areas': [[a, *(round(sum(r[i] for r in rows if r[3] == a) / sum(r[3] == a for r in rows)) for i in (1, 2))] for a in names], 'types': types, 'kinds': [k for k, _ in KINDS],
        'places': places, 'roads': roads, 'water': water, 'edge': flat(simplify([xy(*p) for p in city[:len(city) // 2]], 40)[:-1] + simplify([xy(*p) for p in city[len(city) // 2:]], 40))}
json.dump(data, open('src/data/dhaka.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
sys.stdout.reconfigure(encoding='utf-8')
print(len(places), 'places in', len(names), 'areas; dropped', dict(dropped)); print(Counter(r[3] for r in rows).most_common(70)); print(Counter(r[4] for r in rows))
print([(k, sum(1 for r in rows if i in r[5])) for i, (k, _) in enumerate(KINDS)], 'untyped', sum(not r[5] for r in rows)); print('roads', len(roads), sum(len(r) for r in roads) // 2, 'water', len(water), sum(map(len, water)) // 2)
