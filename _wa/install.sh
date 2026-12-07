#!/usr/bin/env bash
# MT Bokra WhatsApp server installer (by Mohamed Tony). Run as root on a fresh Ubuntu 22.04/24.04 server:
#   curl -fsSL https://raw.githubusercontent.com/tonymohammed98-alt/tonymohammed98-alt.github.io/main/_wa/install.sh | bash -s -- 2010XXXXXXXX
# The optional argument is YOUR personal WhatsApp number (country code, no +) that receives the send reports.
set -euo pipefail
REPORT_TO="${1:-}"
# 1 GB servers: add 2 GB swap so Docker has room
if [ ! -f /swapfile ]; then fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab; fi
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io python3 curl openssl cron util-linux
systemctl enable --now docker cron
mkdir -p /opt/mtbokra/sessions && cd /opt/mtbokra
if [ ! -f .env ]; then
  echo "KEY=$(openssl rand -hex 16)" > .env
  echo "PASS=$(openssl rand -hex 8)" >> .env
  echo "REPORT_TO=$REPORT_TO" >> .env
  chmod 600 .env
fi
. ./.env
# Oracle Cloud Ubuntu images block ports with iptables: open 3000 for the dashboard
if command -v iptables >/dev/null && ! iptables -C INPUT -p tcp --dport 3000 -j ACCEPT 2>/dev/null; then
  iptables -I INPUT 6 -p tcp --dport 3000 -j ACCEPT || iptables -I INPUT -p tcp --dport 3000 -j ACCEPT
  command -v netfilter-persistent >/dev/null && netfilter-persistent save || true
fi
docker rm -f waha 2>/dev/null || true
docker run -d --name waha --restart unless-stopped -p 3000:3000 \
  -v /opt/mtbokra/sessions:/app/.sessions \
  -e WHATSAPP_API_KEY="$KEY" -e WAHA_DASHBOARD_USERNAME=admin -e WAHA_DASHBOARD_PASSWORD="$PASS" \
  -e WHATSAPP_DEFAULT_ENGINE=NOWEB devlikeapro/waha
curl -fsSL "https://raw.githubusercontent.com/tonymohammed98-alt/tonymohammed98-alt.github.io/main/_wa/sender.py" -o sender.py
{ crontab -l 2>/dev/null | grep -v mtbokra || true; echo "*/10 * * * * cd /opt/mtbokra && curl -fsSL https://raw.githubusercontent.com/tonymohammed98-alt/tonymohammed98-alt.github.io/main/_wa/sender.py -o sender.py; flock -n /tmp/mtbokra.lock python3 sender.py >> sender.log 2>&1"; } | crontab -
IP=$(curl -fsS https://api.ipify.org || hostname -I | awk '{print $1}')
{
echo "=============================================="
echo " MT Bokra WhatsApp server is installed."
echo " 1) Open:  http://$IP:3000/dashboard"
echo "    user: admin    password: $PASS"
echo " 2) Start the session called 'default' and scan the QR"
echo "    from the MT Bokra phone (WhatsApp > Linked devices)."
echo " Keep the password private. Do not paste it in chats."
echo "=============================================="
} | tee /opt/mtbokra/info.txt
chmod 600 /opt/mtbokra/info.txt
