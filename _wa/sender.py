"""MT Bokra outbox sender (by Mohamed Tony).
Runs every 10 minutes on the server. Reads _wa/outbox.json from GitHub, checks each
number is on WhatsApp, sends approved messages with random gaps, max 20 per day,
only 10:00-21:00 Cairo time, and reports results to REPORT_TO."""
import json, os, random, time, urllib.request, datetime

BASE = "http://localhost:3000"
OUTBOX = "https://raw.githubusercontent.com/tonymohammed98-alt/tonymohammed98-alt.github.io/main/_wa/outbox.json"
env = dict(l.strip().split("=", 1) for l in open(".env") if "=" in l)
KEY, REPORT_TO = env["KEY"], env.get("REPORT_TO", "")
SENT = "sent.json"
DAILY_MAX, GAP = 20, (150, 300)

def api(method, path, body=None):
    req = urllib.request.Request(BASE + path, method=method, headers={"X-Api-Key": KEY, "Content-Type": "application/json"},
                                 data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req, timeout=60) as r:
        t = r.read().decode() or "{}"
        return json.loads(t)

now = datetime.datetime.utcnow() + datetime.timedelta(hours=2)
if not (10 <= now.hour < 21):
    raise SystemExit(0)
sent = json.load(open(SENT)) if os.path.exists(SENT) else {}
today = now.strftime("%Y-%m-%d")
done_today = sum(1 for v in sent.values() if v.get("day") == today and v.get("status") == "sent")
try:
    outbox = json.loads(urllib.request.urlopen(OUTBOX + "?t=%d" % time.time(), timeout=30).read().decode())
except Exception as e:
    print(now, "outbox error", e); raise SystemExit(0)
sess = api("GET", "/api/sessions/default")
if sess.get("status") != "WORKING":
    print(now, "session not working:", sess.get("status")); raise SystemExit(0)

report = []
for item in outbox.get("approved", []):
    num, mid = item["number"], item["id"]
    if mid in sent or done_today >= DAILY_MAX:
        continue
    chk = api("GET", f"/api/contacts/check-exists?phone={num}&session=default")
    if not chk.get("numberExists"):
        sent[mid] = {"day": today, "status": "no_whatsapp", "name": item.get("name")}
        report.append(f"✗ {item.get('name')} ({num}) مش على واتساب")
    else:
        api("POST", "/api/sendText", {"session": "default", "chatId": chk.get("chatId") or f"{num}@c.us",
                                      "text": item["text"], "linkPreview": True})
        sent[mid] = {"day": today, "status": "sent", "name": item.get("name"), "at": now.strftime("%H:%M")}
        done_today += 1
        report.append(f"✓ {item.get('name')} ({num}) اتبعت {now.strftime('%H:%M')}")
    json.dump(sent, open(SENT, "w"), ensure_ascii=False, indent=1)
    time.sleep(random.randint(*GAP))
    now = datetime.datetime.utcnow() + datetime.timedelta(hours=2)

if report and REPORT_TO:
    api("POST", "/api/sendText", {"session": "default", "chatId": f"{REPORT_TO}@c.us",
                                  "text": "تقرير MT Bokra:\n" + "\n".join(report)})
print(now, report)
