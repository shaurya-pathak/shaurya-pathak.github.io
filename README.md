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

## Encrypted private blog

`/blog/` reads encrypted posts; `/blog/keys/` creates password-protected reader
keys; `/blog/compose/` encrypts a title and message locally for a recipient.
Use `npm run blog:publish -- /path/to/post.pqc-post.json` to add a downloaded
ciphertext file, then build, commit, and push as usual.
See [publishing and privacy documentation](content/private-posts/README.md).
`npm run test:crypto` checks round trips, tampering, wrong keys/passwords,
strict file validation, and the publishing command; CI runs it before building.
