# shaurya-pathak.github.io

Shaurya Pathak's personal website.

## Local development

```sh
npm install
npm ci --prefix presentations/maia-zero
npm run build:slides
npm run dev
```

## Deployment

Pushes to `main` build a static export and deploy it to GitHub Pages through
`.github/workflows/pages.yml`.

## Maia Zero presentation

The original Slidev source is in `presentations/maia-zero`. `npm run build`
builds the deck at `/maia-zero/slides/` before exporting the Next.js site.
Edit `slides.md`, `components/`, or `style.css` there to update the presentation.
