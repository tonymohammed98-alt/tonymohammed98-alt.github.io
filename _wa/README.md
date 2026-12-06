# MT Bokra WhatsApp sender (by Mohamed Tony)
- `install.sh`: one-command setup of WAHA (WhatsApp HTTP API) + the sender on an Ubuntu server.
- `sender.py`: every 10 min, sends messages listed in `outbox.json` under `approved` (each: id, name, number like 2010xxxxxxxx, text). Skips numbers not on WhatsApp, max 20/day, 10:00-21:00 Cairo, 2.5-5 min apart, reports to the owner's WhatsApp.
- Only add items to `approved` after the owner approves the exact list.
