# ToolBox Pro

A responsive, browser-based utility workspace built with HTML, CSS and vanilla JavaScript. Designed for GitHub Pages.

## Included tools
- Scientific calculator
- Unit converter (length, mass, temperature, digital storage)
- JSON formatter and minifier
- Text toolkit (word/character/sentence counts and case conversion)
- Cryptographically generated passwords
- QR code generator
- Color studio and palette generator
- Image compressor (Canvas API)
- Countdown timer and stopwatch
- Local quick notes

## Run locally
Open `index.html` in a modern browser. For a local server, run from this folder:
```bash
python -m http.server 8000
```
Then visit http://localhost:8000.

## Publish with GitHub Pages
1. Create a public repository named `toolbox-pro` (or another name).
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select **main** and **/(root)**, then Save.
6. Wait for GitHub to publish the site. The URL will be `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Notes
- Favorites, notes, and density preference use browser LocalStorage and remain on the same browser/device.
- QR generation loads QRCode.js from a CDN and therefore needs an internet connection.
- Google Fonts are optional visual enhancements; the page has fallback fonts.
- Password generation uses the browser Web Crypto API.
- This is a static front-end project. It does not upload images or notes to a server.
