#!/usr/bin/env bash
# ZX Global Technology: deploy and maintain the site on a VPS (Docker + nginx on the host).
#
#   ./deploy/deploy.sh                 first install or update: build, start, seed (first time), nginx + HTTPS
#   ./deploy/deploy.sh backup [dir]    database dump + uploaded files (default dir: ./backups)
#   ./deploy/deploy.sh logs            follow the app logs
#   ./deploy/deploy.sh status          containers and a health check
#   ./deploy/deploy.sh admin-password <email> <new-password>
#
# Run it from anywhere as a user that can use Docker; nginx/certbot steps use sudo when needed.
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT=$PWD
COMPOSE=(docker compose -f "$ROOT/docker-compose.prod.yml")
STAGING_CONF=deploy/nginx/zxglobaltech-staging.conf
FINAL_CONF=deploy/nginx/zxglobaltech.conf
FINAL_DOMAIN=zxglobaltech.com

bold() { printf '\033[1m%s\033[0m\n' "$*"; }
step() { printf '\n\033[1;34m==>\033[0m \033[1m%s\033[0m\n' "$*"; }
ok() { printf '\033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '\033[33m!\033[0m %s\n' "$*"; }
die() { printf '\033[31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# Read KEY from .env without executing the file.
env_get() {
  local line
  line=$(grep -E "^$1=" .env 2>/dev/null | tail -n1 || true)
  line=${line#*=}
  line=${line%\"}; line=${line#\"}; line=${line%\'}; line=${line#\'}
  printf '%s' "$line"
}

# Set KEY=value in .env (replacing an existing line).
env_set() {
  local key=$1 value=$2
  if grep -qE "^$key=" .env; then
    sed -i "s|^$key=.*|$key=$value|" .env
  else
    printf '%s=%s\n' "$key" "$value" >> .env
  fi
}

SUDO=''
[ "$(id -u)" -eq 0 ] || SUDO='sudo'

app_port() { local p; p=$(env_get APP_PORT); printf '%s' "${p:-3090}"; }

wait_healthy() {
  local port=$1 _
  for _ in $(seq 1 90); do
    # Quiet: "connection refused/reset" is normal while the app is still starting.
    if curl -fs -o /dev/null "http://127.0.0.1:$port/en" 2>/dev/null; then return 0; fi
    sleep 2
  done
  return 1
}

# Number of admin users, or nothing if the database is not running yet.
admin_count() {
  "${COMPOSE[@]}" exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "select count(*) from users"' 2>/dev/null |
    tr -d '[:space:]' || true
}

# A first install needs the first admin login in .env.
check_seed_settings() {
  local email pw
  email=$(env_get SEED_ADMIN_EMAIL)
  pw=$(env_get SEED_ADMIN_PASSWORD)
  if [ -z "$email" ] || [ "$email" = "admin@example.com" ]; then
    die "First install: set SEED_ADMIN_EMAIL in .env to the real address for the first admin login (now: '${email:-empty}')."
  fi
  [[ $email == *@*.* ]] || die "SEED_ADMIN_EMAIL in .env is not a valid email address: '$email'."
  [ ${#pw} -ge 10 ] || die "First install: set SEED_ADMIN_PASSWORD in .env (10+ characters; now ${#pw})."
}

# ---------------------------------------------------------------------------

preflight() {
  step "Checking the server"
  command -v docker >/dev/null || die "Docker is not installed."
  docker compose version >/dev/null 2>&1 || die "Docker Compose v2 (docker compose) is not available."
  command -v curl >/dev/null || die "curl is not installed."
  ok "Docker $(docker version --format '{{.Server.Version}}' 2>/dev/null || echo '?')"

  if [ ! -f .env ]; then
    cp .env.example .env
    chmod 600 .env
    env_set NEXT_PUBLIC_SITE_URL "https://zxglobaltech.spidasystems.com"
    env_set APP_PORT 3090
    env_set POSTGRES_PASSWORD "$(openssl rand -hex 24 2>/dev/null || head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"
    env_set SEED_ADMIN_PASSWORD ""
    env_set DATABASE_URL ""
    env_set UPLOAD_DIR ""
    bold ""
    bold "Created .env with a generated database password."
    echo "Edit it now and fill in:"
    echo "  SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD   the first admin login (password 10+ characters)"
    echo "  SMTP_HOST / SMTP_USER / SMTP_PASS        mail account that may send as $(env_get EMAIL_FROM_ADDRESS)"
    echo "  NEXT_PUBLIC_SITE_URL                     already set to $(env_get NEXT_PUBLIC_SITE_URL)"
    echo "Then run this script again:  nano .env && ./deploy/deploy.sh"
    exit 0
  fi

  local url pw port
  url=$(env_get NEXT_PUBLIC_SITE_URL)
  pw=$(env_get POSTGRES_PASSWORD)
  port=$(app_port)
  [[ $url =~ ^https?://[^/]+$ ]] || die "NEXT_PUBLIC_SITE_URL in .env must look like https://example.com (no trailing slash). Now: '$url'"
  [[ $url == https://* ]] || warn "NEXT_PUBLIC_SITE_URL is not https: admin login needs HTTPS (or INSECURE_COOKIES=1 for testing)."
  [ -n "$pw" ] || die "POSTGRES_PASSWORD is empty in .env."
  [[ $port =~ ^[0-9]+$ ]] || die "APP_PORT in .env must be a number. Now: '$port'"
  [ -n "$(env_get INSECURE_COOKIES)" ] && warn "INSECURE_COOKIES is set: leave it empty on a real HTTPS site."
  [ -z "$(env_get SMTP_HOST)" ] && warn "SMTP_HOST is empty: enquiries are saved in the admin, but no emails are sent."

  # The port must be free, or already ours.
  local ours
  ours=$("${COMPOSE[@]}" ps -q app 2>/dev/null || true)
  if [ -z "$ours" ] && command -v ss >/dev/null && [ -n "$(ss -ltnH "sport = :$port")" ]; then
    die "Port $port is already used by another program. Set a free APP_PORT in .env (see: ss -ltnp)."
  fi
  # Check the first admin login now, not after a long build.
  local admins
  admins=$(admin_count)
  if ! docker volume inspect zx-global_pgdata >/dev/null 2>&1 || [ "$admins" = "0" ]; then
    check_seed_settings
  fi
  ok "Settings look fine (site: $url, local port: $port)"
}

update_code() {
  if [ -d .git ] && git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
    step "Getting the latest code"
    git pull --ff-only
  fi
}

build_and_start() {
  step "Building and starting the containers (first build takes a few minutes)"
  "${COMPOSE[@]}" up -d --build --remove-orphans
  # Remove this project's old, now unused images only (never other apps').
  docker image prune -f --filter "label=com.docker.compose.project=zx-global" >/dev/null || true

  local port; port=$(app_port)
  printf 'Waiting for the site to answer on 127.0.0.1:%s ' "$port"
  if ! wait_healthy "$port"; then
    echo
    "${COMPOSE[@]}" logs --tail 60 app
    die "The app did not start. See the logs above."
  fi
  echo
  ok "Site is running on 127.0.0.1:$port"
}

seed_first_time() {
  local users
  users=$(admin_count)
  if [ "$users" = "0" ]; then
    step "First install: creating the admin user, site settings and categories"
    check_seed_settings
    "${COMPOSE[@]}" --profile tools build tools
    "${COMPOSE[@]}" --profile tools run --rm tools pnpm seed
    ok "Sign in at $(env_get NEXT_PUBLIC_SITE_URL)/admin as $(env_get SEED_ADMIN_EMAIL)"
    warn "You can now remove SEED_ADMIN_PASSWORD from .env (it is only used once)."
  elif [ -n "$users" ]; then
    ok "Database already set up ($users admin user(s))"
  else
    warn "Could not check the database for admin users; skipping first-time setup."
  fi
}

# True if certificate $1 is valid for domain $2 (exact name or matching wildcard).
cert_covers() {
  local names parent=${2#*.}
  names=$($SUDO openssl x509 -in "$1" -noout -ext subjectAltName 2>/dev/null || true)
  grep -qE "DNS:(\*\.${parent//./\\.}|${2//./\\.})(,|$)" <<<"$names"
}

# True if key $2 belongs to certificate $1.
key_matches() {
  [ "$($SUDO openssl x509 -in "$1" -noout -pubkey 2>/dev/null)" = "$($SUDO openssl pkey -in "$2" -pubout 2>/dev/null)" ]
}

# True if certificate $1 / key $2 exist, cover domain $3, belong together and are not expiring within a day.
cert_usable() {
  $SUDO test -f "$1" && $SUDO test -f "$2" && cert_covers "$1" "$3" && key_matches "$1" "$2" &&
    $SUDO openssl x509 -in "$1" -noout -checkend 86400 >/dev/null 2>&1
}

# HTTPS certificate for the preview subdomain, in this order:
#   1. SSL_CERT / SSL_KEY from .env (must be valid, or the script stops)
#   2. a Let's Encrypt certificate for exactly this domain (from an earlier run)
#   3. a certificate another nginx site already uses that covers it (e.g. a *.spidasystems.com wildcard)
#   4. a new Let's Encrypt certificate for this domain, requested with certbot
find_cert() {
  local domain=$1 parent=${1#*.} cert key
  command -v openssl >/dev/null || die "openssl is needed to check the certificate (apt install openssl)."
  cert=$(env_get SSL_CERT)
  key=$(env_get SSL_KEY)

  if [ -n "$cert" ] || [ -n "$key" ]; then
    $SUDO test -f "$cert" || die "SSL_CERT in .env: file not found: '$cert'."
    $SUDO test -f "$key" || die "SSL_KEY in .env: file not found: '$key'."
    cert_covers "$cert" "$domain" ||
      die "SSL_CERT ($cert) does not cover $domain (it is for: $($SUDO openssl x509 -in "$cert" -noout -ext subjectAltName 2>/dev/null | tail -n +2 | tr -d ' \n')). Empty SSL_CERT/SSL_KEY in .env to get a Let's Encrypt certificate instead."
    key_matches "$cert" "$key" || die "SSL_KEY ($key) is not the key for $cert."
    $SUDO openssl x509 -in "$cert" -noout -checkend 0 >/dev/null 2>&1 || warn "$cert has expired: renew it."
    CERT_FILE=$cert; KEY_FILE=$key
    return
  fi

  local le=/etc/letsencrypt/live/$domain
  if cert_usable "$le/fullchain.pem" "$le/privkey.pem" "$domain"; then
    CERT_FILE=$le/fullchain.pem; KEY_FILE=$le/privkey.pem
    return
  fi

  # Certificates other nginx sites use ("certificate key" pairs per file, skipping this site's own files).
  local c k pairs
  # shellcheck disable=SC2016
  pairs='FNR==1{c=""} /^[ \t]*ssl_certificate[ \t]/{c=$2; sub(/;$/,"",c)} /^[ \t]*ssl_certificate_key[ \t]/{k=$2; sub(/;$/,"",k); if(c!=""){print c, k; c=""}}'
  while read -r c k; do
    [ -n "$c" ] && [ -n "$k" ] || continue
    if cert_usable "$c" "$k" "$domain"; then
      CERT_FILE=$c; KEY_FILE=$k
      return
    fi
  done < <({
    $SUDO find -L /etc/nginx -type f \( -name '*.conf' -o -path '*/sites-*/*' \) 2>/dev/null | grep -v zxglobaltech |
      xargs -r $SUDO awk "$pairs" 2>/dev/null
    echo "/etc/letsencrypt/live/$parent/fullchain.pem /etc/letsencrypt/live/$parent/privkey.pem"
  } | awk '!seen[$0]++')

  # Nothing covers it: get a certificate for this exact domain. "certonly" leaves our nginx file alone
  # (this script writes it); the deploy hook reloads nginx whenever certbot renews the certificate.
  command -v certbot >/dev/null ||
    die "No certificate covers $domain and certbot is not installed (apt install certbot python3-certbot-nginx). Or set SSL_CERT/SSL_KEY in .env."
  step "Getting a Let's Encrypt certificate for $domain (its DNS must point to this server)"
  $SUDO certbot certonly --nginx -d "$domain" --keep-until-expiring --deploy-hook "systemctl reload nginx" ||
    die "certbot could not get a certificate for $domain. Check that its DNS A record points to this server and port 80 is open, then run again."
  cert_usable "$le/fullchain.pem" "$le/privkey.pem" "$domain" || die "certbot finished, but $le has no usable certificate."
  CERT_FILE=$le/fullchain.pem; KEY_FILE=$le/privkey.pem
}

setup_nginx() {
  local url domain port src name avail enabled
  url=$(env_get NEXT_PUBLIC_SITE_URL)
  domain=${url#*://}
  port=$(app_port)

  if ! command -v nginx >/dev/null; then
    warn "nginx is not installed on this server: skipping the web server setup."
    return
  fi

  if [ "$domain" = "$FINAL_DOMAIN" ]; then src=$FINAL_CONF; name=zxglobaltech; else src=$STAGING_CONF; name=zxglobaltech-staging; fi

  if [ -d /etc/nginx/sites-available ]; then
    avail=/etc/nginx/sites-available/$name.conf
    enabled=/etc/nginx/sites-enabled/$name.conf
  else
    avail=/etc/nginx/conf.d/$name.conf
    enabled=''
  fi

  step "nginx for $domain"

  if [ "$domain" != "$FINAL_DOMAIN" ]; then
    # Preview subdomain: HTTPS with an existing or new certificate (see find_cert). This file is fully ours, so it is
    # (re)written on every deploy to pick up port or certificate changes.
    find_cert "$domain"
    ok "Certificate: $CERT_FILE"
    local tmp backup=''
    tmp=$(mktemp)
    sed -e "s/127\.0\.0\.1:3090/127.0.0.1:$port/" \
      -e "s/zxglobaltech\.spidasystems\.com/$domain/g" \
      -e "s|^\([[:space:]]*ssl_certificate[[:space:]]\+\).*;|\1$CERT_FILE;|" \
      -e "s|^\([[:space:]]*ssl_certificate_key[[:space:]]\+\).*;|\1$KEY_FILE;|" "$src" > "$tmp"
    if $SUDO test -f "$avail"; then
      if $SUDO cmp -s "$tmp" "$avail"; then
        ok "$avail is up to date"
        rm -f "$tmp"; tmp=''
      else
        backup=$(mktemp)
        $SUDO cat "$avail" > "$backup"
      fi
    fi
    if [ -n "$tmp" ]; then
      $SUDO install -m 644 "$tmp" "$avail"
      rm -f "$tmp"
      ok "Installed $avail"
    fi
    [ -n "$enabled" ] && $SUDO ln -sf "$avail" "$enabled"

    # Never leave a config behind that nginx rejects: it would also block reloads for the other sites.
    if ! $SUDO nginx -t; then
      if [ -n "$backup" ]; then
        $SUDO install -m 644 "$backup" "$avail"
        warn "Restored the previous $avail."
      else
        $SUDO rm -f "$avail" ${enabled:+"$enabled"}
        warn "Removed the new $avail."
      fi
      rm -f "$backup"
      die "nginx rejected the configuration (see above). Nothing was reloaded; the other sites are unaffected."
    fi
    rm -f "$backup"
    $SUDO systemctl reload nginx
    ok "nginx reloaded: https://$domain"
    return
  fi

  # Final domain: Let's Encrypt certificate via certbot, which adds the HTTPS settings to this file.
  if [ -f "$avail" ]; then
    # Never overwrite: certbot has added the HTTPS settings to this file.
    ok "$avail already exists (left unchanged)"
    grep -q "127.0.0.1:$port" "$avail" || warn "It does not point to port $port. Update the 'server 127.0.0.1:...' line if APP_PORT changed."
  else
    sed -e "s/127\.0\.0\.1:3090/127.0.0.1:$port/" "$src" | $SUDO tee "$avail" >/dev/null
    [ -n "$enabled" ] && $SUDO ln -sf "$avail" "$enabled"
    ok "Installed $avail"
  fi

  $SUDO nginx -t
  $SUDO systemctl reload nginx
  ok "nginx reloaded"

  if $SUDO test -d "/etc/letsencrypt/live/$domain"; then
    ok "HTTPS certificate for $domain already exists"
  elif command -v certbot >/dev/null; then
    step "HTTPS certificate (DNS for $domain and www.$domain must already point to this server)"
    $SUDO certbot --nginx -d "$domain" -d "www.$domain" ||
      warn "certbot failed: check DNS, then run: sudo certbot --nginx -d $domain -d www.$domain"
  else
    warn "certbot is not installed: install it (apt install certbot python3-certbot-nginx) and run: sudo certbot --nginx -d $domain -d www.$domain"
  fi
}

# ---------------------------------------------------------------------------

cmd_deploy() {
  preflight
  update_code
  build_and_start
  seed_first_time
  setup_nginx
  step "Done"
  ok "Live at $(env_get NEXT_PUBLIC_SITE_URL)  (admin: $(env_get NEXT_PUBLIC_SITE_URL)/admin)"
}

cmd_backup() {
  local dir=${1:-$ROOT/backups} stamp
  stamp=$(date +%F-%H%M)
  mkdir -p "$dir"
  dir=$(cd "$dir" && pwd)
  step "Backing up to $dir"
  "${COMPOSE[@]}" exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "$dir/db-$stamp.sql.gz"
  ok "Database → $dir/db-$stamp.sql.gz"
  docker run --rm --user "$(id -u):$(id -g)" -v zx-global_uploads:/u:ro -v "$dir":/b alpine tar czf "/b/uploads-$stamp.tgz" -C /u .
  ok "Uploads  → $dir/uploads-$stamp.tgz"
  warn "Copy these off the server too."
}

cmd_status() {
  "${COMPOSE[@]}" ps
  local port; port=$(app_port)
  if curl -fsS -o /dev/null "http://127.0.0.1:$port/en"; then ok "Site answers on 127.0.0.1:$port"; else warn "Site does not answer on 127.0.0.1:$port"; fi
}

case "${1:-deploy}" in
  deploy) cmd_deploy ;;
  backup) shift; cmd_backup "${1:-}" ;;
  logs) "${COMPOSE[@]}" logs -f --tail 100 app ;;
  status) cmd_status ;;
  admin-password)
    [ $# -eq 3 ] || die "Usage: ./deploy/deploy.sh admin-password <email> <new-password>"
    "${COMPOSE[@]}" --profile tools run --rm tools pnpm admin:password "$2" "$3"
    ;;
  -h | --help | help) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//' ;;
  *) die "Unknown command '$1'. Try: ./deploy/deploy.sh help" ;;
esac
