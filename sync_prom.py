import urllib.request, xml.etree.ElementTree as ET, json, os, getpass

FEED_URL = "https://baglover.prom.ua/products_feed.xml?hash_tag=f097f0688113a3f8d2708599e194fb41&sales_notes=&product_ids=&label_ids=&exclude_fields=&html_description=0&yandex_cpa=&process_presence_sure=&languages=uk&extra_fields=&group_ids="

req = urllib.request.Request(FEED_URL, headers={"User-Agent": "Mozilla/5.0"})
xml_data = urllib.request.urlopen(req, timeout=20).read()
root = ET.fromstring(xml_data)

cats = {}
for c in root.findall(".//categories/category"):
    cid = c.attrib.get("id")
    cname = (c.text or "").strip()
    if cid and cname:
        cats[cid] = cname[0].upper() + cname[1:]

items = []
for idx, off in enumerate(root.findall(".//offers/offer"), 1):
    name = (off.findtext("name") or "").strip()
    price = int(float(off.findtext("price") or 0))
    cid = off.findtext("categoryId") or ""
    category = cats.get(cid, "Інше")
    fix_map = {"Ремні чоловічі": "Ремені чоловічі", "Новорічні герлянди": "Новорічні гірлянди"}
    category = fix_map.get(category, category)

    desc = (off.findtext("description") or "").strip()
    avail = off.attrib.get("available", "true").lower() == "true"
    pics = [p.text.strip() for p in off.findall("picture") if p.text and p.text.strip()]
    if not name or not pics:
        continue
    items.append({
        "id": int(off.attrib.get("id", idx)),
        "name": name,
        "category": category,
        "price": price,
        "desc": desc,
        "img": pics[0],
        "images": pics[:10],
        "outOfStock": not avail
    })

if items:
    out_js = "const products = " + json.dumps(items, ensure_ascii=False, indent=2) + ";\n"
    local_p = f"/Users/{getpass.getuser()}/Desktop/products.js"
    if os.path.exists(os.path.dirname(local_p)):
        open(local_p, "w", encoding="utf-8").write(out_js)
    open("products.js", "w", encoding="utf-8").write(out_js)
    print(f"OK! Синхронізовано {len(items)} товарів із YML-фіду Prom.ua!")
