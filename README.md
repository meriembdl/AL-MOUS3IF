# AL MOUS3IF — المُسعِف

Arabic-first, responsive, static website for the AL MOUS3IF scout first-aid initiative.

## Stack
- HTML, CSS and vanilla JavaScript
- JSON content files
- Pages CMS (`.pages.yml`) for content editing
- GitHub as source/content storage
- Cloudflare Pages for static hosting and automatic deployment

No database, custom server, visitor accounts or public registration are required.

## Project structure

```text
al-mous3if/
├── index.html, library.html, project.html, courses.html, contact.html
├── .pages.yml
├── assets/
│   ├── css/       # shared, responsive and page styles
│   ├── js/        # content loading, navigation and page interactions
│   ├── images/    # supplied logo and design reference
│   └── fonts/     # optional licensed Thmanyah font file
├── data/
│   ├── homepage.json
│   ├── site-content.json
│   ├── members.json
│   ├── courses.json
│   ├── settings.json
│   ├── case-index.json
│   ├── case-counter.json
│   └── cases/     # one JSON file per first-aid case
├── public/uploads/ # admin-uploaded photos
└── .github/workflows/
    ├── create-case.yml
    └── backup.yml
```

## Pages
- `index.html` — الرئيسية
- `library.html` — مكتبة الإسعافات الأولية
- `project.html` — مشروع المُسعِف وأعضاء الفريق
- `courses.html` — الدورات التكوينية
- `contact.html` — وسائل التواصل

## Run locally
Because the pages fetch JSON files, run a local static server from the project root. For example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Content management setup
1. Push this folder to a GitHub repository.
2. Keep the repository private if you do not want source files to be public; Cloudflare Pages can deploy from a connected private repository.
3. Open [Pages CMS](https://app.pagescms.org/) and sign in using the GitHub account that owns or has write access to the repository.
4. Install/authorize the Pages CMS GitHub App for this repository.
5. Open the repository in Pages CMS. It reads `.pages.yml` from the root.
6. Do not invite collaborators. Keep only the intended administrator account authorized.
7. The CMS configuration editor is hidden with `settings.config: false`. The CMS forms expose content fields only.
8. Upload member photos through the media library; files are stored in `public/uploads/` and referenced as `/uploads/...`.

### First-aid case numbering
Do not create a case with the normal collection create button. Use **إنشاء حالة جديدة وترقيمها آليًا** in the Cases collection. This starts `.github/workflows/create-case.yml`, which uses a persistent counter (and checks existing files as a safeguard), creates the next `case-NNN.json`, increments `data/case-counter.json`, and updates `data/case-index.json`. Deleting the highest-numbered case will not cause its number to be reused. Then open the new case in Pages CMS and fill its content. Case number and ID are read-only; deleting another case does not renumber existing cases.

GitHub Actions must be enabled. The workflow requires repository `contents: write` permission. If repository rules require pull requests for all changes, this direct-commit workflow must be adjusted to create a PR instead.

## Cloudflare Pages deployment
1. Sign in to Cloudflare and create a Pages project.
2. Connect the GitHub repository and choose the production branch (usually `main`).
3. This is a plain static site: set the build command to empty and the output directory to `/` (repository root), or use the dashboard's static HTML defaults.
4. Deploy. Cloudflare provides a `*.pages.dev` address and HTTPS.
5. Every CMS save creates a GitHub commit; Cloudflare Pages automatically builds/deploys after each push.

## Updating the design
Design files are deliberately not included in the CMS forms. Edit HTML/CSS/JS in GitHub to change the design. Page copy, structured content and contact details are managed through JSON files and Pages CMS. The `نصوص الموقع والصفحات` section exposes the editable headings and descriptions used across all five pages.

## Important content safety note
The sample choking case is demonstration content, not a substitute for current certified first-aid guidance. Before publishing, have all first-aid instructions reviewed by a qualified instructor or relevant medical/civil-protection authority. In an emergency in Algeria, call Civil Protection at 14.

## Included assets
- `assets/images/logo.webp` — supplied AL MOUS3IF logo
- `assets/images/design-reference.webp` — supplied dashboard image kept as a design reference only

## Fonts
Alexandria and IBM Plex Sans Arabic are loaded from Google Fonts. Place a properly licensed `Thmanyah-Serif-Display.woff2` file in `assets/fonts/` to activate the local display font; until then, headings gracefully fall back to Alexandria.

## Backups
A weekly GitHub Actions workflow creates a compressed repository snapshot and stores it as an artifact for 30 days. You can also run it manually from the repository's Actions tab. Git history remains the primary version history. For a true independent backup, periodically download the archive to a separate storage location.


## Homepage and navigation refinement

The homepage hero has been simplified to a conventional landing-page hierarchy: one eyebrow, one main heading, one supporting statement, a short description, two clear actions, and one restrained brand visual. Repeated quick-link cards and dashboard-style hero widgets were removed; the rest of the site's visual system and inner pages were left intact.

Page navigation remains native multi-page navigation. Scroll restoration is normalized and smooth scrolling is disabled to prevent the shell/header from appearing to jump between pages.
