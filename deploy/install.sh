#!/usr/bin/env bash
# ARCHIEMA website installer for an Ubuntu 22.04/24.04 server.
#
# Runs the site in Docker (its own PostgreSQL included) on a separate port, so it does
# not touch anything else on the server (nginx, ERPNext, MariaDB, Redis...).
#
#   curl -fsSL https://raw.githubusercontent.com/Maree27/ARCHIEMA-Website/main/deploy/install.sh | sudo bash
#
# Options (environment variables):
#   WEB_PORT=8090      port the site is published on
#   BRANCH=main        git branch to deploy
#   APP_DIR=/opt/archiema-website
#   ADMIN_EMAIL=admin@archiema.com
#
# Running it again updates the site to the latest code and keeps data and settings.
set -euo pipefail

WEB_PORT="${WEB_PORT:-8090}"
BRANCH="${BRANCH:-main}"
APP_DIR="${APP_DIR:-/opt/archiema-website}"
REPO="${REPO:-https://github.com/Maree27/ARCHIEMA-Website.git}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@archiema.com}"

say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mError: %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "Run as root (use sudo)."

# 1. Docker + git (installed only if missing)
if ! command -v docker >/dev/null 2>&1; then
  say "Installing Docker"
  apt-get update -y
  apt-get install -y docker.io docker-compose-v2 git curl
  systemctl enable --now docker
fi
command -v git >/dev/null 2>&1 || apt-get install -y git
docker compose version >/dev/null 2>&1 || apt-get install -y docker-compose-v2

# 2. Code
if [ -d "$APP_DIR/.git" ]; then
  say "Updating code in $APP_DIR ($BRANCH)"
  git -C "$APP_DIR" fetch origin "$BRANCH"
  git -C "$APP_DIR" checkout -B "$BRANCH" "origin/$BRANCH"
  FIRST_INSTALL=0
else
  # Refuse to take a port that something else (e.g. ERPNext) already uses.
  if ss -ltnH "( sport = :$WEB_PORT )" | grep -q .; then
    die "Port $WEB_PORT is already in use. Re-run with another port, e.g. WEB_PORT=8091."
  fi
  say "Downloading code to $APP_DIR ($BRANCH)"
  git clone --branch "$BRANCH" --depth 1 "$REPO" "$APP_DIR"
  FIRST_INSTALL=1
fi
cd "$APP_DIR"

# 3. Settings (.env is created once with random secrets and kept on updates)
if [ ! -f .env ]; then
  say "Creating settings with random passwords"
  IP="$(curl -fsS4 https://api.ipify.org 2>/dev/null || hostname -I | awk '{print $1}')"
  ADMIN_PASSWORD="$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-16)"
  cat > .env <<ENV
AUTH_SECRET="$(openssl rand -hex 32)"
POSTGRES_PASSWORD="$(openssl rand -hex 16)"
ADMIN_EMAIL="$ADMIN_EMAIL"
ADMIN_PASSWORD="$ADMIN_PASSWORD"
SITE_URL="http://$IP:$WEB_PORT"
CONTACT_EMAIL="info@archiema.it"
WEB_PORT="$WEB_PORT"
# Plain http for testing: remove this line once the site runs behind HTTPS.
COOKIE_SECURE="false"
ENV
  chmod 600 .env
fi

# 4. Firewall (only if ufw is active)
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  PORT_IN_ENV="$(grep -E '^WEB_PORT=' .env | cut -d'"' -f2)"
  ufw allow "${PORT_IN_ENV:-$WEB_PORT}/tcp" >/dev/null
fi

# 5. Build and start (project name keeps containers separate from anything else)
say "Building and starting the website (first build takes a few minutes)"
docker compose -p archiema up -d --build
docker image prune -f >/dev/null 2>&1 || true

# 6. Wait until it answers
PORT_IN_ENV="$(grep -E '^WEB_PORT=' .env | cut -d'"' -f2)"
for _ in $(seq 1 60); do
  if curl -fsS -o /dev/null "http://127.0.0.1:${PORT_IN_ENV}/en"; then break; fi
  sleep 3
done
curl -fsS -o /dev/null "http://127.0.0.1:${PORT_IN_ENV}/en" || die "The site did not start. Check logs: docker compose -p archiema logs web"

SITE_URL="$(grep -E '^SITE_URL=' .env | cut -d'"' -f2)"
say "Done"
echo "  Website:       $SITE_URL"
echo "  Admin panel:   $SITE_URL/admin"
if [ "$FIRST_INSTALL" = "1" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
  echo "  Admin login:   $ADMIN_EMAIL"
  echo "  Password:      $ADMIN_PASSWORD   (shown once: change it under Account & admins)"
fi
echo
echo "  Update later:  curl -fsSL https://raw.githubusercontent.com/Maree27/ARCHIEMA-Website/$BRANCH/deploy/install.sh | sudo BRANCH=$BRANCH bash"
echo "  Logs:          cd $APP_DIR && docker compose -p archiema logs -f web"
