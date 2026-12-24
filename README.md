# A Christmas Gift

An iPhone-first Christmas card you can share as a web link. The greeting opens in the center and glides into place as a twinkling ASCII tree fades in. Santa then flies over the tree and leaves a present. Opening it reveals a personal greeting and a snow globe. One continuous snowfall fills the sky behind both scenes. A timer counts down to Christmas in Japan time (JST), then says "Merry Christmas!" until the new year.

Tap **Open me** to open the gift. Gently shake the phone to stir the snow inside the globe. iPhones need permission for this, and Safari only asks after a tap, so the card opens with an **Enable shake** prompt there. Tapping the globe also stirs the snow, for computers and anyone who chooses **Not now**. Motion access needs HTTPS on a phone. [Device motion permissions](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static)

## Personalize the card

All the text people read is in [src/christmas.config.js](src/christmas.config.js). Anyone who visits the site can read it.

To send a private version without publishing it, create `greeting.local.json` in the project folder. Git ignores this file. It can change any field from `src/christmas.config.js`, and fields you leave out keep the public text.

```json
{
  "titleLine1": "Happy",
  "titleLine2": "Holidays!",
  "greetingTitle": "Dear {recipient}.",
  "recipient": "Sam",
  "message": "Merry Christmas! I hope it snows.",
  "signature": "Love, Alex"
}
```

`{recipient}` is replaced with the recipient's name. Fields ending in `ReadAloud` are only spoken by screen readers.

Korean works in every field. Korean headings and signatures use Song Myung, a Korean serif served with the card.

Edit the file and make a new link whenever the text changes. There are two kinds, and anyone who has a link can read its card.

- `npm run short-link snowy-day` prints a link that ends in `#snowy-day`. It encrypts your text into a file in `public/cards`, commits and pushes it to `main`, and waits until it is live. The encrypted file is public and anyone who guesses the word can read the card, so pick a word that is hard to guess and keep it out of the repository. Use the same word again to update the card behind the same link.
- `npm run link` prints a link that holds the text itself, encoded but not encrypted. Nothing is published, but the link is long and can be cut off when copied. A cut link shows the public card.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Add `#globe` to visit the second scene directly.

## Test and build

```sh
npm test
npm run build
npm run preview
```

The tests cover personal links, snow containment and settling, motion thresholds, and gravity-only readings. The production site is generated in `dist/` and can be served by a static HTTPS host. Both scenes use URL hashes, so they work from a repository subpath and support browser Back and refresh.

## Share the card

Open the [Christmas card](https://konobaai.github.io/christmas-gift/) on GitHub Pages. Pushes to `main` run the tests and publish the production build.

## How it works

React handles the greeting, gift button, navigation, and permission controls. Canvas 2D draws the tree, sleigh, sky, and globe. iPhone safe areas and touch targets are handled in CSS. With Reduce Motion enabled, the sky and tree stay still, the gift is available immediately, and a tap produces a short, gentle flurry.

The ASCII Christmas overlay was the visual reference. The artwork and renderers here were written for this card. [Reference](https://github.com/x-ify/disposable/tree/main/tools/ascii-christmas-overlay)
