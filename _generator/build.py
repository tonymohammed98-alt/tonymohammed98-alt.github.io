import os, json, html, sys
sys.path.insert(0, os.path.dirname(__file__))
from shops import SHOPS, THEMES, G

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
e = html.escape

def img(pid, w): return f"{G}{pid}=w{w}"
def wa(phone): return "20" + phone.lstrip("0")
def pretty(phone): return f"{phone[:3]} {phone[3:7]} {phone[7:]}"

TPL = open(os.path.join(os.path.dirname(__file__), "template.html"), encoding="utf-8").read()

for s in SHOPS:
    t = THEMES[s["theme"]]
    w = wa(s["phone"])
    logo_html = (f'<img class="logo" src="{img(s["logo"],400)}" alt="لوجو {e(s["ar"])}">' if s["logo"]
                 else f'<div class="logo mono">{e(s["ar"][:1])}</div>')
    brand_icon = (f'<img src="{img(s["logo"],200)}" alt="">' if s["logo"] else f'<span class="mini">{e(s["ar"][:1])}</span>')
    gal = "".join(f'<img src="{img(p,900 if i==0 else 600)}" alt="{e(s["ar"])}" loading="lazy">' for i, p in enumerate([s["hero"]] + s["gallery"]))
    about_pics = "".join(f'<img src="{img(p,800)}" alt="{e(s["ar"])}" loading="lazy">' for p in s["gallery"][:2])
    hours = "".join(f'<p><b>{e(a)}</b><span>{e(b)}</span></p>' for a, b in s["hours"])
    extras = "".join(f'<div class="box"><b>{e(a)}</b><span>{e(b)}</span></div>' for a, b in s["extras"])
    strip = "".join(f"<span>{e(x)}</span>" for x in s["strip"])
    menu = {k: [[n, d, (str(p).translate(AR) + " ج") if isinstance(p, int) else p] for n, d, p in v] for k, v in s["menu"].items()}
    shop_img = s["gallery"][-1] if s["slug"] in ("hussein-beauty-center",) else s["hero"]
    rep = {
        "{{TITLE}}": e(f'{s["ar"]} | {s["en"].split("·")[0].strip()}'),
        "{{DESC}}": e(f'{s["ar"]} - {s["kind"]} في {s["addr"]}. {s["tagline"]}'),
        "{{FONT}}": t["font"].replace(" ", "+"), "{{FONTNAME}}": t["font"],
        "{{BG}}": t["bg"], "{{INK}}": t["ink"], "{{CARD}}": t["card"], "{{ACC}}": t["accent"], "{{ACC2}}": t["accent2"],
        "{{DARK}}": t["dark"], "{{SOFT}}": t["soft"], "{{ONACC}}": t["onAccent"], "{{LINE}}": t["line"],
        "{{AR}}": e(s["ar"]), "{{EN}}": e(s["en"]), "{{KIND}}": e(s["kind"]), "{{TAGLINE}}": e(s["tagline"]),
        "{{HERO}}": img(s["hero"], 1600), "{{LOGO}}": logo_html, "{{BRANDICON}}": brand_icon,
        "{{STRIP}}": strip, "{{ABOUT_TITLE}}": s["about_title"], "{{ABOUT}}": e(s["about"]), "{{ABOUT_PICS}}": about_pics,
        "{{GALLERY}}": gal, "{{EXTRA_TITLE}}": s["extra_title"], "{{EXTRAS}}": extras,
        "{{ADDR}}": e(s["addr"]), "{{HOURS}}": hours, "{{PHONE}}": pretty(s["phone"]), "{{WA}}": w,
        "{{MAPS}}": f'https://www.google.com/maps/place/?q=place_id:{s["cid_pid"]}',
        "{{SHOPIMG}}": img(shop_img, 1000), "{{MENU}}": json.dumps(menu, ensure_ascii=False),
    }
    out = TPL
    for k, v in rep.items(): out = out.replace(k, v)
    assert "{{" not in out, [l for l in out.splitlines() if "{{" in l][:3]
    os.makedirs(f'{OUT}/{s["slug"]}', exist_ok=True)
    open(f'{OUT}/{s["slug"]}/index.html', "w", encoding="utf-8").write(out)
    print("built", s["slug"])
