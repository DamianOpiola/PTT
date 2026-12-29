# Deployment

Production runs from `docker-compose.prod.yml`: PostgreSQL, the Django backend (accounts and history)
and nginx with the built frontend. Only nginx is published, on `127.0.0.1:${PTT_PORT}`; a reverse proxy
on the host (Caddy) adds HTTPS and the public domain.

```
Browser → Caddy (HTTPS, host) → nginx (frontend container) → /api/ → gunicorn (backend) → PostgreSQL
```

The tools themselves run in the visitor's browser, so the backend only matters for login and history.

## First deployment

1. **DNS** — add an `A` record for the host (e.g. `ptt.opiola.dev`) pointing to the server.
   With Cloudflare keep it "DNS only" (grey cloud) so Caddy can obtain the certificate itself.
   If you turn the Cloudflare proxy on later, set `NUM_PROXIES` to `3` in `docker-compose.prod.yml`.
2. **Code** — on the server:
   ```bash
   git clone git@github.com:DamianOpiola/PTT.git ptt && cd ptt
   ```
3. **Settings and secrets**:
   ```bash
   cp deploy/env.prod.example .env.prod
   sed -i "s|^SECRET_KEY=.*|SECRET_KEY=$(openssl rand -hex 32)|; s|^DB_PASSWORD=.*|DB_PASSWORD=$(openssl rand -hex 24)|" .env.prod
   chmod 600 .env.prod
   ```
   Check `SITE_HOST` and `PTT_PORT` in `.env.prod` (the port must be free on the server).
4. **Start**:
   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
   docker compose -f docker-compose.prod.yml --env-file .env.prod ps
   curl -sI http://127.0.0.1:8090 | head -1        # expect: HTTP/1.1 200 OK
   ```
5. **Reverse proxy** — add the block from `deploy/Caddyfile.example` to the server's Caddyfile and reload
   Caddy (`sudo systemctl reload caddy`, or `docker exec <caddy> caddy reload --config /etc/caddy/Caddyfile`
   if Caddy runs in Docker — then `127.0.0.1` must be reachable from that container, e.g. host networking).
6. **Check**: `https://<host>/`, `https://<host>/llms.txt`, `https://<host>/sitemap.xml`, then register,
   save a result and open History.

## Updating

```bash
git pull
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

Migrations run automatically when the backend container starts. The database lives in the
`ptt_postgres_data` volume and survives rebuilds; `down -v` would delete it.

## Password reset e-mails

"Nie pamiętasz hasła?" sends a link by e-mail, so the backend needs a mail server (SMTP). Fill in the
`EMAIL_*` lines in `.env.prod` (any provider works: your domain's mailbox, Brevo, Mailgun, Amazon SES…)
and run the update command below. Until then the message, with its link, is only written to the backend
log and nobody receives it. To check the settings:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod exec backend \
  python manage.py sendtestemail you@example.com
```

## Security settings worth knowing

- Logging in is limited to 10 attempts a minute per visitor, registration to 5 an hour, saving to history
  to 30 a minute per account. One saved text can have 1,000,000 characters and an account 200 entries.
  All of these can be changed with environment variables (see `backend/config/settings.py`).
- nginx sends a Content-Security-Policy that allows only the site's own scripts. Before adding Google
  ads, add their hosts to the policy in `frontend/nginx.conf`, or the ads will be blocked.
- Logged-out and rotated refresh tokens are kept in the database until they expire. To clear old ones:
  `docker compose -f docker-compose.prod.yml --env-file .env.prod exec backend python manage.py flushexpiredtokens`

## Useful commands

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod logs -f backend
docker compose -f docker-compose.prod.yml --env-file .env.prod exec backend python manage.py createsuperuser
docker compose -f docker-compose.prod.yml --env-file .env.prod exec db pg_dump -U ptt_user ptt_db > backup.sql
```

## What production changes compared to development

- `DEBUG` is off and the backend refuses to start without its own `SECRET_KEY`.
- `ALLOWED_HOSTS`, CORS and CSRF origins are limited to `SITE_HOST`.
- The backend and the database are not published on any port.
- The frontend build knows the public address (`SITE_URL`), so `llms.txt` has absolute links and
  `sitemap.xml` is generated.

Local development still uses `docker-compose.yml` (`make build && make up`).
