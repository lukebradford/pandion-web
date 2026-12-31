# Pandion Petrarca

The website that distributes Pandion Petrarca, a digital restoration of the italic cut by
Francesco Griffo for Gershom Soncino and first used in the Petrarch printed at Fano in 1503.

<https://lukebradford.github.io/pandion-web/>

[![The word Petrarca set large in the typeface, over the line: Griffo’s italic of MDIII, drawn again from the page.](og.png)](https://lukebradford.github.io/pandion-web/)

To download the font: <https://lukebradford.github.io/pandion-web/#download>.

A static site: `index.html`, `css/`, `js/`, and the files it serves. No build step, no
dependencies, no requests to other hosts.

| | |
|---|---|
| `fonts/PandionPetrarca-Italic.{otf,ttf,woff2}` | the font, version 3.040 |
| `download/PandionPetrarca-3.04.zip` | the three files, the license and a short guide |
| `data/glyphs.json` | every glyph (outline, width, origin) for the character table |
| `fonts/site/` | EB Garamond, subset, for the page's small print |
| `og.png` | the card a link to the page is shown with, set in the font; `release.py` draws it again at each release |
| `og-square.png` | the same card in the middle of a square of its paper, which the page names as its picture (`og:image`, structured data): a search engine cuts the picture to a square thumbnail, and of `og.png` alone it kept the middle of the word; `release.py` draws it with the card |
| `sitemap.xml` | the page's address and the date it last changed, for search engines (submitted in Google Search Console and Bing Webmaster Tools on 23 December 2026; `release.py` sets the date at each release) |
| `524647eaa654bbd3b41aaa5f12021a34.txt`, `.github/workflows/indexnow.yml` | the IndexNow key, and the step that tells Bing, Yandex, Naver, Seznam and Yep after each push that the page has changed |
| `googlefae8f42f52db9f99.html` | proves to Google Search Console that the site is ours; Google reads it again from time to time, so it stays (Bing Webmaster Tools reads the `msvalidate.01` tag in the head of `index.html` the same way) |

To look at it locally: `python3 -m http.server` in this folder, then <http://localhost:8000>.

## License

The font is under the SIL Open Font License 1.1 (`OFL.txt`). EB Garamond (`fonts/site/`)
is under the same license (`fonts/site/OFL-EBGaramond.txt`); the files here are the
regular and italic at weight 400, subset to Latin with `pyftsubset`.
