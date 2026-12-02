# सुर Sur — lyrics & chords songbook

A web app for playing and learning songs on **guitar and piano**: chord sheets with
chords over the lyrics, guitar fretboard and piano keyboard diagrams for every chord,
auto-scroll for playing along, guitar and piano courses, and suggestions that learn
from what you play.

No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```sh
npx serve .        # or: python3 -m http.server
```

## Put it on a website

Sur is a static site: any web host that serves files works (GitHub Pages, Netlify,
Cloudflare Pages, your own server). There are three ways to use it.

**1. Its own site (GitHub Pages).** This repository publishes itself with
`.github/workflows/pages.yml` on every push to `main`. Turn it on once in
**Settings > Pages > Build and deployment > Source: GitHub Actions**. The app is then at
`https://thedhunga.github.io/sdmusic/`, and the one-file version at `.../sdmusic/sur.html`.
To host it elsewhere, upload these files and folders as they are: `index.html`, `styles.css`,
`sw.js`, `manifest.webmanifest`, `icon.svg`, `embed.js`, `library.json`, `js/`, `fonts/`, `icons/`.

**2. Inside a page of an existing website.** Paste this where the songbook should appear
(WordPress "Custom HTML" block, Wix "Embed code", Squarespace "Code" block, or plain HTML):

```html
<script src="https://thedhunga.github.io/sdmusic/embed.js" data-height="760"></script>
```

Options: `data-song="resham-firiri"` opens one song (the id after `#song-` in its address),
`data-view="learn"` opens the Learn page, `data-height` sets the height in pixels. If the site
does not allow scripts, use a plain frame instead:

```html
<iframe src="https://thedhunga.github.io/sdmusic/index.html?embed=1#library"
        style="width:100%;height:760px;border:0" allow="fullscreen; screen-wake-lock"
        title="Sur songbook"></iframe>
```

In a frame the app shows a compact header with a **Full app** link that opens it in a new tab.

**3. One file.** `node tools/build-standalone.js` writes `dist/sur.html`, the whole app in a
single file (about 0.9 MB, fonts included). Upload it to any host, attach it to a page, or
open it from disk. It has no offline cache or install prompt; everything else works.

### The website's own songs

On a website there is no shared database, so songs people add stay in their own browser.
To give every visitor the same extra songs, put them in `library.json` next to `index.html`:
in the app, use **Back up songs**, then copy the `songs` list from that file into
`library.json`. Visitors see those songs alongside the built-in ones and can't delete them.
The one-file build includes whatever is in `library.json` when you build it.
Same copyright rule as the built-in songs: chords only for copyrighted songs.

## Install

- **Phone (Android/Chrome):** open the hosted page and tap **Install app** (or the browser menu, then *Install app*).
- **iPhone/iPad:** open it in Safari, tap Share, then **Add to Home Screen**.
- **Windows/Mac:** open the Claude artifact in the Claude desktop app and choose **Install app**,
  or use Chrome's install icon in the address bar on the hosted page.

The installed app works offline once it has loaded (the service worker caches it).

## What's inside

| File | What it does |
| --- | --- |
| `index.html` | Page shell |
| `styles.css` | All styling (light and dark) |
| `js/music.js` | Chord parsing, transposing, guitar shapes, piano voicings, SVG diagrams, audio (piano tone, plucked guitar, metronome) |
| `js/songs.js` | Starter library and categories |
| `js/lessons.js` | Guitar and piano courses |
| `sw.js`, `manifest.webmanifest`, `icon.svg`, `icons/` | Installable app and offline cache |
| `fonts/` | Mukta font (SIL OFL), bundled so nothing loads from third parties |
| `tests/` | `check.js` (data and theory checks) and `smoke.js` (browser test) |
| `js/app.js` | The app: songbook, song view, auto-scroll, Learn page, editor, sharing and recommendations |

## Songs

Songs are written in [ChordPro](https://www.chordpro.org/) style: put the chord in
square brackets right before the syllable where it changes.

```
{c: Verse 1}
[G]रेशम फिरिरी, रेशम फि[D]रिरी
{soc}
[G] [C] | [D] [G]
{eoc}
```

The editor also accepts chords written on the line above the lyrics (the format most
chord websites use) and converts them.

Each song has a `status`:

- `full`: lyrics and chords. Only for traditional or public-domain songs.
- `chords`: chord chart only. The lyrics are copyrighted, so people add their own.
- `wishlist`: details only, waiting for someone to add the chords.

**Capo:** when a song has a capo, write the chords as the shapes you finger and set
`key` to the key it sounds in. The song view has a **Capo shapes / Real chords** switch;
piano starts on real chords.

## Tests

```sh
node tests/check.js     # no dependencies
node tests/smoke.js     # needs Playwright installed
```

## Shared songbook and private progress

When it runs as a Claude artifact, the app uses the artifact's database:

- `songs/<id>`: the **shared songbook**. Everyone the owner gives Contributor access
  can add and edit songs.
- `favs/<key>`: **favourites by name**. Tap ☆ Favourite on a song, type your name once,
  and everyone can pick your name in the songbook to see your favourites.
- `data/users/<id>/profile`: each person's **private** plays, likes, lesson progress
  and practice minutes. These drive the "For you" suggestions.

Run as a plain web page, it stores everything in the browser's localStorage instead.
Use **Back up songs** and **Restore or import** to move songs between the two.
