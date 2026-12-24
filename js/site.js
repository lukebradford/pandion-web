// Pandion Petrarca: the type tester and the character table. No dependencies.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const SVG = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, ns) => {
    const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };

  // ------------------------------------------- the word space of 1503 in Safari
  // ss02 and ss14 give the word space a narrower glyph (116 units for the font's 160). WebKit paints every space at
  // the width of the font's own, whatever glyph a feature has put there, yet lays a line out with the narrow one: a
  // line of several words runs past the room it was given, and a word in a span of its own stands hard against the
  // word before it ("miodãno"). With any word-spacing set, WebKit lays a line out as it paints it. So where a browser
  // paints the wide space, the difference is measured here and put in --space-1503, which the stylesheet gives as
  // word-spacing to text set with those features. In other browsers nothing is set and nothing changes.
  let wideSpace = 0;      // em by which this browser paints the word space of 1503 too wide
  const measured = !(document.fonts && document.fonts.load) ? Promise.resolve() : document.fonts.load('italic 1em "Pandion Petrarca"').then((f) => {
    if (!f.length) return;
    const probe = el("span", { class: "pt", style: "position:absolute;visibility:hidden;white-space:pre;font-size:100px;font-feature-settings:'ss02'" });
    probe.textContent = "o o o o o";
    document.body.append(probe);
    const at = (i) => {
      const r = document.createRange();
      r.setStart(probe.firstChild, i);
      r.setEnd(probe.firstChild, i + 1);
      return r.getBoundingClientRect();
    };
    // Where the last o is painted, against where the line has room for it, over four spaces at 100 px.
    const drift = at(8).left - (probe.getBoundingClientRect().right - at(0).width);
    probe.remove();
    if (!(drift > 4)) return;
    wideSpace = Math.round(drift * 2.5) / 1000;
    document.documentElement.style.setProperty("--space-1503", -wideSpace + "em");
  }).catch(() => {});

  // ------------------------------------------------------------- type tester
  // The alphabet is as typed, so st and ij in the row of small letters are the ligatures the font sets unasked, and
  // the qu that ends the third row becomes the qu sort when its pill (ss08) is on.
  // The Petrarch is four verses of the Triumph of Time as the book has them (leaf et1r, page 381 of the scan); the
  // Latin is four of the Aeneid (XI 15-18) with a capital at the head of each verse, & for et and æ for ae. Of the
  // runs of four verses that were tried (the 141 pages of the book that were read; all of Virgil) these are the ones
  // on which the greatest number of the pills below do something: fourteen of the fifteen. No verse has a hyphen
  // for the last, the level hyphen.
  const PRESETS = {
    english: "Francesco Griffo of Bologna cut this exquisite, civilized italic for a pocket Petrarch completed on the seventh of July, MDIII. Type here to test it.",
    petrarch: "Qu’i miseri mortali alzan la testa;\nEt nessun sa,quanto si uiua,o moia.\nVeggio la fuga del mio viuer presta,\nAnzi di tutti,& nel fuggir del sole",
    latin: "Quod superest; hæc sunt spolia & de rege superbo\nPrimitiæ manibusque meis Mezentius hic est.\nNunc iter ad regem nobis murosque Latinos.\nArma parate, animis & spe præsumite bellum,",
    alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ\nabcdefghijklmnopqrstuvwxyz\nff ct ll ſt ſſ ſp fa fe fi fo fu ſa ſe ſi ſo ſu æ œ ĳ ꝑ qu\n&.,:;·!?¡¿‘’“”()-–—…",
  };
  // Text of the period is shown as the book would set it; the rest as the font types it.
  const PERIOD = ["petrarch", "latin"];
  const stage = $("#stage");
  if (stage) {
    const size = $("#t-size"), lead = $("#t-lead"), css = $("#t-css");
    stage.textContent = PRESETS.english;
    // Once Petrarca is here, a character it lacks shows as a box, not in another typeface.
    if (document.fonts && document.fonts.load)
      document.fonts.load('italic 1em "Pandion Petrarca"').then((f) => { if (f.length) stage.classList.add("strict"); });
    const fit = () => {
      stage.style.fontSize = size.value + "px";
      stage.style.lineHeight = (lead.value / 100).toFixed(2);
      $("#t-size-o").textContent = size.value;
      $("#t-lead-o").textContent = (lead.value / 100).toFixed(2);
    };
    if (window.innerWidth < 640) size.value = 34;
    size.addEventListener("input", fit);
    lead.addEventListener("input", fit);
    fit();

    const features = () => {
      const parts = [];
      for (const chip of $$(".chip[aria-pressed='true']"))
        for (const f of chip.dataset.feat.split(",")) {
          const [tag, value = "1"] = f.split("=");
          parts.push(value === "1" ? `"${tag}"` : `"${tag}" ${value}`);
        }
      const value = parts.length ? parts.join(", ") : "normal";
      stage.style.fontFeatureSettings = value;
      stage.style.wordSpacing = wideSpace && /"ss(02|14)"/.test(value) ? -wideSpace + "em" : "";
      css.textContent = `font-feature-settings: ${value};`;
    };
    for (const chip of $$(".chip"))
      chip.addEventListener("click", () => {
        chip.setAttribute("aria-pressed", chip.getAttribute("aria-pressed") !== "true");
        features();
      });
    for (const b of $$("[data-preset]"))
      b.addEventListener("click", () => {
        stage.textContent = PRESETS[b.dataset.preset];
        for (const o of $$("[data-preset]")) o.setAttribute("aria-pressed", o === b);
        $(".chip[data-feat='ss14']").setAttribute("aria-pressed", PERIOD.includes(b.dataset.preset));
        features();
      });
    measured.then(features);
    // Pasted text comes in plain, so that the tester shows this font and nothing else.
    stage.addEventListener("paste", (e) => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData("text/plain");
      const sel = window.getSelection();
      if (!sel.rangeCount) return;
      sel.deleteFromDocument();
      sel.getRangeAt(0).insertNode(document.createTextNode(text));
      sel.collapseToEnd();
    });
  }

  // -------------------------------------------------------------- copy button
  for (const b of $$("[data-copy]"))
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText($(b.dataset.copy).textContent);
        b.textContent = "Copied";
      } catch {
        b.textContent = "Select and copy";
      }
      setTimeout(() => (b.textContent = "Copy"), 1600);
    });

  // ---------------------------------------------------------- character table
  const grid = $("#grid");
  if (!grid) return;
  const kb = (n) => Math.round(n / 1024) + " KB";

  fetch("data/glyphs.json")
    .then((r) => r.json())
    .then((font) => {
      for (const e of $$("[data-size]")) if (font.files[e.dataset.size]) e.textContent = kb(font.files[e.dataset.size]);
      for (const e of $$("[data-count]")) e.textContent = font[e.dataset.count];
      const counts = {};
      for (const g of font.list) counts[g.k] = (counts[g.k] || 0) + 1;
      for (const e of $$("[data-n]")) e.textContent = counts[e.dataset.n] || 0;

      // One scale for every cell: the body of the type from top to bottom. A cell shows as much to either side as its
      // shape allows (the capitals and the ligatures have wider ones: site.css).
      const top = font.ascender + 40, bottom = font.descender - 40, H = top - bottom, W = 1000;
      // A glyph is centered on its body. In a cell it is centered on its ink where that would otherwise run out of the
      // cell (the tail of Q); in the large view on body and ink together (the tail of Q, a combining mark).
      const reach = (g) => [Math.min(g.w ? 0 : g.b[0], g.b[0]), Math.max(g.w, g.b[2])];
      const center = (g, far) => (far ? (reach(g)[0] + reach(g)[1]) / 2 : g.w ? g.w / 2 : (g.b[0] + g.b[2]) / 2);
      const inCell = (g, view) => (Math.max(center(g) - g.b[0], g.b[2] - center(g)) > view / 2 - 30 ? (g.b[0] + g.b[2]) / 2 : center(g));
      const label = (g) => {
        if (!g.u.length) return g.n;
        const ch = String.fromCodePoint(g.u[0]);
        return /\p{M}/u.test(ch) ? "◌" + ch : ch;
      };
      const cells = [];
      grid.textContent = "";
      for (const sec of font.sections) {
        const h = el("h3", { class: "label" });
        h.textContent = sec.title;
        const box = el("div", { class: "cells " + sec.id });
        const made = [];
        for (const g of font.list.filter((g) => g.s === sec.id)) {
          const b = el("button", { type: "button", class: "g", "aria-pressed": "false", "aria-label": `${label(g)} (${g.n})`, title: g.n });
          const svg = el("svg", { "aria-hidden": "true" }, SVG);
          svg.append(el("path", { d: g.d, transform: "scale(1,-1)" }, SVG));
          b.append(svg, el("span", { class: "k " + g.k }));
          b.addEventListener("click", () => show(g, b, true));
          box.append(b);
          made.push([g, svg]);
          cells.push([g, b]);
        }
        grid.append(h, box);
        // The width a cell of this section shows, in the units of the font, from the shape the stylesheet gives it.
        const shape = box.firstElementChild.getBoundingClientRect();
        const view = shape.height ? (H * shape.width) / shape.height : W;
        for (const [g, svg] of made) svg.setAttribute("viewBox", `${inCell(g, view) - view / 2} ${-top} ${view} ${H}`);
      }

      // An origin line names letters ("o with a designed accent", "Designed, based on i and ij ligature", "based on
      // long s and s"). A small letter or sort named so is in italic, as everywhere on the page: the letter a line
      // begins with before "with", and each one after "based on".
      const SORTS = /^(\p{Ll}|ij|ff|ll|ct|st|qu|f[aeiou])$/u;
      function origin(where, text) {
        where.textContent = "";
        const start = /^(\p{Ll})( with .*)$/u.exec(text), after = /^(.*\bbased on )(.*)$/u.exec(text);
        const letter = (t) => {
          const i = el("i");
          i.textContent = t;
          return i;
        };
        if (start) where.append(letter(start[1]), start[2]);
        else if (after) {
          where.append(after[1]);
          for (const word of after[2].split(/(\s+)/)) where.append(SORTS.test(word) ? letter(word) : word);
        } else where.textContent = text;
      }

      // The glyph large, on the lines of the type, between the edges of its body.
      const detail = $("#detail"), dsvg = $("#d-svg");
      const lines = [["ascender", font.ascender], ["capitals", font.capHeight], ["x-height", font.xHeight], ["baseline", 0], ["descender", font.descender]];
      let current = null;
      function show(g, button, user) {
        if (current) current.setAttribute("aria-pressed", "false");
        current = button;
        button.setAttribute("aria-pressed", "true");
        const span = Math.max(1150, reach(g)[1] - reach(g)[0] + 240), x0 = center(g, true) - span / 2;
        dsvg.setAttribute("viewBox", `${x0} ${-top - 30} ${span} ${H + 60}`);
        dsvg.setAttribute("aria-label", `The glyph ${g.n}`);
        dsvg.textContent = "";
        for (const [name, y] of lines) {
          dsvg.append(el("line", { class: "ml", x1: x0, x2: x0 + span, y1: -y, y2: -y }, SVG));
          const t = el("text", { class: "mt", x: x0 + 14, y: -y - 9, "font-size": 30 }, SVG);
          t.textContent = name;
          dsvg.append(t);
        }
        if (g.w) for (const x of [0, g.w]) dsvg.append(el("line", { class: "mb", x1: x, x2: x, y1: -top - 30, y2: -bottom + 30 }, SVG));
        dsvg.append(el("path", { class: "gp", d: g.d, transform: "scale(1,-1)" }, SVG));
        const name = $("#d-name");
        name.textContent = g.u.length ? label(g) + " " : "";
        const small = el("small");
        small.textContent = g.n;
        name.append(small);
        $("#d-uni").textContent = g.u.length ? g.u.map((u) => "U+" + u.toString(16).toUpperCase().padStart(4, "0")).join(", ") : "none: reached by a feature";
        $("#d-w").textContent = g.w ? `${g.w} units of 1,000` : "0 (a combining mark)";
        origin($("#d-kind"), g.t);           // its origin in one line, as release.py words it
        detail.hidden = false;
        if (user) detail.dataset.open = "1";
      }
      $(".x", detail).addEventListener("click", () => {
        detail.hidden = true;
        if (current) current.setAttribute("aria-pressed", "false");
      });
      const narrow = window.matchMedia("(max-width: 56rem)");
      const first = cells.find(([g]) => g.n === "longs_t") || cells[0];
      if (!narrow.matches) show(first[0], first[1], false);

      for (const b of $$(".legend button"))
        b.addEventListener("click", () => {
          for (const o of $$(".legend button")) o.setAttribute("aria-pressed", o === b);
          for (const [g, cell] of cells) cell.classList.toggle("dim", b.dataset.kind !== "all" && g.k !== b.dataset.kind);
        });
    })
    .catch(() => {
      grid.textContent = "The character table could not be loaded.";
    });
})();
