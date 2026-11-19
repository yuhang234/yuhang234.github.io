# hang

Personal blog built with [Hexo](https://hexo.io/) and the `zen` theme, published to
<https://yuhang234.github.io/hang/> via GitHub Pages.

## Requirements

- Node.js >= 20 (see `.nvmrc`)
- npm

## Local development

```bash
npm install       # install dependencies
npm run server    # serve at http://localhost:4000/hang/
npm run new -- "Post title"   # scaffold a new post
```

## Build

```bash
npm run build     # hexo generate + tools/verify-build.mjs
```

`npm run build` regenerates `public/` and then runs `tools/verify-build.mjs`, which
fails the build when any internal link in the output is missing the `/hang/` prefix.
Run `npm run clean` before `npm run build` after removing posts, so stale pages do not
survive the regeneration.

## Test

```bash
npm test          # hexo clean + hexo generate + tools/verify-build.mjs
```

`npm test` is the pipeline check: it wipes `public/`, rebuilds the site, and runs the
subpath verifier, exiting non-zero if any `/hang/` link, required artifact, or referenced
asset is missing.

## Deployment

The site is a GitHub Pages **project page**, served from the `/hang/` subpath. This is
why `_config.yml` pairs `url: https://yuhang234.github.io/hang` with `root: /hang/`;
a mismatch breaks every CSS, JS, and image request on the live site. `hexo server` mounts at
`config.root` too, so it serves the site at `http://localhost:4000/hang/` and redirects `/`
there; it therefore reproduces the subpath layout locally, but it does not scan every emitted
link for a missing prefix. `tools/verify-build.mjs` exists to catch exactly that class of error.

`.github/workflows/deploy.yml` builds the site and deploys it on every push to `main`.

## Layout

```
_config.yml          Hexo site configuration
_config.zen.yml      Overrides for the zen theme (menu, favicon, copyright)
source/_posts/       Article Markdown files
source/images/       Images referenced from articles; use /images/… (no /hang/ prefix —
                     Hexo prepends root automatically)
source/favicon.svg   Site icon
tools/verify-build.mjs  Subpath deployment self-check
themes/zen/          Vendored zen theme
```

## Writing

Articles live in `source/_posts/` and are named `YYYY-MM-DD-slug.md`; the slug becomes
the URL (`/hang/YYYY/MM/DD/slug/`). Reference images with site-absolute paths such as
`/images/example.svg` — do not add the `/hang/` prefix yourself.

## License

Content is personal writing; the vendored theme keeps its own license
(`themes/zen/LICENSE`).