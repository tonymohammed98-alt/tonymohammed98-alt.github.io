#!/bin/bash
# Installs the reply webhook receiver as a service and points WAHA's session webhook at it.
set -e
cd /opt/mtbokra
. ./.env
R=$1
curl -fsSL $R/hook.py -o hook.py
echo '{"201040667332":{"id":"mazmazza","name":"مزمزة","at":"2026-12-07 05:14"}}' > extra.json
iptables -C INPUT -i docker0 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -i docker0 -j ACCEPT
netfilter-persistent save >/dev/null 2>&1 || true
cat > /etc/systemd/system/mtbokra-hook.service <<S
[Unit]
After=network.target
[Service]
ExecStart=/usr/bin/python3 /opt/mtbokra/hook.py
Restart=always
[Install]
WantedBy=multi-user.target
S
systemctl daemon-reload; systemctl enable --now mtbokra-hook; systemctl restart mtbokra-hook
sleep 2; systemctl is-active mtbokra-hook
curl -s -X PUT -H "X-Api-Key: $KEY" -H "Content-Type: application/json" localhost:3000/api/sessions/default \
  -d '{"config":{"webhooks":[{"url":"http://172.17.0.1:8080/hook","events":["message"]}]}}' | head -c 200; echo
sleep 15
curl -s -H "X-Api-Key: $KEY" localhost:3000/api/sessions/default | head -c 300; echo
