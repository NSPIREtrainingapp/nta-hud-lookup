import csv, json, os, sys
SRC = sys.argv[1]; OUT = sys.argv[2]
def norm(s): return "".join(ch for ch in s.upper() if ch.isalnum())
def shard(k):
    h = 0
    for ch in k: h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    return "%02x" % (h % 256)
def num(v):
    v = v.strip()
    try: return int(float(v)) if v else None
    except ValueError: return None
shards = {}
for r in csv.DictReader(open(SRC, encoding="utf-8")):
    k = norm(r["Property HUD ID"])
    if not k: continue
    rec = [r["Property Name"].strip(), r["Property Address"].strip(), r["Property City"].strip(),
           r["Property State"].strip(), r["Property Postal Code"].strip(), num(r["Unit Total"]), num(r["BLDG Total"])]
    shards.setdefault(shard(k), {})[k] = rec
os.makedirs(OUT, exist_ok=True)
for s, d in shards.items():
    json.dump(d, open(os.path.join(OUT, s + ".json"), "w"), separators=(",", ":"), ensure_ascii=False)
sizes = [os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)]
print("shards", len(shards), "records", sum(len(d) for d in shards.values()), "max KB", max(sizes)//1024, "total MB", round(sum(sizes)/1e6,1))
