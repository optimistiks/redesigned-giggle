# Monitoring (Prometheus + Grafana)

Shared config for **local dev** (`apps/web-tanstack/compose.dev.yaml`) and **production** (Kamal accessories in `config/deploy.yml`).

## Local

From `apps/web-tanstack`:

```bash
pnpm env:decrypt   # GF_SECURITY_ADMIN_PASSWORD and POSTGRES_* in .env.local
docker compose --env-file .env --env-file .env.local -f compose.dev.yaml up -d
```

| Service    | URL                   | Notes                                                 |
| ---------- | --------------------- | ----------------------------------------------------- |
| Prometheus | http://127.0.0.1:9090 | Targets: **Status → Targets**                         |
| Grafana    | http://127.0.0.1:3001 | Login `admin` / `GF_SECURITY_ADMIN_PASSWORD` from env |
| Dashboard  | Folder **Monitoring** | **Host overview (PoC)**                               |

Grafana password: **`GF_SECURITY_ADMIN_PASSWORD`** in `.env.enc` (decrypted to `.env.local`). Compose fails if it is missing or empty.

## Production (Kamal)

Accessories bind to loopback on the VPS (same pattern as Postgres). Use SSH port forwarding, for example:

```bash
ssh -L 9090:127.0.0.1:9090 -L 3001:127.0.0.1:3001 ubuntu@<vps-ip>
```

Boot or reboot after config changes (accessories are not updated on `kamal deploy`):

```bash
kamal accessory boot node_exporter prometheus grafana -d production
# or: kamal accessory reboot prometheus -d production
```

Add **`GF_SECURITY_ADMIN_PASSWORD`** to `apps/web-tanstack/.env.production.enc` (via `sops edit`) before booting Grafana in production.

## Retention

Prometheus keeps metrics for **7 days** (`storage.tsdb.retention.time` in `prometheus/prometheus.yml`). Older data is dropped automatically. Reload or restart Prometheus after changing retention.

## Layout

- `prometheus/prometheus.yml` — scrape Prometheus + node_exporter
- `grafana/provisioning/` — datasource + dashboard provider
- `grafana/dashboards/host-overview.json` — CPU % and 1m load

Compose uses network aliases (`web-tanstack-prometheus`, `web-tanstack-node_exporter`) so hostnames match Kamal’s `{service}-{accessory}` naming.
