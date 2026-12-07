# Slow bulk sender: python3 bulk.py <batch.json url>. Logs to bulk.log, skips numbers already in sent.json.
# Safety (after a WhatsApp ban): one message every ~18-25 min, only 10:00-21:00 Cairo, max 20 per day, stops if the session is not WORKING.
import json, os, random, sys, time, urllib.request
os.chdir("/opt/mtbokra")
env = dict(l.strip().split("=", 1) for l in open(".env") if "=" in l)
KEY = env["KEY"]; BASE = "http://localhost:3000"
def api(path, body=None):
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body else None,
        headers={"X-Api-Key": KEY, "Content-Type": "application/json"}, method="POST" if body else "GET")
    return json.loads(urllib.request.urlopen(req, timeout=60).read() or "{}")
items = json.loads(urllib.request.urlopen(sys.argv[1], timeout=60).read())["items"]
sent = json.load(open("sent.json")) if os.path.exists("sent.json") else {}
log = open("bulk.log", "a")
from datetime import datetime, timedelta, timezone
CAIRO = timezone(timedelta(hours=2))
def today_count():
    d = datetime.now(CAIRO).strftime("%Y-%m-%d")
    return sum(1 for v in sent.values() if v.get("day") == d)
for it in items:
    n = it["number"]
    if n in sent: continue
    while True:
        now = datetime.now(CAIRO)
        if 10 <= now.hour < 21 and today_count() < 20: break
        time.sleep(600)
    if api("/api/sessions/default").get("status") != "WORKING":
        print(time.strftime("%H:%M"), "STOP session not WORKING", file=log, flush=True); break
    try:
        if not api(f"/api/contacts/check-exists?phone={n}&session=default").get("numberExists"):
            print(time.strftime("%H:%M"), "NOWA", it["id"], file=log, flush=True); continue
        api("/api/sendText", {"session": "default", "chatId": n + "@c.us", "text": it["text"], "linkPreview": True})
        sent[n] = {"id": it["id"], "name": it["name"], "at": time.strftime("%Y-%m-%d %H:%M"), "day": datetime.now(CAIRO).strftime("%Y-%m-%d")}
        json.dump(sent, open("sent.json", "w"), ensure_ascii=False)
        print(time.strftime("%H:%M"), "SENT", it["id"], file=log, flush=True)
    except Exception as e:
        print(time.strftime("%H:%M"), "ERR", it["id"], e, file=log, flush=True)
    time.sleep(random.randint(1080, 1500))
print(time.strftime("%H:%M"), "DONE", file=log, flush=True)
