# AGENTS.md — AI Coding & Review Instructions

## 1. Project Overview & Scope
This repository (`https://github.com/Arnurka9/arnur-folio`) contains an original, trilingual (**Kazakh, Russian, English**) personal website for a KBTU Software Engineering student (TSIS #01).

- **Owner:** Seitbek Arnur / Сейтбек Арнур / Сейтбек Арнұр
- **University & Major:** Kazakh-British Technical University (KBTU), Information Systems, 3rd Year (5th Semester)
- **Previous High School:** O. Zhanibekov School No. 2, Abai village, Keles District, Turkestan Region
- **Target Hosting:** InfinityFree free static hosting (`htdocs/` directory) served over **HTTPS** (`https://arnur-folio.42web.io`).
- **Avatar Image:** `assets/images/avatar.jpg` (original AI-stylized retro low-poly 3D avatar generated from the author's own photograph).
- **Design Reference:** Clean, restrained, readable personal sites (inspired by `mihaileric.com`, `lexfridman.com`, `karpathy.ai`) with subtle, accessible animations (`prefers-reduced-motion` supported) and a restrained palette harmonizing with `assets/images/avatar.jpg`.

### In Scope
1. Single-repo static web application using **semantic HTML5**, **modular CSS3**, and **vanilla JavaScript (ES6+)** with content separated into `data/en.json`, `data/ru.json`, and `data/kk.json`.
2. Complete trilingual support (**EN / RU / KK**) covering all headings, content, navigation labels, buttons, form validation messages, `<title>`, `<meta name="description">`, localized `alt` text, and dynamic `<html lang="...">`.
3. Required content sections:
   - Home / Introduction + persistent language selector + `assets/images/avatar.jpg`
   - Education (KBTU Information Systems 3rd year, O. Zhanibekov School No. 2 in Abai village, Keles District, Turkestan Region)
   - Completed KBTU subjects / learning portfolio (truthful completed courses only, NO grades)
   - Hobbies, self-learning, and extracurricular activities (truthful — no fabricated awards)
   - Projects (`KinoTap`, `smart_campus_room_availability`, `arnur-folio`) & technical skills (`React`, `JSX`, `Tailwind CSS`, `SQL`, `Python`, `C++`, `Java`, `NASM`, software architecture, vibe-coding)
   - Future study & career plans (internship after 5th semester, learning GameDev and Machine Learning)
   - Safe contact section (GitHub profile `https://github.com/Arnurka9` + client-side validated static contact form that formats/copies a message cleanly without exposing private personal data) + short Privacy Statement
4. Full responsiveness (mobile `360px+`, tablet `768px`, desktop `1280px+`) and keyboard/screen-reader accessibility (skip link, ARIA labels, alt text, WCAG AA contrast).

### Out of Scope (Do NOT Implement)
- **No authentication / login page** (cosmetic login is forbidden by assignment rules; no private photos or restricted areas are published).
- **No database, backend server, or Node.js build pipeline required for hosting** (InfinityFree serves static files directly from `htdocs/`).
- **No paid APIs, external trackers, analytics scripts, or hardcoded secrets/passwords.**
- **No sensitive personal data:** NEVER publish student ID numbers, IIN, home street address, phone number, GPA/grades, or document scans anywhere in the repository or website.

---

## 2. Repository Structure
```text
/
├── index.html                   # Main semantic HTML5 entry point
├── 404.html                     # Custom trilingual 404 fallback page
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
│       └── avatar.jpg           # Author's stylized low-poly 3D avatar
├── docs/
│   └── diagrams/
│       ├── sequence.mmd         # Editable Mermaid Sequence diagram
│       └── component.mmd        # Editable Mermaid Class/Component diagram
├── AGENTS.md                    # Context-engineering instructions for AI agents
├── README.md                    # Setup, usage, deployment & architecture guide
└── LICENSE_THIRD_PARTY.md       # Attribution & licenses for reused components
```

---

## 3. Commands (Local Verification)
Because translation JSON files are loaded via `fetch()`, always preview through a local HTTP server rather than `file://`:

```bash
# Option A: Python 3 (built-in)
python -m http.server 8000

# Option B: Node.js (if installed)
npx serve .
```
Then open `http://localhost:8000` and test desktop and mobile viewports in DevTools.

---

## 4. Coding Conventions & Quality Rules
1. **Truthfulness:** NEVER invent projects, competition awards, GPA/grades, job titles, or testimonials. Use ONLY facts provided in this file and user prompts.
2. **UTF-8 & Kazakh Glyphs:** All files MUST be saved in UTF-8 without BOM. Preserve Kazakh characters (`Ә, Ғ, Қ, Ң, Ө, Ұ, Ү, Һ, І` and lowercase). Normalize UI codes (`KZ`/`RU`/`EN`) strictly to BCP-47 tags (`kk`/`ru`/`en`). Never leave untranslated keys across bundles.
3. **Separation of Concerns:** Keep text copy in `data/*.json`, styles in `css/`, and behavior in `js/`. Avoid inline `style=""` and inline event handlers (`onclick=""`).
4. **Security:** Never use `innerHTML` with untrusted user input or dynamic translations; use `textContent`. Add `rel="noopener noreferrer"` to all `target="_blank"` links.
5. **Accessibility:** Every `<img>` requires meaningful localized `alt` text; interactive elements must be native `<button>`/`<a>` with visible `:focus-visible` states; maintain heading hierarchy (`h1` -> `h2` -> `h3`).
6. **Clean Dependencies:** Do not add unused CSS/JS libraries, dead code, or `lorem ipsum`.

---

## 5. Acceptance Criteria Checklist
- `AC-01`: All required KBTU personal content sections render cleanly with zero placeholder or fabricated data.
- `AC-02`: Switching between `kk` (`ҚАЗ`), `ru` (`РУС`), and `en` (`ENG`) updates 100% of visible text, labels, buttons, active form errors, localized `alt` text, `<title>`, `<meta name="description">`, and `<html lang>` without losing the visitor's scroll position.
- `AC-03`: Selected language persists across reloads via `localStorage` (wrapped safely in `try/catch`) with race-safe `fetch()` loading and graceful fallback to `en` if storage or JSON fetch fails.
- `AC-04`: Layout adapts cleanly at `360px`/`375px` (mobile), `768px` (tablet), and `1280px`/`1440px` (desktop) with zero horizontal overflow (`scrollWidth <= innerWidth`), including long identifiers like `smart_campus_room_availability`.
- `AC-05`: Keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Escape`) works across navigation, mobile menu, language switcher, and form controls with visible `:focus-visible` outlines.
- `AC-06`: Contact form validates empty fields, invalid email format, and minimum message length with localized error messages in all 3 languages and a safe confirmation/copy handoff.
- `AC-07`: No private identifiers (student ID numbers, IIN, phone, home address, grades, documents) or secrets appear anywhere in the public repository or DOM.
- `AC-08`: Deployed InfinityFree site (`https://arnur-folio.42web.io`) loads over `HTTPS` with zero broken links, zero missing assets, and proper rendering of Kazakh and Cyrillic characters.
- `AC-09`: Custom `404.html` degrades gracefully (even for nested missing URLs) and provides a clear link back to the home page.
