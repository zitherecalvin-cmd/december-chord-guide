# December

The December set: 19 songs, in one page — **`chord_guide_december.html`**.

Same layout and features as the November guide: transpose and key picker,
BPM-synced auto-scroll with fine-tune, pause on hover, stop at the end of
each song, Top button, print styles, phone/tablet drawer.

| File | What it is |
| --- | --- |
| `chord_guide_december.html` | Interactive chord guide (open from disk or on a phone/tablet) |
| `index.html` | Forwards to the chord guide (so the GitHub Pages site root opens it) |
| `songs-data-december.js` | Song data — single source of truth for the page and the Markdown |
| `December.md` | Markdown chart, generated from the song data |
| `build-markdown-december.js` | `node build-markdown-december.js` regenerates `December.md` |
| `transpose.js` / `test_transpose.js` | Transpose engine and its tests (`node test_transpose.js`), copied from `NOVEMBER/` |
| `_work/` | `node _work/assemble-december.js` rebuilds `songs-data-december.js` from the earlier sets' data and the new sheets (`_work/new-songs.js`) |
| `*.docx` | Source chord sheets for the new songs (The Best, Banyo Queen, Huling Sayaw, Sige); kept in this folder only, not in the git repo |

After editing `songs-data-december.js`, run `node build-markdown-december.js`
to refresh the Markdown; the HTML page reads the data file directly.
Re-running `_work/assemble-december.js` overwrites `songs-data-december.js`.

Online: https://zitherecalvin-cmd.github.io/december-chord-guide/
