# Site

Single-page presentation of the customer segmentation and retention analysis in the parent
repository. Vite + React + Tailwind CSS 3.4 + GSAP.

Every figure on the page is copied from `../results/findings.json` into `src/data.js`; nothing is
computed in the browser. The four charts in `public/charts/` are the committed SVGs from
`../charts/`, copied unmodified.

```
npm install
npm run dev     # local
npm run build   # -> dist/
```

`vite.config.js` sets `base: './'` so `dist/` works from any host or subpath.
