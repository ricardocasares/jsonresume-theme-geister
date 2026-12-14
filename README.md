# Geister

A grayscale [JSON Resume](https://jsonresume.org/) theme with experience on the left and skills on the right. The columns stack on mobile. The browser follows your system appearance and offers light and dark overrides. A4 prints and PDF exports use the light layout.

## Usage

From the directory containing your `resume.json`, run

```sh
npm install jsonresume-theme-geister
npx resume-cli serve --theme geister
```

Export HTML or PDF with

```sh
npx resume-cli export resume.html --theme geister
npx resume-cli export resume.pdf --theme geister
```

Set `basics.image` to an HTTP(S) URL or a base64 image data URI for an optional portrait. Use a data URI to embed the portrait in the HTML.

## Local development

Use Node.js 24 or later. The theme has no runtime dependencies. Run `npm test` to test rendering and check the contents of the npm archive.

For a local preview, place your own `resume.json` beside `package.json` in the repository root. Git ignores this personal file. With `resume-cli` installed, run

```sh
resume validate
resume serve --theme .
```

## Publishing to npm

[GitHub Actions](https://github.com/ricardocasares/jsonresume-theme-geister/actions/workflows/publish.yml) runs tests and a publish dry run on pull requests and pushes to `main`.

### One-time setup

[npm requires the package to exist](https://docs.npmjs.com/cli/v11/commands/npm-trust/) before a maintainer can configure trusted publishing. For the first release only, sign in to npm with two-factor authentication and use npm 11.15 or later. From a clean checkout of the tested commit, run

```sh
npm test
npm publish --dry-run --access public --ignore-scripts
npm publish --access public --ignore-scripts
npm trust github jsonresume-theme-geister --repo ricardocasares/jsonresume-theme-geister --file publish.yml --allow-publish
```

The first publish makes version `1.0.0` public. Skip the GitHub release for that version to avoid publishing it twice.

### Subsequent releases

1. Bump `version` in `package.json`, merge the change into `main` and wait for the checks to pass.
2. [Publish a GitHub release](https://github.com/ricardocasares/jsonresume-theme-geister/releases/new) for that commit. Use the exact version prefixed with `v`, for example `v1.0.1`.

The workflow checks the tag and runs the tests again before publishing to npm using [OIDC](https://docs.npmjs.com/trusted-publishers/). No npm token is stored in GitHub. Drafts, prereleases and tag pushes alone do not publish.

See the [JSON Resume theme guide](https://jsonresume.org/docs/guides/themes#publish) for gallery submission.

## Assets

The HTML loads Geist Sans, Geist Serif and Geist Mono from [jsDelivr](https://cdn.jsdelivr.net/npm/geist@1.10.0/dist/fonts/). Connect to the internet when exporting a PDF to use Geist. If the fonts are unavailable, the browser uses system fallbacks.

The HTML embeds [Lucide](https://lucide.dev/icons/) icons. The package includes the Geist and Lucide notices in `OFL.txt` and `lucide-license.txt`.
