# Anabelle Handdoek · Software Architect

Personal portfolio and downloadable English CV. Next.js, React, TypeScript, an editorial type system, and system-aware light/dark themes.

## Content

`src/data/cv.json` is the shared source for the website and the two-page PDF. Edit facts there, not inside the renderer or PDF generator. Keep job titles and dates accurate; describe scope, decisions, and evidence without inventing metrics. Distinguish automated accessibility checks from manual review, and project recognition from personal awards.

- Web: `src/pages/index.tsx`
- Styles: `src/styles/globals.css`
- PDF generator: `scripts/generate-resume.cjs`
- Download: `public/anabelle-handdoek-resume.pdf`

## Development and verification

Use Node.js 18+ and npm with the committed lockfile.

```sh
npm ci
npm run dev
npm run resume      # Regenerate the CV from shared content
npm run test:cv     # Content, identity, scope, and PDF presence checks
npm run types
npm run lint
npm run build      # Regenerates PDF before building the website
npm start
```

The PDF generator uses installed React PDF dependencies; it does not require a browser, external fonts, or a running service. After substantive PDF changes, verify that it still has exactly two pages, selectable text in the intended reading order, working links, and no clipped content. On systems with Poppler:

```sh
pdfinfo public/anabelle-handdoek-resume.pdf
pdftotext -layout public/anabelle-handdoek-resume.pdf -
```

Check the website at narrow mobile, tablet, and desktop widths in both themes. Keyboard navigation, visible focus, semantic headings, and color contrast are basic checks, not a claim of a complete WCAG audit.

## Publishing

The live CV is **https://cv.heyanabelle.com**, served by the Netlify project **cv-heyanabelle**, tracking `main` from `anabelle/next-cv`. A push triggers publication. Verify the actual domain and downloadable PDF after deployment; the repository also has historical Vercel configuration, which is not evidence of the current production target.

The separate apex site `heyanabelle.com` is outside this deployment. Do not change its DNS or hosting as part of a CV update.

## License

MIT License — based on the existing Next.js résumé template.
