# Premanshu Kumar, portfolio

A data science and machine learning portfolio. The 3D form in the hero is made from 944 real star light curves from the ASTRA project, one ring per star, and it unrolls into the ASTRA dataset as you scroll.

## Run it

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Type-checks, builds and prerenders every page into `dist/` |
| `npm run preview` | Serves the production build |
| `npm test` | Checks the ported demos against the original projects' output |
| `npm run lint` | Runs ESLint |

## Where things are

| Path | Contents |
|---|---|
| `src/content/` | Profile, skills, projects and case study text. Edit these to update the site |
| `src/sections/`, `src/pages/` | Home page sections and the case study page |
| `src/features/` | Interactive figures |
| `src/gl/vessel.ts` | The 3D form, loaded after the text |
| `src/styles/` | Colour, type and layout |
| `scripts/build_data.py` | Packs project data into `public/data/` |
| `scripts/prerender.mjs` | Writes static HTML, metadata and the sitemap |

`netlify.toml` holds the hosting settings.
