# A Christmas Gift

A Christmas card you send as a link. Santa flies over a twinkling ASCII tree and drops off a present. Inside is a letter and a snow globe that snows when you shake your phone and slides its snow when you tilt it.

**[Open the card](https://konobaai.github.io/christmas-gift/)** (best on a phone)

<p>
  <img src="docs/tree.jpg" width="260" alt="Merry Christmas above an ASCII Christmas tree, with a present labeled Open me">
  <img src="docs/globe.jpg" width="260" alt="A snow globe above a short letter that starts with For you">
</p>

- Write your own text on every screen, in English or Korean.
- Send a private version with a short link while the public card stays the same.
- A timer counts down to Christmas in Japan, or in a time zone you choose, then says "Merry Christmas!" until the new year.

## Make your own card

You need [Node.js](https://nodejs.org) 22.12 or later and push access to this repository. To use your own copy, see [Host your own copy](#host-your-own-copy).

**1. Install once**

```sh
npm ci
```

**2. Write the card**

Create `greeting.local.json` in the project folder. Git ignores this file, so your text stays on your computer.

```json
{
  "recipient": "Sam",
  "message": "Merry Christmas! I hope it snows.",
  "signature": "Love, Alex"
}
```

Any field in [src/christmas.config.js](src/christmas.config.js) can go in this file, from the first popup to the last link. Fields you leave out keep the public text.

- `{recipient}` in `greetingTitle` becomes the recipient's name.
- `\n` in `shakeHint` starts a new line.
- `"shakePopup": "when needed"` skips the first popup on phones that already allow motion, like most Android phones. iPhones always need it.
- `timerHoursAheadOfUtc` sets whose midnight the timer counts to: `"9"` for Japan, `"7"` for Vietnam.
- Fields ending in `ReadAloud` are only spoken by screen readers.
- `"globeSurprise": "sparkle"` makes the snow in the globe thicker and sparkly. `"jeju"` does that too and puts a dolhareubang, the stone statue of Jeju Island, next to the tree. From the third shake on, it sometimes rains tangerines.

**3. Get a link**

```sh
npm run short-link snowy-day
```

This publishes an encrypted copy of the card and prints a link ending in `#snowy-day`. It commits the encrypted file, pushes `main`, and waits about a minute until the card is live.

Choose your own word, with at least 4 lowercase letters, numbers or dashes. To change a card, edit the file and run the command again with the same word. The link stays the same. For another person, use a different word and give the card its own file, named after the word: `npm run short-link snowy-day` uses `snowy-day.local.json` if it exists, and `greeting.local.json` if it doesn't. You can publish several cards at once by listing their words.

## How private is it?

| Link | Made with | Where the text is | Who can read it |
|---|---|---|---|
| Short, `#snowy-day` | `npm run short-link snowy-day` | Encrypted in this public repository | Anyone who has or guesses the word |
| Long, `#card=…` | `npm run link` | In the link itself, not encrypted | Anyone who has the link |

- A name or nickname is easy to guess. Pick a less obvious word, and don't put real secrets in a card.
- Older versions of a short-link card stay in the Git history, still encrypted.
- Don't write the word in this repository. It is the only key.
- Long links publish nothing, but some apps cut them off. A cut link shows the public card.

## Shaking and tilting

iPhones ask for permission before a page can feel motion, and only after a tap. That is why the card opens with a popup. Choose **Enable shake**, then allow motion access. It covers both shaking and tilting. Tilting starts to work after the first shake.

If shaking does nothing, tap the globe. That also works on computers and after choosing **Not now**. If access was declined by mistake, try the link in a private tab.

With Reduce Motion turned on, there is no popup, and shaking and tilting are off. The sky and tree stay still, the present is there right away, and tapping the globe makes a short, gentle flurry.

## Work on the code

```sh
npm run dev      # start a local copy
npm test         # run the tests
npm run build    # build the site into dist/
npm run preview  # view the built site
```

Add `#globe` to the local address to go straight to the snow globe. Shaking needs HTTPS on a phone, so test it on the published site.

The card uses React for the page and Canvas 2D for the drawings, with no server.

| To change | Look in |
|---|---|
| Public text | [src/christmas.config.js](src/christmas.config.js) |
| Colors, fonts and layout | [src/styles.css](src/styles.css) |
| Tree, Santa and falling snow | [src/tree.js](src/tree.js), [src/santa.js](src/santa.js), [src/snowfall.js](src/snowfall.js) |
| Snow globe | [src/globeScene.js](src/globeScene.js), [src/globeSnow.js](src/globeSnow.js) |
| Shake and tilt sensing | [src/useDeviceMotion.js](src/useDeviceMotion.js) |
| Private links | [src/cardLink.js](src/cardLink.js), [scripts/link.js](scripts/link.js) |

Every push to `main` runs the tests and publishes the site with [GitHub Actions](.github/workflows/pages.yml).

## Host your own copy

1. Copy this repository to your GitHub account.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. In [scripts/link.js](scripts/link.js), change `site` to your own address.
4. Push to `main`.

## Credits

The look of the tree was inspired by the [ASCII Christmas overlay](https://github.com/x-ify/disposable/tree/main/tools/ascii-christmas-overlay). The artwork and code here were written for this card. Korean headings use [Gowun Batang](https://fonts.google.com/specimen/Gowun+Batang).
