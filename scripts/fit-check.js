// colby-ecosystem: managed script — edit it in jmbish04/colby-ecosystem/templates/scripts/,
// never here. `pull-agents` overwrites this file.
//
// scripts/fit-check.js — does the page use the room it has? Measured, not judged by eye.
//
// Run this whole file in the page: the browser tool's JavaScript call, or the console. It
// changes nothing. Its last line is the verdict, which claude/hooks/ui_review_gate.py reads:
//
//   fit-check: N grids, N columns, N faults at WIDTHxHEIGHT
//
// Faults: a grid narrower than its page, a grid that scrolls inside a short box above empty
// space, an empty strip right of the last column, a short value in a very wide column, and
// text that is cut off. Run it at 1440 px and 2560 px wide, with real rows loaded.
//
//   node scripts/fit-check.js --self-check     the rules, on made-up measurements
(() => {
  const px = Math.round;
  const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;

  /** Measurements of one grid -> faults in plain words. Pure, so node can check it. */
  function judge(g) {
    const out = [];
    if (g.alone && g.width < g.room * 0.95)
      out.push(`the grid is ${px(g.width)} px wide and its page has ${px(g.room)} px. Remove the fixed or maximum width`);
    if (g.scrolls && g.below > 120)
      out.push(`rows scroll inside ${px(g.height)} px while ${px(g.below)} px below the grid is empty. Remove the fixed height: give the page column \`flex min-h-0 flex-1 flex-col\` and the grid \`min-h-0 flex-1\``);
    if (g.strip > Math.max(24, g.width * 0.03))
      out.push(`${px(g.strip)} px right of the last column is empty. Set \`meta: { fillWidth: true }\` on the title or description column`);
    const cols = g.columns.filter((c) => c.content > 0);
    const ratio = (c) => c.width / (c.content + c.pad);
    const longest = cols.reduce((a, c) => (c.content > (a?.content ?? 0) ? c : a), null);
    const starved = cols.some((c) => c.cut || c.lines > 2);
    const mid = median(cols.map(ratio));
    for (const c of cols) {
      const r = ratio(c);
      // Spare room has to go somewhere. It is a fault when another column needed it, or when
      // this column took far more than its share and is not the one with the long text.
      if (c !== longest && c.width - c.content - c.pad > 60 && r > 2 && (starved || r > mid * 2))
        out.push(`column "${c.name}" is ${px(c.width)} px wide and its longest value needs ${px(c.content + c.pad)} px. Set \`size\` near ${Math.ceil((c.content + c.pad + 8) / 10) * 10}`);
      if (c.cut) out.push(`column "${c.name}" cuts off its text in ${c.cut} of ${c.rows} rows. Wrap it: \`meta: { cellClassName: "whitespace-normal break-words" }\`, and remove \`truncate\` from the cell`);
    }
    return out;
  }

  const verdict = (grids, columns, faults, where) =>
    `fit-check: ${grids} grid${grids === 1 ? "" : "s"}, ${columns} column${columns === 1 ? "" : "s"}, ${faults} fault${faults === 1 ? "" : "s"} at ${where}`;

  if (typeof document === "undefined") {
    const col = (name, width, content, more) => ({ name, width, content, pad: 24, cut: 0, rows: 9, lines: 1, ...more });
    const grid = (more) => ({ alone: true, width: 1200, room: 1200, height: 800, below: 20, scrolls: true, strip: 0,
      columns: [col("id", 90, 50), col("title", 900, 600), col("created", 210, 150)], ...more });
    const expect = (g, ...words) => {
      const got = judge(g);
      if (got.length !== words.length || words.some((w, i) => !got[i].includes(w)))
        throw new Error(`expected [${words}] got ${JSON.stringify(got)}`);
    };
    expect(grid());
    expect(grid({ width: 700 }), "700 px wide");
    expect(grid({ width: 700, alone: false }));
    expect(grid({ height: 600, below: 500 }), "500 px below");
    expect(grid({ height: 200, below: 500, scrolls: false })); // few rows: a short grid is right
    expect(grid({ strip: 400 }), "fillWidth");
    expect(grid({ columns: [col("id", 400, 50), col("title", 300, 600, { cut: 4 })] }), '"id"', "4 of 9 rows");
    expect(grid({ columns: [col("id", 600, 50), col("title", 620, 560), col("status", 110, 70)] }), '"id"');
    // All short values on a wide page: nobody is starved and every column got the same share.
    expect(grid({ columns: [col("a", 400, 50), col("b", 400, 55), col("c", 400, 60)] }));
    expect(grid({ columns: [col("", 40, 0), col("title", 1160, 300)] }));
    console.log("ok: fit-check rules");
    return;
  }

  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== "hidden"; };
  const num = (v) => parseFloat(v) || 0;

  /** Width of the text and pictures in a cell, how many lines, and whether any of it is hidden. */
  function inside(cell) {
    const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    const rects = [];
    for (let n; (n = walk.nextNode()); ) {
      if (!n.data.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      if (!shown(n.parentElement)) continue; // text for screen readers sits in a 1 px box
      rects.push(...range.getClientRects());
    }
    const text = rects.length;
    for (const el of cell.querySelectorAll("img,svg,canvas,input,progress,[role=progressbar]")) if (shown(el)) rects.push(el.getBoundingClientRect());
    if (!rects.length) return { content: 0, lines: 0, cut: false };
    const left = Math.min(...rects.map((r) => r.left)), right = Math.max(...rects.map((r) => r.right));
    const boxes = [cell, ...cell.querySelectorAll("*")].filter((el) => !el.closest("svg") && shown(el) && el.textContent.trim());
    const cut = text > 0 && boxes.some((el) => {
      const s = getComputedStyle(el);
      const clips = (o) => o === "hidden" || o === "clip";
      return (clips(s.overflowX) && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) ||
        (clips(s.overflowY) && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0);
    });
    return { content: right - left, lines: new Set(rects.slice(0, text).map((r) => px(r.top / 8))).size, cut };
  }

  let page = [...document.querySelectorAll("main,[data-slot=sidebar-inset],[role=main]")].filter(shown).pop() ?? document.body;
  // ReUI's demo pages cap <main> itself (max-w-7xl), so <main> cannot say how much room there is.
  // Climb while the parent is wider and nothing stands beside this element, such as a sidebar.
  for (let el = page; el !== document.body; el = el.parentElement) {
    const up = el.parentElement, a = el.getBoundingClientRect();
    const beside = [...up.children].some((s) => {
      const r = s.getBoundingClientRect();
      return s !== el && shown(s) && r.width > 40 && (r.left >= a.right - 4 || r.right <= a.left + 4);
    });
    if (beside) break;
    if (up.getBoundingClientRect().width > a.width + 8) page = up;
  }
  const pageStyle = getComputedStyle(page), pageRect = page.getBoundingClientRect();
  const room = pageRect.width - num(pageStyle.paddingLeft) - num(pageStyle.paddingRight);

  const roots = [...document.querySelectorAll("[data-slot=data-grid],table,[role=grid]")]
    .filter((el) => shown(el) && !el.parentElement.closest("[data-slot=data-grid],table,[role=grid]"));
  const report = [];
  let columns = 0, faults = 0;
  for (const root of roots) {
    const table = root.matches("table") ? root : root.querySelector("table");
    if (!table) { report.push(`- a grid with no <table> was NOT measured (${root.tagName.toLowerCase()}.${String(root.className).slice(0, 40)})`); faults++; continue; }
    const box = root.getBoundingClientRect();
    let scroller = table.parentElement;
    while (scroller !== root.parentElement && scroller !== document.body && !/auto|scroll|hidden/.test(getComputedStyle(scroller).overflowX + getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const scrolls = [...root.querySelectorAll("*"), root, root.parentElement].some((el) =>
      el.contains(table) && /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 4);
    const others = [...page.querySelectorAll("*")].filter((el) => !el.contains(root) && !root.contains(el) && !el.children.length && shown(el)).map((el) => el.getBoundingClientRect());
    const beside = others.some((r) => r.bottom > box.top + 8 && r.top < box.bottom - 8 && (r.left >= box.right - 4 || r.right <= box.left + 4));
    const under = others.filter((r) => r.top >= box.bottom - 4).map((r) => r.bottom);
    const floor = Math.min(innerHeight, Math.max(pageRect.bottom, innerHeight));
    const heads = [...(table.tHead?.rows ?? [])].pop();
    const real = (c) => c.colSpan === 1 && c.getAttribute("aria-hidden") !== "true" && !/fill/.test(c.dataset.slot ?? "");
    const heading = heads ? [...heads.cells].filter(real) : [];
    const rows = [...table.tBodies].flatMap((b) => [...b.rows]).filter((r) => shown(r) && [...r.cells].filter(real).length === heading.length);
    const cols = heading.map((th, i) => {
      const s = getComputedStyle(rows[0] ? [...rows[0].cells].filter(real)[i] : th);
      const cells = rows.map((r) => inside([...r.cells].filter(real)[i]));
      return { name: th.textContent.trim() || `#${i + 1}`, width: th.getBoundingClientRect().width, pad: num(s.paddingLeft) + num(s.paddingRight),
        content: cells.some((c) => c.content) ? Math.max(inside(th).content, ...cells.map((c) => c.content)) : 0,
        lines: Math.max(0, ...cells.map((c) => c.lines)), cut: cells.filter((c) => c.cut).length, rows: rows.length };
    });
    columns += cols.length;
    const view = scroller.getBoundingClientRect();
    const end = Math.max(...heading.map((h) => h.getBoundingClientRect().right), box.left);
    const found = judge({ alone: !beside, width: box.width, room, height: view.height, scrolls,
      below: floor - num(pageStyle.paddingBottom) - Math.max(box.bottom, ...under), strip: heading.length ? view.right - end : 0, columns: cols });
    if (!rows.length) found.push("no rows were on the page, so no column was measured. Load real data and run this again");
    faults += found.length;
    report.push(...found.map((f) => `- ${f}`));
  }
  return [...report, verdict(roots.length, columns, faults, `${innerWidth}x${innerHeight}`)].join("\n");
})();
