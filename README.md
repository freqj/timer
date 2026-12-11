# Pomodoro — StandBy

An iOS StandBy–inspired Pomodoro timer, built as a plain static web app (HTML/CSS/JS, no build step) and tuned for iPhone 16 landscape.

- Huge glanceable countdown with an adaptive font size (scales with `vmin`, so it fits any screen resolution/orientation)
- Tap anywhere to reveal the control dock (mode switch, play/pause, reset, skip, settings); it auto-hides after a few seconds, mirroring iOS StandBy's wake-to-interact behavior
- Night mode: StandBy's red-only low-light tint
- Adjustable Focus / Short Break / Long Break durations, session dots, optional completion sound

## Run locally

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` (use landscape on a phone, or add to Home Screen for fullscreen).

## Deploy (your own VPS)

Pushing to `main` triggers `.github/workflows/deploy.yml`, which rsyncs the static files to your VPS over SSH.

### One-time VPS setup

1. Create a deploy directory, e.g. `/var/www/pomodoro`, owned by the SSH user you'll deploy as.
2. Install nginx and use `deploy/nginx.conf` as a starting point:
   ```bash
   scp deploy/nginx.conf user@your-vps:/etc/nginx/sites-available/pomodoro
   ssh user@your-vps
   sed -i 's/your-domain.example.com/yourdomain.com/' /etc/nginx/sites-available/pomodoro
   ln -s /etc/nginx/sites-available/pomodoro /etc/nginx/sites-enabled/
   nginx -t && systemctl reload nginx
   ```
3. (Optional) Add HTTPS with `certbot --nginx -d yourdomain.com`.
4. Generate a dedicated deploy key (no passphrase) and authorize it on the VPS:
   ```bash
   ssh-keygen -t ed25519 -f deploy_key -N ""
   ssh-copy-id -i deploy_key.pub user@your-vps
   ```

### One-time GitHub repo setup

Add these as **Settings → Secrets and variables → Actions → Repository secrets**:

| Secret | Value |
|---|---|
| `VPS_HOST` | VPS IP or hostname |
| `VPS_USER` | SSH user to deploy as |
| `VPS_SSH_KEY` | Contents of the private `deploy_key` generated above |
| `VPS_PATH` | Target directory, e.g. `/var/www/pomodoro` |
| `VPS_PORT` | SSH port (optional, defaults to 22) |

Push to `main` (or run the workflow manually from the Actions tab) and it will sync the site to the VPS path, where nginx serves it.
