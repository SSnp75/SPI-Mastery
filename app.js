(function () {
  "use strict";

  // ---------- Topic rendering ----------
  const LEVEL_LABEL = { basic: "Basic", advanced: "Advanced", mastery: "Mastery" };
  const list = document.getElementById("topic-list");

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderTopics(level) {
    list.replaceChildren();
    TOPICS.filter((t) => t.level === level).forEach((topic, i) => {
      const card = el("article", "topic");

      const head = el("div", "topic-head");
      head.append(
        el("span", "topic-num", String(i + 1).padStart(2, "0")),
        el("span", "badge " + topic.level, LEVEL_LABEL[topic.level])
      );

      const title = el("h3", null, topic.title);
      const summary = el("p", null, topic.summary);

      const details = el("details");
      details.append(el("summary", null, "Show details"));

      const ul = el("ul");
      topic.points.forEach((p) => ul.append(el("li", null, p)));
      details.append(ul);

      if (topic.code) {
        const pre = el("pre", "code");
        pre.append(el("code", null, topic.code));
        details.append(pre);
      }
      if (topic.pitfall) {
        const pit = el("p", "pitfall");
        pit.append(el("strong", null, "Pitfall: "), document.createTextNode(topic.pitfall));
        details.append(pit);
      }

      card.append(head, title, summary, details);
      list.append(card);
    });
  }

  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      renderTopics(tab.dataset.level);
    });
  });
  renderTopics("basic");

  // ---------- Mode explorer ----------
  const MODES = {
    0: { cpol: 0, cpha: 0, use: "Most sensors and flash (CPOL 0, CPHA 0)" },
    1: { cpol: 0, cpha: 1, use: "Some ADCs and displays" },
    2: { cpol: 1, cpha: 0, use: "Some flash and sensors with idle-high clock" },
    3: { cpol: 1, cpha: 1, use: "Some displays and codecs" }
  };

  const SVGNS = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("waveform");

  function svgEl(tag, attrs, text) {
    const n = document.createElementNS(SVGNS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function drawMode(mode) {
    const { cpol, cpha, use } = MODES[mode];
    const X0 = 110, HALF = 36, EDGES = 12;   // 110 + 13 * 36 = 578, inside the 640-wide viewBox
    const CLK_HI = 40, CLK_LO = 80;       // clock lane levels
    const MOSI_HI = 130, MOSI_LO = 170;   // MOSI lane levels
    const idle = cpol;                    // clock idle level

    svg.replaceChildren();

    // Clock levels after each half-period boundary k (k = 0..EDGES-1)
    const levelAfter = [];
    let lvl = idle ? 1 : 0;
    for (let k = 0; k < EDGES; k++) {
      lvl = 1 - lvl;
      levelAfter.push(lvl);
    }

    // Edge k is a rising edge when the level after it is 1.
    // Sample edge: CPHA 0 uses the first edge (k=0), CPHA 1 the second (k=1). Shift is the other.
    const sampleEdge = cpha === 0 ? 0 : 1;
    const shiftEdge = cpha === 0 ? 1 : 0;

    const yOf = (level, hi, lo) => (level ? hi : lo);

    // Clock path
    // Hold the idle level for the first half-period, then edge k occurs at X0 + (k+1) * HALF.
    let d = "M " + X0 + " " + yOf(idle, CLK_HI, CLK_LO) + " L " + (X0 + HALF) + " " + yOf(idle, CLK_HI, CLK_LO);
    for (let k = 0; k < EDGES; k++) {
      const xEdge = X0 + (k + 1) * HALF;
      const yPrev = yOf(k === 0 ? idle : levelAfter[k - 1], CLK_HI, CLK_LO);
      const yNext = yOf(levelAfter[k], CLK_HI, CLK_LO);
      d += " L " + xEdge + " " + yPrev + " L " + xEdge + " " + yNext;
      d += " L " + (xEdge + HALF) + " " + yNext;
    }
    svg.append(svgEl("path", { d, class: "wave clk" }));
    svg.append(svgEl("text", { x: 10, y: CLK_HI + 5, class: "lbl" }, "SCLK"));

    // MOSI: a new bit value is placed at each shift edge (6 bits shown)
    const bits = [1, 0, 1, 1, 0, 0];
    let mosiLevel = bits[0];
    let md = "M " + X0 + " " + yOf(mosiLevel, MOSI_HI, MOSI_LO);
    let bitIdx = 0;
    for (let k = 0; k < EDGES; k++) {
      const xEdge = X0 + (k + 1) * HALF;
      md += " L " + xEdge + " " + yOf(mosiLevel, MOSI_HI, MOSI_LO);
      if (k % 2 === shiftEdge) {
        bitIdx = Math.min(bitIdx + 1, bits.length - 1);
        mosiLevel = bits[bitIdx];
        md += " L " + xEdge + " " + yOf(mosiLevel, MOSI_HI, MOSI_LO);
      }
    }
    svg.append(svgEl("path", { d: md, class: "wave dat" }));
    svg.append(svgEl("text", { x: 10, y: MOSI_HI + 5, class: "lbl" }, "MOSI"));

    // Edge markers: sample edges (rising or falling as the mode dictates) and shift edges
    for (let k = 0; k < 6; k++) {
      const xe = X0 + (k + 1) * HALF;
      const isSample = k === sampleEdge || k === sampleEdge + 2 || k === sampleEdge + 4;
      const isShift = k === shiftEdge || k === shiftEdge + 2 || k === shiftEdge + 4;
      if (isSample) {
        svg.append(svgEl("line", { x1: xe, y1: 22, x2: xe, y2: 195, class: "edge" }));
      }
      if (isShift && k === shiftEdge) {
        svg.append(svgEl("text", { x: xe + 4, y: 205, class: "edgelbl" }, "shift"));
      }
      if (isSample && k === sampleEdge) {
        svg.append(svgEl("text", { x: xe + 4, y: 18, class: "edgelbl" }, "sample"));
      }
    }

    // Facts panel
    const rising = (cond) => (cond ? "rising" : "falling");
    const shiftIsRising = cpha === 0 ? (idle === 1) : (idle === 0);
    const sampleIsRising = !shiftIsRising;
    document.getElementById("fact-idle").textContent = idle ? "High" : "Low";
    document.getElementById("fact-shift").textContent = rising(shiftIsRising) + " edge";
    document.getElementById("fact-sample").textContent = rising(sampleIsRising) + " edge";
    document.getElementById("fact-use").textContent = use;
  }

  const modeButtons = document.querySelectorAll(".mode-btn");
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => b.classList.toggle("active", b === btn));
      drawMode(Number(btn.dataset.mode));
    });
  });
  drawMode(0);

  // ---------- Clock calculator ----------
  // Round-trip path: the controller launches the clock at t=0, the peripheral answers
  // after tCO, MISO travels back (one trace delay), and the controller samples it at the
  // next edge. Minimum period: T >= tCO + 2 * tFlight + tSU + skew.
  const form = document.getElementById("calc-form");
  const result = document.getElementById("calc-result");

  function num(id) {
    const v = parseFloat(document.getElementById(id).value);
    return Number.isFinite(v) ? v : NaN;
  }

  function calculate(ev) {
    ev.preventDefault();
    const tco = num("tco"), tsu = num("tsu"), tflight = num("tflight");
    const tskew = num("tskew"), margin = num("margin");

    result.replaceChildren();
    if ([tco, tsu, tflight, tskew, margin].some((v) => Number.isNaN(v) || v < 0)) {
      result.append(el("p", "bad", "Enter zero or positive numbers in every field."));
      return;
    }

    const tMin = tco + 2 * tflight + tsu + tskew;       // ns
    const fMax = 1000 / tMin;                           // MHz
    const fSafe = fMax * (1 - margin / 100);            // MHz
    const tSafe = 1000 / fSafe;                         // ns

    result.append(
      el("div", "big", fSafe.toFixed(1) + " MHz recommended"),
      el("p", null, "Theoretical maximum: " + fMax.toFixed(1) + " MHz (minimum period " + tMin.toFixed(2) + " ns)."),
      el("p", null, "After a " + margin + " percent margin, the period is " + tSafe.toFixed(2) + " ns.")
    );

    if (fSafe <= 0) {
      result.append(el("p", "bad", "The margin is too large to leave any usable frequency."));
    }
  }

  form.addEventListener("submit", calculate);
  form.dispatchEvent(new Event("submit", { cancelable: true }));
})();
