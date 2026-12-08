# AL MOUS3IF — المُسعِف

Arabic-first, responsive, static website for the AL MOUS3IF scout first-aid initiative.

## Stack
- HTML, CSS and vanilla JavaScript (no build step)
- JSON content files
- [Pages CMS](https://app.pagescms.org/) (`.pages.yml`) for content editing — free plan
- GitHub as source/content storage, GitHub Actions for the first-aid library and backups
- Cloudflare for static hosting and automatic deployment on every push

No database, custom server, visitor accounts or public registration are required.

## Project structure

```text
al-mous3if/
├── index.html, library.html, project.html, courses.html, contact.html
├── robots.txt, sitemap.xml
├── .pages.yml                      # Pages CMS configuration
├── assets/
│   ├── css/       # style.css (design tokens + shared), responsive.css, pages.css, library.css
│   ├── js/        # content-loader.js, main.js, library.js
│   ├── images/    # logo and design reference
│   └── fonts/     # optional licensed Thmanyah font file
├── data/
│   ├── homepage.json, site-content.json, members.json, courses.json, settings.json
│   ├── case-index.json             # GENERATED list of case files (never edit by hand)
│   └── cases/     # one JSON file per first-aid case: case-001.json … case-012.json
├── public/uploads/                 # photos uploaded from Pages CMS
└── .github/
    ├── scripts/   # create_case.py, delete_case.py, sync_case_index.py
    └── workflows/ # create-case.yml, delete-case.yml, sync-case-index.yml, backup.yml
```

## Pages
- `index.html` — الرئيسية
- `library.html` — مكتبة الإسعافات الأولية (search, sort, 6 cases per page)
- `project.html` — مشروع المُسعِف وأعضاء الفريق
- `courses.html` — الدورات التكوينية
- `contact.html` — وسائل التواصل

## Run locally
Because the pages fetch JSON files, run a local static server from the project root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Content management (Pages CMS)

### Setup
1. Push this folder to a GitHub repository (it can stay private; Cloudflare can deploy from a private repo).
2. Open Pages CMS and sign in with the GitHub account that owns the repository, then authorize the Pages CMS GitHub App for it.
3. Pages CMS reads `.pages.yml` from the repository root. The configuration editor is hidden (`settings.config: false`), so the CMS forms only expose content fields.
4. Upload photos through the media library; files are stored in `public/uploads/` and referenced as `/uploads/...`.

### CMS sections
| Section | File | Content |
|---|---|---|
| نصوص الموقع والصفحات | `data/site-content.json` | Headings, descriptions and labels of all five pages |
| الصفحة الرئيسية | `data/homepage.json` | Hero, introduction, objectives, manager, closing text |
| مكتبة الإسعافات الأولية | `data/cases/*.json` | First-aid cases (see below) |
| أعضاء المشروع | `data/members.json` | Team members and photos |
| الدورات التكوينية | `data/courses.json` | Training courses |
| معلومات التواصل | `data/settings.json` | Emails, phones, social links |

### First-aid cases (create / edit / delete)
Each case is one file: `data/cases/case-NNN.json` (fields: `id`, `number`, `displayNumber`, `name`, `signs`, `intervention`, `precautions`). These files are the only source of truth. The public site cannot list a folder, so it reads `data/case-index.json`, which is **generated automatically** from the files (never edit it by hand). The library currently contains 12 cases.

The `cases` collection uses custom Pages CMS **actions** that run GitHub Actions workflows:

- **Create:** the collection action **إنشاء حالة جديدة وترقيمها آليًا** runs `create-case.yml` → `create_case.py`, which creates the next file (highest existing number + 1) and updates the index. The normal "New entry" button is disabled (`operations.create: false`). Then open the new case and fill it in.
- **Edit:** open the case in Pages CMS and save. `id` and `number` are read-only; `displayNumber` is the number shown to visitors and can be edited freely.
- **Delete:** the entry action **حذف هذه الحالة** runs `delete-case.yml` → `delete_case.py`. The normal delete button also works (`operations.delete: true`); the push touches `data/cases/`, so `sync-case-index.yml` rebuilds the index. Other cases keep their numbers; if the deleted case was the last one, the next new case reuses its number.
- **Index repair:** if the library ever looks wrong, go to Actions → **Sync case index** → **Run workflow**.
- Every push triggers a new deployment of the site.

GitHub Actions must be enabled, and in repository **Settings → Actions → General → Workflow permissions** choose **Read and write permissions**. If branch rules require pull requests for all changes, the workflows' direct push must be adjusted.

### Collaborators
Pages CMS collaborators can be invited, but the `cases` collection depends on CMS actions. On the free Pages CMS plan a collaborator may be unable to open the library section because of them, while all other sections work normally. The administrator account is not affected.

## Deployment (Cloudflare)
1. Connect the GitHub repository to Cloudflare and choose the production branch (usually `main`).
2. This is a plain static site: no build command, output directory = repository root.
3. Every CMS save creates a GitHub commit and Cloudflare redeploys automatically.
4. `robots.txt` and `sitemap.xml` currently point to `https://al-mous3if.al-mous3if.workers.dev/`. If the site moves to another domain, update both files.

## Design
Design files are deliberately not exposed in the CMS. Edit HTML/CSS/JS in GitHub to change the design; page copy and structured content come from the JSON files.

- **Design system:** tokens (colors, type scale, spacing, radii) live at the top of `assets/css/style.css`. Palette: `#C60617` red, `#AC0013` dark red, `#FFE7E3` pink, `#FFFFFF`, `#171717` ink, `#E5E5E5` line. Layout language: soft app shell, pill navigation, rounded cards.
- **Homepage:** a simple landing hierarchy (eyebrow, heading, supporting statement, description, two actions, one brand visual).
- **Library cards** (`assets/css/library.css`, `assets/js/library.js`): white rounded cards in a two-column grid (one column on mobile) with a pink case-number pill, a black "+" icon, and the sections العلامات, كيف نتدخل؟ (numbered) and تجنّب (pink box).
- **Navigation:** native multi-page navigation; scroll restoration is normalized and smooth scrolling is disabled so the header does not appear to jump between pages.

## Fonts
Alexandria and IBM Plex Sans Arabic are loaded from Google Fonts. Place a properly licensed `Thmanyah-Serif-Display.woff2` file in `assets/fonts/` to activate the local display font; until then, headings fall back to Alexandria.

## Backups
`backup.yml` runs weekly (Sunday 03:00 UTC) and can be started manually from the Actions tab. It stores a compressed repository snapshot as an artifact for 30 days. Git history remains the primary version history; for a truly independent backup, periodically download the archive to separate storage.

## Included assets
- `assets/images/logo.webp` — AL MOUS3IF logo
- `assets/images/design-reference.webp` — dashboard image kept as a design reference only

## Important content safety note
The first-aid library is awareness content, not a substitute for certified training or current official guidance. Before publishing or changing any case, have the instructions reviewed by a qualified instructor or the relevant medical/civil-protection authority. In an emergency in Algeria, call Civil Protection at **14**.
