# Next.js metadata title template: literal dollar signs are changed

Minimal, locally verified **functional** reproduction. No security vulnerability or bounty is claimed.

## Reproduce

Requires Node.js 24 (tested on 24.24.0). Clone this repository, then run:

```sh
node repro.mjs
cd fixture
npm install
npm run build
```

Open the generated static files in `fixture/out/`: `control.html`, `deals.html`, and `stocks.html`. Compare the HTML `<title>` entries. The generator only creates a synthetic fixture in a new local directory; it does not change existing files or access any service other than standard npm install when you run it separately.

## Verified results

Both Next.js **16.5.3** and **16.6.0-canary.38** reproduced the issue in independent successful webpack production/static-export builds (React and React DOM 19.3.1). This reproduction pins the tested canary version.

- Control: `Sales $100 | Demo` → `Sales $100 | Demo` (correct).
- Expected `Deals $$ | Demo`; actual `Deals $ | Demo`.
- Expected `Stocks $& Co | Demo`; actual `Stocks %s Co | Demo`.

## Cause and proposed fix

The parent layout uses `title: { default: 'Demo', template: '%s | Demo' }`. In `packages/next/src/lib/metadata/resolvers/resolve-title.ts`, the title is passed as a replacement string to JavaScript's `replace`, which treats certain dollar-sign sequences specially. Passing a callback returning the title preserves literal text:

```ts
return template ? template.replace(/%s/g, () => title) : title
```

36 local title-resolver comparisons on each tested release yielded 30 passing and six failing cases; the proposed replacement expression yielded 36/36 matching results in an isolated comparison (not a merged framework patch). This is incorrect title display, not an established security issue.
