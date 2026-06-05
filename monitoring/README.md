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

### CI and deploy workflow

Each push to **`master`** runs **Deploy** (`.github/workflows/deploy.yml`): **`kamal accessory boot all`**, then **`kamal deploy`**. Kamal skips accessories that already have a container. **New** accessories in `config/deploy.yml` start on the next deploy. **CI** runs on pull requests only.

`kamal deploy` does **not** update running accessories. After changing files under `monitoring/` or an accessory image, reboot explicitly:

```bash
kamal accessory reboot prometheus -d production
kamal accessory reboot grafana -d production
# or: kamal accessory reboot all -d production
```

### Manual (local or one-off)

```bash
kamal accessory boot all -d production
```

Add **`GF_SECURITY_ADMIN_PASSWORD`** to `apps/web-tanstack/.env.production.enc` (via `sops edit`) before Grafana can boot in production.

## Retention

Prometheus keeps metrics for **7 days** (`storage.tsdb.retention.time` in `prometheus/prometheus.yml`). Older data is dropped automatically. Reload or restart Prometheus after changing retention.

## Layout

- `prometheus/prometheus.yml` — scrape Prometheus + node_exporter
- `grafana/provisioning/` — datasource + dashboard provider
- `grafana/dashboards/host-overview.json` — CPU % and 1m load

Compose uses network aliases (`web-tanstack-prometheus`, `web-tanstack-node_exporter`) so hostnames match Kamal’s `{service}-{accessory}` naming.

Kamal `node_exporter` omits `--collector.filesystem.mount-points-exclude` (regex parentheses break `bash -c` over SSH). Dev compose may still set that flag.

Grafana `files` in `config/deploy.yml` list each path explicitly (Kamal cannot upload directories in accessory `files`; see [kamal#1854](https://github.com/basecamp/kamal/issues/1854)). Add a line per new dashboard JSON.

Prometheus and Grafana bind-mount host data dirs that Kamal creates as the SSH user (`ubuntu`, UID **1000**). The official images default to other UIDs (`65534`, `472`), which caused permission errors. Setting Kamal `directories` `owner` to those UIDs does not work on non-root SSH: Kamal runs plain `chown`, not `sudo chown` ([kamal#897](https://github.com/basecamp/kamal/issues/897)). Instead, both accessories use `options.user: '1000:1000'` so the container process matches the host dir owner. This assumes the deploy SSH user is UID 1000 on every VPS. After changing user or data paths, run `kamal accessory reboot prometheus grafana -d production`.
