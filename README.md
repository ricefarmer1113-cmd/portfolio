# Kartik Thotakura · personal site

A one-page personal site: work first (FiscalLens AR, the EU CBAM paper, the indie game), then credentials, about and contact. Plain HTML, CSS and JavaScript. It has no build step, no frameworks and no third-party requests, so it runs as-is on GitHub Pages.

## Files

| File | What it is |
|---|---|
| `index.html` | All the content. Every unfinished slot is marked `TODO`. |
| `styles.css` | All the styling. The colours for both themes are at the top, in section 2. |
| `site.js` | The theme switch, the Copy button for the email address, and the nav highlight. |
| `favicon.svg` | The tab icon: one amber grain of rice. |
| `assets/fonts/` | IBM Plex Sans and Plex Mono, served from this site. `OFL.txt` is their licence, and it must stay with the fonts. |
| `assets/work/` | Screenshots: FiscalLens (at 1x and 2x) and Gazetteer (its own link-preview render, at two sizes). |

## Preview it

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then go to http://localhost:8000.

**TODO slots show only in a preview.** Unfinished items carry a `data-todo` attribute. On `file://` and `localhost` they appear as dashed amber boxes, so you can see what's left. On the live site they're hidden, so nothing half-done is ever public. When you fill one in, **delete its `data-todo` attribute**, or it will stay hidden on the live site.

## Before publishing

Search `index.html` for `TODO`. In page order:

1. **FiscalLens** (optional): one real impact number, such as weekly visitors from Cloudflare Web Analytics. Otherwise, delete that line.
2. **CBAM paper**:
   - the year and status;
   - the paper's real title, if you want it shown;
   - one sentence with the main finding;
   - the PDF: put it at `assets/papers/cbam.pdf` and set both button links. Keep the abstract button or delete it.
3. **Gazetteer**: the Play and Source links, once the game is on GitHub Pages. The comment above the buttons has the likely addresses.
4. **AMUN** (optional): committee, country and year.

Optional: add an `og:image` in `<head>`, so links to the site show a picture.

To check what's left, run `grep -n "data-todo" index.html`. Before you publish, the only matches should be slots you're happy to keep hidden.

## Publishing

The site is the repository `ricefarmer1113-cmd/portfolio`. GitHub Pages serves the `main` branch, folder `/ (root)`, at https://ricefarmer1113-cmd.github.io/portfolio/.

Every push to `main` goes live a minute or two later. Work on another branch first if you want to review a change before it's public. After a deploy, open the address and check that no TODO boxes show.

All paths in the site are relative, so it works under `/portfolio/` as it is. If it moves (for example to a `ricefarmer1113-cmd.github.io` repository at the root), update the `canonical` and `og:url` lines in `<head>`.

## How it works

- **Theme.** An inline script in `<head>` picks the theme before the page first appears, so it never flashes the wrong one. It uses the visitor's saved choice; if there isn't one, their system setting; and if neither is available, dark. The switch saves the choice in `localStorage` (no cookies). Until someone picks a theme, the page follows their system setting if it changes.
- **Colours.** Every text and background pair passes WCAG AA in both themes. That's 4.5:1 for text, and 3:1 for borders and the focus ring. Change colours only in section 2 of `styles.css`, and recheck contrast when you do.
- **No layout shift.** The fonts are preloaded. The fallback font is resized to match Plex Sans, so text doesn't move when the web font arrives. The screenshot has fixed dimensions.
- **Accessibility.**
  - The page has a skip link, a real `<header>`, `<nav>`, `<main>` and `<footer>`, and one `<h1>` with no skipped heading levels.
  - Every control works from the keyboard and shows a focus ring.
  - Screen readers announce the theme switch as a switch, and announce the result of Copy.
- **Motion.** The only motion is smooth scrolling to sections and a short slide of the switch thumb. Both turn off when the system's reduce-motion setting is on.
- **Without JavaScript.** The page works and stays in the dark theme. The theme switch and the Copy button are hidden, because they need JavaScript. The email link still works.
