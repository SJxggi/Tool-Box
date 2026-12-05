<div align="center">

<img src="assets/toolbox-pro-banner.png" alt="ToolBox Pro — everyday tools in one clean workspace" width="100%">

# ToolBox Pro

### Everyday tools. One clean workspace.

A lightweight, responsive collection of useful browser utilities. Calculate, convert, format, create, and stay organised from one simple dashboard.

<p>
  <a href="https://github.com/YOUR-USERNAME/toolbox-pro"><img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub repository"></a>
  <img src="https://img.shields.io/badge/Version-1.0.0-2563EB?style=for-the-badge" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/License-MIT-16A34A?style=for-the-badge" alt="License MIT">
  <img src="https://img.shields.io/badge/No%20Backend-Client--Side-64748B?style=for-the-badge" alt="Client side">
</p>

[Explore the tools](#-the-toolkit) · [Run locally](#-run-locally) · [Deploy on GitHub Pages](#-deploy-on-github-pages)

</div>

---

## ✨ Why ToolBox Pro?

ToolBox Pro brings everyday digital utilities together in one tidy workspace. It is built to load as a static website, works across desktop and mobile layouts, and does not require an account or a backend server.

- **One workspace:** ten practical tools in one place.
- **Clean interface:** minimal styling, clear navigation, and responsive layouts.
- **Quick discovery:** search the tool library and organise favourites.
- **Local-first:** notes, favourites, and preferences are stored in your browser.
- **Easy to host:** publish it for free with GitHub Pages.

## 🧰 The toolkit

| Tool | What it does |
|---|---|
| 🧮 **Scientific Calculator** | Solve everyday calculations with brackets and decimal support. |
| 📐 **Unit Converter** | Convert length, mass, temperature, and digital storage units. |
| `{ }` **JSON Formatter** | Format and minify JSON data. |
| 📝 **Text Toolkit** | Count words, characters, and sentences; change text case and clean spaces. |
| 🔐 **Password Generator** | Generate random passwords using the browser's Web Crypto API. |
| ▦ **QR Generator** | Create QR codes from text or links. |
| 🎨 **Color Studio** | Explore HEX, RGB, and HSL values and generate palettes. |
| 🖼️ **Image Compressor** | Compress images in your browser with the Canvas API. |
| ⏱️ **Timer & Stopwatch** | Use a countdown timer or stopwatch. |
| 📌 **Quick Notes** | Keep simple notes saved in the current browser. |

## 🔒 Privacy by design

ToolBox Pro is a static, client-side project.

- Notes, favourites, recent tools, and density preferences use **LocalStorage** on the current browser.
- Image compression happens in the browser. The app does not upload your image to a server.
- Password generation uses the browser's **Web Crypto API**.
- There is no login system, application database, or custom backend.

**A note about local data:** browser data does not automatically sync between devices. Clearing the browser's site data may remove saved notes and preferences.

## 🚀 Run locally

You only need a modern web browser. No package installation or build step is required.

### Option 1: Open the file

1. Download or clone this repository.
2. Open `index.html` in your browser.

### Option 2: Use Python's local server

Open a terminal in the project folder and run:

```bash
python -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

## 🌐 Deploy on GitHub Pages

1. Create a GitHub repository named `toolbox-pro`.
2. Upload the project files and the `assets` folder to the **repository root**.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and the `/(root)` folder.
6. Press **Save** and wait for the deployment to finish.

Your website will be available at:

```text
https://YOUR-USERNAME.github.io/toolbox-pro/
```

> Replace `YOUR-USERNAME` with your GitHub username. If you use a different repository name, update the URL accordingly.

## 📁 Project structure

```text
toolbox-pro/
├── assets/
│   └── toolbox-pro-banner.png
├── index.html
├── styles.css
├── app.js
└── README.md
```

| File | Purpose |
|---|---|
| `index.html` | App layout and page structure |
| `styles.css` | Responsive interface and visual styling |
| `app.js` | Tool logic, navigation, search, and local preferences |
| `assets/` | README artwork and project visuals |

## 🛠️ Built with

<p>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=222" alt="JavaScript">
  <img src="https://img.shields.io/badge/GitHub%20Pages-222?style=flat-square&logo=githubpages&logoColor=white" alt="GitHub Pages">
</p>

- HTML5
- CSS3
- Vanilla JavaScript
- Browser APIs: LocalStorage, Web Crypto, and Canvas
- QRCode.js via CDN

## ⚙️ Requirements and notes

- Use a modern browser with JavaScript enabled.
- QR code generation loads QRCode.js from a CDN, so that feature requires an internet connection.
- Google Fonts are loaded externally for typography. System fallback fonts are provided.
- The rest of the app is designed to run as a static front-end website.

## 🧭 Roadmap

Ideas for future improvements:

- [ ] Add more conversion categories.
- [ ] Add downloadable and shareable outputs where useful.
- [ ] Add keyboard shortcuts and accessibility refinements.
- [ ] Add optional export and import for local notes and preferences.
- [ ] Add automated browser tests.

## 🤝 Contributing

Suggestions and improvements are welcome.

1. Fork the repository.
2. Create a branch for your change.
3. Make and test your update.
4. Open a pull request with a clear explanation.

For bugs, include the browser/device, steps to reproduce, and what you expected to happen.

## 📄 License

This project is distributed under the MIT License. Add a `LICENSE` file to the repository if you intend to publish it under that license.

---

<div align="center">

**ToolBox Pro** · Open · Use · Be Productive.

Made with HTML, CSS, and JavaScript.

</div>
