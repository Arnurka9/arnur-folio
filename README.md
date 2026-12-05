# Arnur Folio — Personal Website (Software Engineering TSIS #01)

A responsive, accessible, trilingual (**Kazakh / Russian / English**) personal portfolio website built through a documented vibe-coding software engineering workflow for **Software Engineering — TSIS #01** at **Kazakh-British Technical University (KBTU)**.

- **Author:** Seitbek Arnur (Сейтбек Арнур / Сейтбек Арнұр)
- **University / Major:** KBTU — Information Systems (3rd Year, 5th Semester)
- **Live Website (HTTPS):** https://arnur-folio.42web.io
- **Repository:** https://github.com/Arnurka9/arnur-folio
- **Release Tag:** `v1.0.0`
- **AI Platform / Model Used:** Antigravity IDE (Gemini Hydrogen Extra-High)

---

## Features
- **Trilingual Experience (KK / RU / EN):** Instant language switching on every section with `<html lang>`, `<title>`, `<meta name="description">`, localized `alt` text, and localized form validation messages.
- **Responsive & Accessible Design:** Mobile-first layout (`360px` to desktop), semantic HTML5 landmarks, keyboard navigation, ARIA attributes, and `prefers-reduced-motion` support.
- **Clean Architecture:** Zero-build static architecture (HTML5 + CSS3 + vanilla ES6 JS + UTF-8 JSON language bundles) tailored for reliable deployment on InfinityFree (`htdocs/`).
- **Privacy by Design:** Only curated public academic and project information is published; no private identifiers, phone numbers, home addresses, grades, trackers, or cosmetic authentication forms.

---

## Project Structure
```text
/
├── index.html                   # Main trilingual personal website
├── 404.html                     # Custom trilingual fallback error page
├── css/
│   ├── reset.css                # Minimal base reset
│   └── styles.css               # Design tokens, responsive layout, animations
├── js/
│   ├── app.js                   # App bootstrap, navigation, subtle scroll reveal
│   ├── i18n.js                  # Language loader, switcher, DOM updater, localStorage
│   └── form.js                  # Contact form client-side validation & feedback
├── data/
│   ├── en.json                  # English content & UI strings
│   ├── ru.json                  # Russian content & UI strings
│   └── kk.json                  # Kazakh content & UI strings (UTF-8)
├── assets/
│   └── images/
│       └── avatar.jpg           # Stylized retro low-poly 3D avatar
├── docs/
│   └── diagrams/
│       ├── sequence.mmd         # Editable Mermaid Sequence diagram
│       └── component.mmd        # Editable Mermaid Class/Component diagram
├── AGENTS.md                    # Context-engineering instructions for AI agents
├── README.md                    # Project overview, local preview & deployment guide
└── LICENSE_THIRD_PARTY.md       # Licenses & attributions for reused components
```

---

## Running Locally
Because the site loads language bundles (`data/*.json`) via the Fetch API, serve the directory with any lightweight local HTTP server:

```bash
# Python 3
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

---

## Deployment (InfinityFree)
1. Verify all files locally and run automated + manual checks across desktop and mobile viewports.
2. Log in to InfinityFree -> **Manage** -> **File Manager** -> open `htdocs/`.
3. Upload `index.html`, `404.html`, `css/`, `js/`, `data/`, and `assets/` directly into `htdocs/` (do **not** upload `.git/`, `docs/`, or repository documentation files to public hosting).
4. Verify `https://arnur-folio.42web.io` over **HTTPS**, checking Kazakh/Cyrillic characters, mobile responsiveness, links, and form validation.

---

## Architecture & Repository Artifacts
- **AI Instructions & Conventions:** [AGENTS.md](AGENTS.md)
- **Editable UML Diagrams (Mermaid):** [docs/diagrams/sequence.mmd](docs/diagrams/sequence.mmd), [docs/diagrams/component.mmd](docs/diagrams/component.mmd)
- **Third-Party Licenses:** [LICENSE_THIRD_PARTY.md](LICENSE_THIRD_PARTY.md)

---

## License
- Original website source code: MIT License — © 2026 Seitbek Arnur (personal content and avatar rights reserved by author).
- Third-party fonts, icons, or utilities: documented in [LICENSE_THIRD_PARTY.md](LICENSE_THIRD_PARTY.md).
