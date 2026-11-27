[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/intan151/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/intan151/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# Deal Beacon — Black Friday deal finder

A static site that finds real Black Friday and Cyber Monday deals and says
plainly whether each one is really a deal. 32 deals across 12 stores
(Amazon, Best Buy, Target, Walmart, B&H Photo, Newegg, HexClad, Hoka,
Litter-Robot, Cocoa Press, Paramount+, Apple), each with the product, the
store, a link to the product at that store, the sale price, the usual price,
the discount, when the price was checked, where it was read, and a signal —
**New low**, **Strong deal**, or **Routine sale** — with the evidence for it.

## How the deals were checked

Every price was read on **27 November 2026** from a deals roundup published
that day which names the store (CNN Underscored, TradingView / Benzinga,
USA Today, Tom's Guide), and each card names its source. No price comes from
before the competition opened, and no product, price or link is listed that
was not seen while checking. Prices move fast on Black Friday, so the site
tells shoppers to confirm the price at the store before buying.

## The site

- `app/` — plain static files, no build step, no network request: system
  fonts only, all scripts and styles local, deals in `app/data.js`.
- Search that matches product, store and category, filters by category,
  store and minimum discount, and sorting by biggest discount, lowest price
  or biggest saving. Filter state lives in the URL hash, so a filtered view
  is a shareable link.
- One page per deal (`#/deal/<id>`) with the saving in dollars, the check
  time and the source.
- Works on desktop and on a phone (responsive layout, 390px-wide view
  tested).

## Run it

```sh
node serve.ts          # serves app/ on http://localhost:8080
```

Build the submission output (copies `app/` and `screenshots/` to `/output`
and writes `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or later, standard library only. `vendor/makefun-frontend.ts` is
copied from the competition kit unchanged.

## License

MIT — see [LICENSE](LICENSE).
