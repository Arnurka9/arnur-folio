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
- **Privacy by Design:** Only curated public academic and project information is published; no Student ID, IIN, phone number, home address, grades, trackers, or cosmetic authentication forms.

---

## Project Structure
```text
├── index.html                     # Main trilingual personal website
├── 404.html                       # Custom trilingual fallback error page
├── css/                           # Modular styles & responsive design tokens
├── js/                            # i18n engine, navigation, form validation
├── data/                          # Separated content bundles (en.json, ru.json, kk.json)
├── assets/images/avatar.jpg       # Stylized retro low-poly 3D avatar
├── docs/
│   ├── 01_Report_Template.md      # Full TSIS #01 engineering report source
│   ├── 03_AI_Evidence_Template.md # Documented AI workflow & agentic code review
│   ├── IDE_PROMPTS.md             # Structured prompts used during development
│   └── diagrams/                  # Editable Mermaid UML diagrams (.mmd)
├── AGENTS.md                      # Context-engineering instructions for AI agents
├── LICENSE_THIRD_PARTY.md         # Licenses & attributions for reused components
└── 04_Demo.txt                    # Launch link, final commit hash, limitations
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
1. Verify all files locally and run automated + manual test checks (see `docs/01_Report_Template.md`, Section 6).
2. Log in to InfinityFree -> **Manage** -> **File Manager** -> open `htdocs/`.
3. Upload `index.html`, `404.html`, `css/`, `js/`, `data/`, and `assets/` directly into `htdocs/` (do **not** upload `.git/`, `docs/`, or private drafts to public hosting).
4. Verify `https://arnur-folio.42web.io` over **HTTPS**, checking Kazakh/Cyrillic characters, mobile responsiveness, links, and form validation.

---

## Engineering Artifacts & Traceability
- **Requirements, Design, Tests & Reflection:** `docs/01_Report_Template.md` (exported as `01_Report.pdf`)
- **Editable UML Diagrams (Mermaid):** `docs/diagrams/sequence.mmd`, `docs/diagrams/component.mmd`
- **AI Workflow & Agentic Review Evidence:** `docs/03_AI_Evidence_Template.md` (exported as `03_AI_Evidence.pdf`)
- **Third-Party Licenses:** [LICENSE_THIRD_PARTY.md](LICENSE_THIRD_PARTY.md)

---

## License
- Original website code and personal content: © 2026 Seitbek Arnur (MIT License for source code; personal content and avatar rights reserved by author).
- Third-party fonts, icons, or CSS utilities: documented in [LICENSE_THIRD_PARTY.md](LICENSE_THIRD_PARTY.md).
