# pagghiu.github.io source

Astro source for `https://pagghiu.github.io`.

This repository replaces the old Pelican publishing flow. The generated output is still committed to the separate `Pagghiu/pagghiu.github.io` repository.

## Layout

- `content/blog/` contains the migrated blog posts from the old Pelican source.
- `public/images/` preserves the existing blog image URLs.
- `src/pages/SaneCppLibraries/` contains the Sane C++ Libraries website.
- `public/SaneCppLibraries/` contains static assets for the Sane C++ website.

## Local Development

By default the Sane C++ website reads documentation from a sibling checkout named
`SC-website`. Override it when your Sane C++ checkout lives somewhere else:

```bash
SANE_CPP_REPO=/path/to/SaneCppLibraries npm run dev
```

## Commands

```bash
npm install
npm run dev
npm run build
```

`npm run build` builds the Astro site and copies any existing Doxygen output from the selected Sane C++ checkout.

The library index and sidebar list experimental and deprecated code separately from
the supported library catalog. Experimental pages are discovered from
`Extra/Experimental/*/README.md`; their relative documentation and source links
are resolved for the website. Deprecated entries link to the original documents
under `Extra/Deprecated/Documentation/`. Checkouts without these directories are
also supported. Run `npm run test:extras` (Node.js 22.18 or newer) to check discovery,
catalog separation, and README links.

For a full publish build, including Sane C++ Doxygen and coverage generation:

```bash
SANE_CPP_REPO=/path/to/SaneCppLibraries npm run build:publish
```

To copy the generated site into the local published-output repository:

```bash
PUBLISH_REPO=/path/to/pagghiu.github.io npm run publish:local
```


## Conference presentations

The Talks listing is at `/SaneCppLibraries/talks/`. The Pavia 2026 deck is a self-contained public export under `public/SaneCppLibraries/talks/pavia-2026/`, generated from the presentation repository. Do not edit the exported files by hand. From the presentation repository:

```sh
npm ci
npm run stage:website -- --website /path/to/pagghiu.github.io-source
```

Then run `npm run build` here and review the site before publishing. The source media is tracked with Git LFS; use `git lfs pull` after cloning. CI checks out LFS objects, and the build verifies every exported asset against `export-manifest.json` and rejects unresolved pointers. The existing generated-output repository receives actual files for GitHub Pages, which does not serve LFS pointers. The public deck contains no speaker notes or Presenter/rehearsal pages.

The Talks listing is linked from the shared header, footer and Community page. `npm run dev` supports the same trailing-slash presentation URLs as the published site. Run `npm run test:talks` for the directory-route regression check.
