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

  // ------------------------------------------------------------- type tester
  const PRESETS = {
    english: "Francesco Griffo of Bologna cut this exquisite, civilized italic for a pocket Petrarch completed on the seventh of July, MDIII. Type here to test it.",
    petrarch: "Come talhora al caldo tempo sole\nSimplicetta farfalla al lume auezza\nVolar ne gliocchi altrui per sua vaghezza;\nOnd’auen, ch’ella more, altri si dole:",
    latin: "Qui Graiis dedit Aldus, en Latinis dat nunc grammata scalpta dædalei Francisci manibus Bononiensis.",
    alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ\nabcdefghijklmnopqrstuvwxyz\nff ct ll st ss sp fa fe fi fo fu sa se si so su & æ œ ĳ ꝑ\n.,:;·!?¡¿‘’“”()-–—…",
  };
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
      });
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

  // ------------------------------------------------------------ request form
  // The form opens GitHub's new-issue page with a title and a body filled in; nothing is sent from here.
  const req = $("#request");
  if (req)
    req.addEventListener("submit", () => {
      const f = req.elements, kind = f.kind.value, what = f.what.value.trim(), text = f.text.value.trim();
      f.title.value = `${kind}: ${what || text.split("\n")[0].slice(0, 60)}`;
      f.body.value = `**Kind:** ${kind}\n**Concerns:** ${what || "(not given)"}\n\n${text}\n\n---\nSent from the Pandion Petrarca page, font version ${document.querySelector(".btn .ver")?.textContent.replace("version ", "") || ""}.`;
      // only title and body go in the address
      for (const n of ["kind", "what", "text"]) for (const e of req.querySelectorAll(`[name="${n}"]`)) e.disabled = true;
      setTimeout(() => { for (const e of req.querySelectorAll("[disabled]")) e.disabled = false; }, 0);
    });

  // ---------------------------------------------------------- character table
  const grid = $("#grid");
  if (!grid) return;
  const KIND = { fount: "A sort of the 1503 fount", derived: "Made from sorts of the fount", designed: "Designed: the fount has none" };
  const kb = (n) => Math.round(n / 1024) + " KB";

  fetch("data/glyphs.json")
    .then((r) => r.json())
    .then((font) => {
      for (const e of $$("[data-size]")) if (font.files[e.dataset.size]) e.textContent = kb(font.files[e.dataset.size]);
      for (const e of $$("[data-count]")) e.textContent = font[e.dataset.count];
      const counts = {};
      for (const g of font.list) counts[g.k] = (counts[g.k] || 0) + 1;
      for (const e of $$("[data-n]")) e.textContent = counts[e.dataset.n] || 0;

      // One box for every cell: the body of the type, wide enough for the widest sort.
      const top = font.ascender + 40, bottom = font.descender - 40, H = top - bottom, W = 1000;
      // A glyph is centered on its body, or on its ink where that runs past the body (the tail of Q, a combining mark).
      const reach = (g) => [Math.min(g.w ? 0 : g.b[0], g.b[0]), Math.max(g.w, g.b[2])];
      const center = (g, far) => (far ? (reach(g)[0] + reach(g)[1]) / 2 : g.w ? g.w / 2 : (g.b[0] + g.b[2]) / 2);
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
        const box = el("div", { class: "cells" });
        for (const g of font.list.filter((g) => g.s === sec.id)) {
          const span = Math.max(W, g.b[2] - g.b[0] + 80);
          const b = el("button", { type: "button", class: "g", "aria-pressed": "false", "aria-label": `${label(g)} (${g.n})`, title: g.n });
          const svg = el("svg", { viewBox: `${center(g) - span / 2} ${-top} ${span} ${H}`, "aria-hidden": "true" }, SVG);
          svg.append(el("path", { d: g.d, transform: "scale(1,-1)" }, SVG));
          b.append(svg, el("span", { class: "k " + g.k }));
          b.addEventListener("click", () => show(g, b, true));
          box.append(b);
          cells.push([g, b]);
        }
        grid.append(h, box);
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
        $("#d-kind").textContent = KIND[g.k];
        $("#d-note").textContent = g.t + ".";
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
