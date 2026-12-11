# Vivek Vikram Singh — Files

A freelance portfolio built as a filing cabinet: coloured folder drawers on a dark desk,
files that open into paper case studies, a services sheet and a project intake form.

Static site. No build step, no server code, no dependencies to install.

---

## Before you publish

Open `files.js` and edit the block at the top marked **EDIT ME**:

| Setting      | What it is                                   | Now                      |
|--------------|----------------------------------------------|--------------------------|
| `available`  | Availability line in the header and home     | Booking from Feb 2027 ⚠️ |
| `location`   | Where you work from                          | Remote · IST (UTC+5:30)  |
| `email`      | Where the intake form sends                  | projects.vivekvikramsingh@gmail.com |
| `dayRate`    | Day rate on the Services page                | $450 / day ⚠️            |
| `services`   | Six services with duration and starting rate | placeholder rates ⚠️     |

⚠️ = placeholder values. Replace them with your real numbers.

---

## Deploy (pick one)

All three are free and take a few minutes.

### Netlify Drop (easiest, no account setup beyond sign-in)
1. Go to <https://app.netlify.com/drop>.
2. Drag this whole folder onto the page.
3. You get a live link immediately. Rename the site in Site settings.

### GitHub Pages
1. Create a **public** repo (any name, for example `portfolio-freelance`).
2. Upload the contents of this folder to the repo root (or `git push` it).
3. Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Live at `https://<username>.github.io/<repo>/` in a minute or two.

### Vercel / Cloudflare Pages
Import the folder or repo as a static site. Framework: *None*. Build command: *none*.
Output directory: `/` (the folder root).

---

## Preview on your computer

From this folder, run:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. (Opening `index.html` directly from Finder mostly
works, but the AI XPLR case study needs a local server to load.)

---

## How it is built

| File          | Role |
|---------------|------|
| `index.html`  | All case-study content and the original renderer |
| `files.js`    | The filing-cabinet layer: drawers, file transitions, paper sheets, services, intake form |
| `files.css`   | The design system: two typefaces, one three-column grid, folder and paper styling |
| image folders | `img/`, `mock/`, `zb/`, `sq/`, `ce/`, `mdm/`, `art/`, `about/`, `apps/`, `ds/`, `x/`, `x26/`, `logos/` |

**Design rules** (documented at the top of `files.css`):
- Two typefaces only: EB Garamond for display and statements, IBM Plex Mono for everything else.
- One container split into thirds; all text starts on a third.
- Folders bleed past the container by one tab shoulder, so tab labels align with page text.
- Case-study images are square-cornered prints set at a slight alternating tilt.

Pages use `#` addresses (`/#squirrel`, `/#services`), so the site works on any static host
without redirect rules.

---

## Known gaps

- **Remindful** and **AI XPLR** case-study images are not included (their `rm/` and `xp/`
  folders were missing from the source). Those pages load, with blank picture slots.
  Drop the folders in at the root and they will appear.
- The intake form opens the visitor's email app with the brief filled in; there is no
  form backend.
