#!/bin/bash

# GameHub Production Deployment Helper Script
# Run this on your Contabo VPS

set -e

DOMAIN="api.my-gamehub.com"
EMAIL="aa5913372@gmail.com"

echo "🚀 Starting GameHub Deployment on Contabo..."

# 1. Update system & install dependencies
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx certbot python3-certbot-nginx git curl

# 2. Install Docker (compose v2 plugin)
sudo apt install -y docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo usermod -aG docker $USER

# 3. Firewall Setup
echo "🛡️ Setting up firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

# 4. Validate nginx config exists
if [ ! -f "./nginx.conf" ]; then
  echo "❌ nginx.conf not found in current directory"
  exit 1
fi

# 5. Get SSL cert BEFORE loading the SSL nginx config
# Stop nginx first so certbot standalone can bind port 80
echo "🔒 Requesting SSL Certificate for $DOMAIN..."
sudo systemctl stop nginx || true
sudo certbot certonly --standalone --agree-tos --no-eff-email \
  -m "$EMAIL" -d "$DOMAIN"

# 6. Install Nginx Config (certs now exist so nginx -t won't fail)
echo "⚙️ Configuring Nginx..."
sudo cp ./nginx.conf /etc/nginx/sites-available/gamehub
sudo ln -sf /etc/nginx/sites-available/gamehub /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl restart nginx

echo ""
echo "--------------------------------------------------------"
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. cd ~/MyGameHub/backend"
echo "2. nano .env  (paste your production .env secrets)"
echo "3. docker compose up -d"
echo "4. docker compose logs -f  (verify everything started)"
echo "--------------------------------------------------------"