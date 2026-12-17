# शिखर

A static site: no server, no login yet. Open `index.html` to use it.

**To edit:** open `edit.html` in Chrome or Edge, click "Open the shikhar folder", choose this folder, change anything, Save.
Every save keeps the old version in `backup/`. To put changes online, upload the folder again.

- `content/` lessons and `site.json` (site text, papers, marks, lesson order)
- `data/` made from `content/` by the editor, or by `python3 tools/build.py` after editing JSON by hand
- `iq.js` question generators, `app.js` pages, `app.css` design, `img/` and `fonts/`
- `tools/check.py content/*.json` finds broken questions

`data/l/<lesson>.js` is one file per lesson, so a members-only server can serve them later. Until then every lesson is public to
anyone who has the site address.

Photo: Singha Durbar western gate by Sergey Ashmarin, CC BY-SA 3.0, resized, one face blurred (keep the credit in the footer). Fonts: Mukta and Kalam, Open Font License.
