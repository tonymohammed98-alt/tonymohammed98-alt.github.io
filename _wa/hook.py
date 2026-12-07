# Receives WAHA "message" webhooks on 127.0.0.1/172.17.0.1:8080, logs replies from leads to replies.jsonl
# and sends one short acknowledgement per lead (first reply only).
import json, os, time, urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer
os.chdir("/opt/mtbokra")
env = dict(l.strip().split("=", 1) for l in open(".env") if "=" in l)
KEY = env["KEY"]
ACK = "شكرًا جدًا على ردك 🙏 معاك محمد من MT Bokra، هرد عليك بالتفاصيل خلال شوية."
def send(chat, text):
    req = urllib.request.Request("http://localhost:3000/api/sendText", method="POST",
        data=json.dumps({"session": "default", "chatId": chat, "text": text}).encode(),
        headers={"X-Api-Key": KEY, "Content-Type": "application/json"})
    urllib.request.urlopen(req, timeout=30).read()
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        self.send_response(200); self.end_headers()
        try:
            ev = json.loads(body)
            if ev.get("event") != "message": return
            p = ev.get("payload", {})
            if p.get("fromMe"): return
            chat = p.get("from", ""); num = chat.split("@")[0]
            sent = {}
            for f in ("extra.json", "sent.json"):
                if os.path.exists(f): sent.update(json.load(open(f)))
            if num not in sent: return
            rec = {"at": time.strftime("%Y-%m-%d %H:%M"), "num": num, "id": sent[num]["id"], "name": sent[num]["name"],
                   "text": p.get("body") or ("[" + (p.get("_data", {}).get("message", {}) and "media") + "]")}
            open("replies.jsonl", "a").write(json.dumps(rec, ensure_ascii=False) + "\n")
            acked = json.load(open("acked.json")) if os.path.exists("acked.json") else []
            if num not in acked:
                time.sleep(20); send(chat, ACK); acked.append(num); json.dump(acked, open("acked.json", "w"))
        except Exception as e:
            open("hook.err", "a").write(repr(e) + "\n")
HTTPServer(("0.0.0.0", 8080), H).serve_forever()
