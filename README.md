# Everglow

A cinematic, responsive Christmas surprise built with HTML, CSS, and vanilla JavaScript. No build step or external JavaScript library is required.

## Run locally

From the repository root, start any static web server. For example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly also works in modern browsers, but a local server is recommended for a production-like test.

To preview the midnight sequence immediately, open <http://localhost:8000/?preview=1>, or select **Preview the magic** on the countdown screen. Preview mode does not save the activated state. The countdown targets **December 25, 2026 at 00:00:00 Asia/Kolkata** (18:30 UTC on December 24), independent of the visitor's time zone.

## Personalize the gift

Edit the `letterMessage` text in `js/surprise.js`. The main greeting and supporting message are in `index.html`. The activation state is saved in local storage; use the browser's site-data controls to clear `everglow-christmas-activated-v1` when you want to test the first-visit countdown again.

The **Replay the surprise** button replays the cinematic reveal without changing the saved activation state. Ambient sound is generated locally with the Web Audio API and starts only after the visitor enables it.

## Publish with GitHub Pages

1. Push the repository to GitHub.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for the Pages deployment to finish; GitHub displays the published URL in the Pages settings.

All site paths are relative, so the static site also works when published from a repository subpath.

## Project layout

```text
index.html
css/
  style.css
  animations.css
js/
  main.js
  countdown.js
  surprise.js
  effects.js
assets/
  images/
  audio/
```

The canvas effects pause while the tab is hidden, respect reduced-motion preferences, and cap their pixel ratio and particle counts for modest devices.
