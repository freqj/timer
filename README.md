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

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`, which publishes this repo to GitHub Pages automatically.

One-time setup after creating the GitHub repo:

1. Push this repo to GitHub.
2. In the repo settings, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or re-run the workflow) — the site will be published at `https://<username>.github.io/<repo>/`.
