// The "bench": a sticky workbench beside the Circuits modules. The ESP32 never
// changes (drawn at real size: 1 SVG unit = 1 mm, so on a normal display it is
// about as big as the real board). What changes with the day in view is the
// breadboard (it gets longer as the projects grow) and what is plugged in.
//
// Holes in the same five-hole contact strip are connected; hover a strip to
// see it. Scenes:  P power rails | 1 four LEDs | 2 button + red/green |
// 3 soil sensor | 4 flood alert prototype | 5 showcase demo
(function () {
  var host = document.getElementById("bench");
  var list = document.getElementById("pcb");
  if (!host || !list) return;

  var PITCH = 2.54;
  var TOP = 14; // headroom above the board for the USB cable and switch
  var VIEW_W = 79;
  var VIEW_H = 156; // board is always the same length

  function y(s) { return 9 + s * PITCH; }
  var XC = { a: 24.0, b: 26.54, c: 29.08, d: 31.62, e: 34.16, f: 41.78, g: 44.32, h: 46.86, i: 49.4, j: 51.94 };
  var LP = 15.5, LG = 18.0, RP = 57.2, RG = 59.7;

  var RED = "#e04a3a", YEL = "#f2b705", GRN = "#3fae49", BLU = "#3b82f6";
  var PIN_L = ["3V3", "GND", "D15", "D2", "D4", "RX2", "TX2", "D5", "D18", "D19", "D21", "RX0", "TX0", "D22", "D23"];
  var PIN_R = ["VIN", "GND", "D13", "D12", "D14", "D27", "D26", "D25", "D33", "D32", "D35", "D34", "VN", "VP", "EN"];
  function pinStrip(name) { return PIN_L.indexOf(name) + 1; } // strip number of a left-side pin

  var BOARD_N = 56; // the breadboard never moves or changes size
  var DAYS = {
    P: { title: "Day P" },
    1: { title: "Day 1" },
    2: { title: "Day 2" },
    3: { title: "Day 3" },
    4: { title: "Day 4" },
    5: { title: "Day 5" },
  };


  // ---------- drawing helpers (all in millimetres) ----------
  function wire(x1, y1, x2, y2, color, bulge, id) {
    var d = bulge
      ? "M" + x1 + "," + y1 + " C" + (x1 - bulge) + "," + y1 + " " + (x2 - bulge) + "," + y2 + " " + x2 + "," + y2
      : "M" + x1 + "," + y1 + " L" + x2 + "," + y2;
    return (
      '<g class="bn-wire" style="--wc:' + color + '"' + (id ? ' data-id="' + id + '"' : "") + ">" +
      '<path class="bn-wire-base" d="' + d + '"/>' +
      '<path class="bn-wire-flow" d="' + d + '"/>' +
      '<circle cx="' + x1 + '" cy="' + y1 + '" r="0.75"/><circle cx="' + x2 + '" cy="' + y2 + '" r="0.75"/>' +
      "</g>"
    );
  }

  function resistor(x, y1, y2) {
    var ym = (y1 + y2) / 2;
    return (
      '<path class="bn-lead" d="M' + x + "," + y1 + " V" + y2 + '"/>' +
      '<rect class="bn-res" x="' + (x - 1.15) + '" y="' + (ym - 3.1) + '" width="2.3" height="6.2" rx="0.8"/>' +
      '<rect class="bn-band" x="' + (x - 1.15) + '" y="' + (ym - 2) + '" width="2.3" height="0.55"/>' +
      '<rect class="bn-band" x="' + (x - 1.15) + '" y="' + (ym - 0.8) + '" width="2.3" height="0.55"/>' +
      '<rect class="bn-band" x="' + (x - 1.15) + '" y="' + (ym + 0.4) + '" width="2.3" height="0.55"/>'
    );
  }

  function led(x, y1, y2, color, id) {
    var ym = (y1 + y2) / 2;
    return (
      '<g class="bn-led" data-id="' + id + '" style="--lc:' + color + '">' +
      '<path class="bn-lead" d="M' + x + "," + y1 + " V" + (ym - 1) + " M" + x + "," + y2 + " V" + (ym + 1) + '"/>' +
      '<circle class="bn-halo" cx="' + x + '" cy="' + ym + '" r="6.5"/>' +
      '<circle class="bn-led-body" cx="' + x + '" cy="' + ym + '" r="2.55"/>' +
      '<circle class="bn-led-shine" cx="' + (x - 0.8) + '" cy="' + (ym - 0.8) + '" r="0.7"/>' +
      "</g>"
    );
  }

  // GPIO -> strip S -> resistor -> LED -> strip S+5 -> GND rail, all on one block
  function ledCircuit(pin, S, color, id) {
    var yp = y(pinStrip(pin));
    var x1 = XC.a;
    var bulge = 5 + (S % 5);
    return (
      wire(x1, yp, x1, y(S), color, bulge, id + "-g") +
      resistor(XC.c, y(S), y(S + 4)) +
      led(XC.d, y(S + 4), y(S + 5), color, id) +
      wire(x1, y(S + 5), LG, y(S + 5), "#3b82f6", 0, id + "-c")
    );
  }

  function holesPath(n) {
    var d = "";
    for (var s = 0; s < n; s++) {
      var yy = y(s);
      ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"].forEach(function (c) {
        d += "M" + (XC[c] - 0.45) + "," + (yy - 0.45) + "h0.9v0.9h-0.9z";
      });
      if (s % 6 !== 5) {
        [LP, LG, RP, RG].forEach(function (rx) {
          d += "M" + (rx - 0.45) + "," + (yy - 0.45) + "h0.9v0.9h-0.9z";
        });
      }
    }
    return d;
  }

  function boardSvg() {
    var maxN = BOARD_N;
    var yEnd = y(maxN) + 2;
    var labels = "";
    ["a", "b", "c", "d", "e"].forEach(function (c) {
      labels += '<text x="' + XC[c] + '" y="7.8" text-anchor="middle">' + c + "</text>";
    });
    ["f", "g", "h", "i", "j"].forEach(function (c) {
      labels += '<text x="' + XC[c] + '" y="7.8" text-anchor="middle">' + c + "</text>";
    });
    for (var s = 0; s < maxN; s += 5) {
      labels += '<text x="21" y="' + (y(s) + 0.5) + '" text-anchor="middle">' + (s + 1) + "</text>";
    }
    var strips = "";
    for (var t = 0; t < maxN; t++) {
      strips +=
        '<rect class="bn-strip" data-s="' + t + '" data-side="l" x="22.9" y="' + (y(t) - 1.27) + '" width="12.4" height="2.54"/>' +
        '<rect class="bn-strip" data-s="' + t + '" data-side="r" x="40.6" y="' + (y(t) - 1.27) + '" width="12.4" height="2.54"/>';
    }
    return (
      '<g id="bn-board">' +
      '<clipPath id="bn-clip"><rect id="bn-clip-rect" x="0" y="0" width="' + VIEW_W + '" height="' + (y(BOARD_N) + 2) + '"/></clipPath>' +
      '<g clip-path="url(#bn-clip)">' +
      '<rect class="bn-bb" x="12" y="6" width="52.5" height="' + (yEnd - 6) + '" rx="1.6"/>' +
      '<rect class="bn-trench" x="36.7" y="6" width="2.5" height="' + (yEnd - 6) + '"/>' +
      '<path class="bn-rail-line bn-rail-p" d="M14.1,8 V' + (yEnd - 1) + " M56.1,8 V" + (yEnd - 1) + '"/>' +
      '<path class="bn-rail-line bn-rail-g" d="M19.4,8 V' + (yEnd - 1) + " M61,8 V" + (yEnd - 1) + '"/>' +
      '<path class="bn-holes" d="' + holesPath(maxN) + '"/>' +
      '<g class="bn-labels">' + labels + "</g>" +
      strips +
      "</g></g>"
    );
  }

  function espSvg() {
    var pins = "";
    PIN_L.forEach(function (name, i) {
      var py = y(i + 1);
      var big = /^(3V3|GND|D4|D5|D18|D19|D21)$/.test(name);
      pins +=
        '<circle class="bn-pad" cx="' + XC.b + '" cy="' + py + '" r="0.6"/>' +
        '<text class="bn-pin' + (big ? " bn-pin-big" : "") + '" x="' + (XC.b + 1.3) + '" y="' + (py + 0.5) + '">' + name + "</text>";
    });
    PIN_R.forEach(function (name, i) {
      var py = y(i + 1);
      pins +=
        '<circle class="bn-pad" cx="' + XC.i + '" cy="' + py + '" r="0.6"/>' +
        '<text class="bn-pin" x="' + (XC.i - 1.3) + '" y="' + (py + 0.5) + '" text-anchor="end">' + name + "</text>";
    });
    return (
      '<g id="bn-esp">' +
      '<rect class="bn-esp-body" x="23.97" y="3" width="28" height="51" rx="1.3"/>' +
      '<rect class="bn-usb" x="34.97" y="0.4" width="6" height="5"/>' +
      '<rect class="bn-shield" x="32.2" y="31" width="11.5" height="15" rx="0.5"/>' +
      '<text class="bn-esp-name" x="37.97" y="40" text-anchor="middle">ESP32</text>' +
      '<path class="bn-ant" d="M30,47.5 h16 M30,47.5 v2 h4 v-2 M34,49.5 h4 M38,49.5 v-2 h4 v2 h4"/>' +
      '<rect class="bn-esp-btn" x="26" y="6" width="3" height="3" rx="0.5"/>' +
      '<rect class="bn-esp-btn" x="47" y="6" width="3" height="3" rx="0.5"/>' +
      '<circle id="bn-pwr-led" class="bn-pwr-led" cx="37.97" cy="9" r="0.8"/>' +
      pins +
      "</g>"
    );
  }

  function usbSvg() {
    return (
      '<g id="bn-usb">' +
      '<path class="bn-cable" d="M37.97,0.4 V-' + TOP + '"/>' +
      '<g id="bn-switch" class="bn-switch" role="switch" aria-checked="true" tabindex="0" aria-label="USB power switch for the ESP32">' +
      '<rect x="31" y="-12.5" width="14" height="8" fill="transparent"/>' +
      '<rect class="bn-sw-track" x="33" y="-10.5" width="9" height="4.6" rx="2.3"/>' +
      '<circle class="bn-sw-knob" cx="39.7" cy="-8.2" r="1.7"/>' +
      '<text class="bn-sw-label" x="44" y="-7">USB</text>' +
      "</g></g>"
    );
  }

  // 3V3 -> (+) rail and GND -> (-) rail: always the first step
  function railWires() {
    return (
      wire(XC.a, y(pinStrip("3V3")), LP, y(pinStrip("3V3")), RED, 0, "w-pwr") +
      wire(XC.a, y(pinStrip("GND")), LG, y(pinStrip("GND")), BLU, 0, "w-gnd")
    );
  }

  function tactButton(sTop, id) {
    var x1 = XC.b, x2 = XC.d;
    var y1 = y(sTop), y2 = y(sTop + 2);
    return (
      '<g class="bn-button" id="' + id + '" tabindex="0" role="button" aria-label="Push button">' +
      '<rect x="24.5" y="' + (y1 - 3) + '" width="13" height="' + (y2 - y1 + 6) + '" fill="transparent"/>' +
      '<g class="bn-btn-legs"><path d="M' + x1 + "," + y1 + " v0 M" + x2 + "," + y1 + " v0 M" + x1 + "," + y2 + " v0 M" + x2 + "," + y2 + ' v0"/></g>' +
      '<rect class="bn-btn-body" x="' + (x1 - 0.2) + '" y="' + (y1 - 0.2) + '" width="' + (x2 - x1 + 0.4) + '" height="' + (y2 - y1 + 0.4) + '" rx="0.8"/>' +
      '<circle class="bn-btn-cap" cx="' + ((x1 + x2) / 2) + '" cy="' + ((y1 + y2) / 2) + '" r="1.9"/>' +
      "</g>"
    );
  }

  // The sensors (soil probe + glass, DHT11) live in the module text on the left;
  // this is the same drawing, used for each [data-kit] placeholder there.
  function kitSvg() {
    return (
      '<svg class="bn-kit" viewBox="0 -10 74 66" role="img" aria-label="Soil moisture probe in a glass of water, and a DHT11 temperature sensor">' +
      '<g class="bn-soil" transform="translate(12,2)">' +
      '<rect class="bn-glass" x="-1" y="22" width="17" height="30" rx="1.5"/>' +
      '<rect class="bn-water" x="-0.2" y="32" width="15.4" height="19" rx="1"/>' +
      '<g class="bn-probe">' +
      '<rect class="bn-pcb-blue" x="-10" y="-2" width="11" height="14" rx="1"/>' +
      '<circle class="bn-pot" cx="-4.5" cy="2" r="1.6"/>' +
      '<rect class="bn-probe-pcb" x="2" y="0" width="13" height="36" rx="1.2"/>' +
      '<path class="bn-probe-trace" d="M5.2,3 V34 M8.5,3 V34 M11.8,3 V34"/>' +
      '<circle class="bn-kit-pin" data-pin="soil-sig" style="--wc:#8a6bd1" cx="5.2" cy="0" r="1"/>' +
      '<circle class="bn-kit-pin" data-pin="soil-pwr" style="--wc:#d8392b" cx="8.5" cy="0" r="1"/>' +
      '<circle class="bn-kit-pin" data-pin="soil-gnd" style="--wc:#3b82f6" cx="11.8" cy="0" r="1"/>' +
      "</g></g>" +
      '<g class="bn-dht" transform="translate(48,6)">' +
      '<rect class="bn-pcb-dht" x="0" y="0" width="12" height="14" rx="1"/>' +
      '<rect class="bn-dht-body" x="1.5" y="1.2" width="9" height="9" rx="0.6"/>' +
      '<path class="bn-dht-grid" d="M3,2.5 V9.5 M5,2.5 V9.5 M7,2.5 V9.5 M9,2.5 V9.5"/>' +
      '<circle class="bn-kit-pin" data-pin="dht-sig" style="--wc:#2a9d8f" cx="12" cy="3" r="1"/>' +
      '<circle class="bn-kit-pin" data-pin="dht-pwr" style="--wc:#d8392b" cx="12" cy="7" r="1"/>' +
      '<circle class="bn-kit-pin" data-pin="dht-gnd" style="--wc:#3b82f6" cx="12" cy="11" r="1"/>' +
      '<text class="bn-temp" x="6" y="19" text-anchor="middle">24.0\u00b0C</text>' +
      "</g></svg>"
    );
  }

  // ---------- scenes ----------
  function sceneParts(day, endY) {
    var parts = railWires();
    if (day === "P") {
      return parts;
    }
    if (day === "1") {
      parts += ledCircuit("D5", 21, RED, "L0") + ledCircuit("D18", 28, YEL, "L1") +
        ledCircuit("D19", 35, GRN, "L2") + ledCircuit("D21", 42, BLU, "L3");
      return parts;
    }
    if (day === "2") {
      // button between D4 and GND; red LED on D5, green LED on D21
      parts += wire(XC.a, y(pinStrip("D4")), XC.a, y(21), "#8a6bd1", 5, "b-sig") +
        wire(XC.a, y(23), LG, y(23), "#3b82f6", 0, "b-gnd") +
        tactButton(21, "bn-btn") +
        ledCircuit("D5", 27, RED, "L0") + ledCircuit("D21", 34, GRN, "L1");
      return parts;
    }
    if (day === "3") {
      parts += ledCircuit("D5", 21, RED, "L0");
      return parts;
    }
    // days 4 and 5: the chosen prompt's prototype
    if (problem === "flood") {
      parts += ledCircuit("D21", 21, GRN, "L0") + ledCircuit("D19", 28, YEL, "L1") + ledCircuit("D5", 35, RED, "L2");
    } else {
      // bank door / school-zone signal: a button on D4 and red, yellow, green LEDs
      parts += wire(XC.a, y(pinStrip("D4")), XC.a, y(21), "#8a6bd1", 5, "b-sig") +
        wire(XC.a, y(23), LG, y(23), "#3b82f6", 0, "b-gnd") +
        tactButton(21, "bn-btn") +
        ledCircuit("D5", 27, RED, "L0") + ledCircuit("D19", 34, YEL, "L1") + ledCircuit("D21", 41, GRN, "L2");
    }
    if (day === "5") {
      parts +=
        '<g class="bn-ribbon" transform="translate(66,' + (endY - 24) + ')">' +
        '<circle r="5" cx="0" cy="0"/><circle r="2.6" cx="0" cy="0" class="bn-ribbon-in"/>' +
        '<path d="M-3,4 L-4.5,12 L0,9.5 L4.5,12 L3,4" class="bn-ribbon-tail"/></g>';
    }
    return parts;
  }

  // ---------- state + simulation ----------
  var svg, esp, partsG, clipRect, statusEl, titleEl, controlsEl;
  var cur = null;
  var powered = true;
  var wet = false;
  var temp = 24;
  var btnDown = false;
  var toggle = true;
  var phase = "sleep";
  var nextPoll = 0;
  var chaseStart = performance.now();
  var problem = "bank"; // which Day 4 prompt is being built: bank | school | flood
  var timers = [];
  var prevDown = false;
  var kp = { phase: "idle", until: 0, count: 0 };

  function q(id) { return svg.querySelector('[data-id="' + id + '"]'); }
  function setOn(id, on) {
    var el = q(id);
    if (el) el.classList.toggle("on", !!on);
  }

  function setLed(i, on) {
    setOn("L" + i, on && powered);
    setOn("L" + i + "-g", on && powered);
    setOn("L" + i + "-c", on && powered);
  }

  function clamp(v, lo, hi, d) {
    v = parseInt(v, 10);
    if (isNaN(v)) v = d;
    return Math.max(lo, Math.min(hi, v));
  }

  function render(day, animate) {
    var spec = DAYS[day];
    var endY = y(BOARD_N) + 2;
    partsG.innerHTML = "";
    partsG.setAttribute("class", "bn-parts bn-enter");
    partsG.innerHTML = sceneParts(day, endY);
    void partsG.getBoundingClientRect();
    partsG.classList.remove("bn-enter");

    titleEl.textContent = spec.title;
    statusEl.hidden = true;
    statusEl.textContent = "";
    buildControls(day);
    clearTimers();
    btnDown = false;
    prevDown = false;
    toggle = true;
    phase = "sleep";
    nextPoll = performance.now();
    wet = false;
    temp = 24;
    kp = { phase: problem === "school" ? "green" : "locked", until: 0, count: 0 };
    applyWet();
    bindScene(day);
    syncKits();
  }

  function buildControls(day) {
    controlsEl.innerHTML = "";
    function add(label, onClick, id) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "bn-ctl";
      b.textContent = label;
      if (id) b.id = id;
      b.addEventListener("click", onClick);
      controlsEl.appendChild(b);
      return b;
    }
    var floodKit = day === "3" || ((day === "4" || day === "5") && problem === "flood");
    if (floodKit) {
      add("dip the probe in water", function () { setWet(!wet); }, "bn-ctl-wet");
    }
    if (floodKit && day !== "3") {
      add("temp \u2212", function () { temp = Math.max(10, temp - 2); showTemp(); });
      add("temp +", function () { temp = Math.min(40, temp + 2); showTemp(); });
    }
    if (day === "5") {
      PROBLEMS.forEach(function (p) {
        var chip = add(p.chip, function () { choose(p.key); });
        chip.setAttribute("aria-pressed", p.key === problem ? "true" : "false");
        chip.classList.add("bn-chip");
      });
      var br = document.createElement("div");
      br.className = "bn-break";
      controlsEl.appendChild(br);
      add("1 problem", function () { pitch(0); });
      add("2 solution", function () { pitch(1); });
      add("3 live demo", function () { pitch(2); });
    }
  }

  function setWet(v) {
    wet = v;
    applyWet();
    var b = document.getElementById("bn-ctl-wet");
    if (b) b.textContent = wet ? "take the probe out" : "dip the probe in water";
  }

  function applyWet() {
    var soils = document.querySelectorAll(".bn-kit .bn-soil");
    for (var i = 0; i < soils.length; i++) soils[i].classList.toggle("wet", wet);
    showTemp();
  }

  function showTemp() {
    var ts = document.querySelectorAll(".bn-kit .bn-temp");
    for (var i = 0; i < ts.length; i++) ts[i].textContent = temp.toFixed(1) + "\u00b0C";
  }

  var PROBLEMS = [
    { key: "bank", chip: "bank", p: "Night break-ins at Winterthur\u2019s banks lose money", s: "A coded door: only the right 3-press code unlocks it; anything else sounds the alarm" },
    { key: "school", chip: "school zone", p: "Speeding bypass traffic near Quail Run Elementary", s: "A signal students trigger with a button: yellow, then red while they cross" },
    { key: "flood", chip: "flood warning", p: "Flash floods reach Ellicott City before residents can react", s: "Soil and temperature sensors warn early: red flashes when the ground is soaked" },
  ];

  function clearTimers() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
  }

  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

  function say(text) {
    statusEl.hidden = !text;
    statusEl.textContent = text || "";
  }

  function btnPress() {
    btnDown = true;
    var button = svg.querySelector("#bn-btn");
    if (button) button.classList.add("down");
    setOn("b-sig", true);
    setOn("b-gnd", true);
  }

  function btnRelease() {
    btnDown = false;
    var button = svg.querySelector("#bn-btn");
    if (button) button.classList.remove("down");
    setOn("b-sig", false);
    setOn("b-gnd", false);
  }

  function tap(at) {
    later(at, btnPress);
    later(at + 220, btnRelease);
  }

  function pitch(step) {
    clearTimers();
    var p = PROBLEMS.filter(function (x) { return x.key === problem; })[0];
    if (step === 0) { say("1 \u00b7 Problem: " + p.p); return; }
    if (step === 1) { say("2 \u00b7 Solution: " + p.s); return; }
    say("3 \u00b7 Live demo");
    if (problem === "bank") {
      tap(500); tap(1000); tap(1500);          // the right code
      tap(8200); tap(8700); tap(9200); tap(9700); tap(10200); // a wrong one
      later(13500, function () { say("Thank you! Questions?"); });
    } else if (problem === "school") {
      tap(600);
      later(9000, function () { say("Thank you! Questions?"); });
    } else {
      later(100, function () { wet = false; temp = 22; applyWet(); });
      later(2500, function () { temp = 30; showTemp(); });
      later(5000, function () { setWet(true); });
      later(9500, function () { setWet(false); temp = 24; showTemp(); say("Thank you! Questions?"); });
    }
  }

  function choose(key) {
    problem = key;
    var cards = document.querySelectorAll("[data-problem]");
    for (var i = 0; i < cards.length; i++) {
      cards[i].setAttribute("aria-pressed", cards[i].getAttribute("data-problem") === key ? "true" : "false");
    }
    if (cur === "4" || cur === "5") render(cur, true);
    else syncKits();
    queueLinks();
  }

  // the sensor kit in the text only belongs to the flood-warning prototype
  function syncKits() {
    var show = problem === "flood";
    var kits = document.querySelectorAll('#pcb li[data-label="4"] .sensor-kit, #pcb li[data-label="5"] .sensor-kit');
    for (var i = 0; i < kits.length; i++) kits[i].hidden = !show;
  }

  function bindScene(day) {
    var button = svg.querySelector("#bn-btn");
    if (button) {
      button.addEventListener("pointerdown", function (e) { btnPress(); if (button.setPointerCapture) button.setPointerCapture(e.pointerId); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (evt) { button.addEventListener(evt, btnRelease); });
      button.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); btnPress(); } });
      button.addEventListener("keyup", btnRelease);
      button.addEventListener("blur", btnRelease);
    }
  }

  // the three Day 4 prompts in the module text choose the prototype
  var promptCards = document.querySelectorAll("[data-problem]");
  for (var pc = 0; pc < promptCards.length; pc++) {
    promptCards[pc].addEventListener("click", function (e) { choose(e.currentTarget.getAttribute("data-problem")); });
  }

  // sensors in the module text (modules 3, 4, 5): click the probe to dip it
  var kitHosts = document.querySelectorAll("[data-kit]");
  for (var kh = 0; kh < kitHosts.length; kh++) {
    kitHosts[kh].innerHTML = kitSvg();
    (function (soil) {
      soil.style.cursor = "pointer";
      soil.addEventListener("click", function () {
        if (host.offsetParent && (cur === "3" || ((cur === "4" || cur === "5") && problem === "flood"))) setWet(!wet);
      });
    })(kitHosts[kh].querySelector(".bn-soil"));
  }

  // bank door (3-press code) and school-zone signal, driven by the button on D4
  function keypadTick(now) {
    var pressedNow = btnDown && !prevDown;
    prevDown = btnDown;
    if (problem === "school") {
      if (pressedNow && kp.phase === "green") { kp.phase = "yellow"; kp.until = now + 1500; }
      else if (kp.phase === "yellow" && now >= kp.until) { kp.phase = "red"; kp.until = now + 4000; }
      else if (kp.phase === "red" && now >= kp.until) { kp.phase = "green"; }
      setLed(0, kp.phase === "red");
      setLed(1, kp.phase === "yellow");
      setLed(2, kp.phase === "green");
      return;
    }
    // bank: right code = exactly three presses inside the entry window
    if (pressedNow && (kp.phase === "locked" || kp.phase === "entering")) {
      kp.phase = "entering";
      kp.count++;
      kp.until = now + 1800;
    } else if (kp.phase === "entering" && now >= kp.until) {
      kp.phase = kp.count === 3 ? "open" : "alarm";
      kp.until = now + (kp.phase === "open" ? 4000 : 3000);
      kp.count = 0;
    } else if ((kp.phase === "open" || kp.phase === "alarm") && now >= kp.until) {
      kp.phase = "locked";
    }
    var flash = Math.floor(now / 250) % 2 === 0;
    setLed(0, kp.phase === "locked" || kp.phase === "entering" || (kp.phase === "alarm" && flash));
    setLed(1, kp.phase === "entering");
    setLed(2, kp.phase === "open");
  }

  var running = false;
  function loop(now) {
    if (!running) return;
    if (!powered) {
      for (var i = 0; i < 4; i++) setLed(i, false);
    } else if (cur === "P") {
      // rails only
    } else if (cur === "1") {
      var slot = clamp(document.getElementById("bl-on") ? document.getElementById("bl-on").value : 500, 50, 3000, 500);
      var ph = (now - chaseStart) % (slot * 4);
      var k = Math.floor(ph / slot);
      for (var l = 0; l < 4; l++) setLed(l, l === k);
    } else if (cur === "2") {
      var wait = clamp(document.getElementById("tl-wait") ? document.getElementById("tl-wait").value : 200, 50, 2000, 200);
      if (phase === "sleep") {
        if (now >= nextPoll) {
          if (btnDown) {
            toggle = !toggle;
            setLed(0, toggle);
            setLed(1, !toggle);
            phase = "release";
          } else {
            nextPoll = now + wait;
          }
        }
      } else if (!btnDown) {
        phase = "sleep";
        nextPoll = now + wait;
      }
    } else if (cur === "3") {
      setLed(0, wet);
    } else if (problem === "flood") {
      var flash = Math.floor(now / 300) % 2 === 0;
      setLed(0, !wet);                 // green D21: all quiet
      setLed(1, temp >= 30);           // yellow D19: hot
      setLed(2, wet && flash);         // red D5: flash flood alert
    } else {
      keypadTick(now);
    }
    requestAnimationFrame(loop);
  }

  function setRunning(next) {
    if (next === running) return;
    running = next;
    if (running) requestAnimationFrame(loop);
  }

  function setPower(next) {
    powered = next;
    var sw = svg.querySelector("#bn-switch");
    sw.setAttribute("aria-checked", next ? "true" : "false");
    sw.classList.toggle("on", next);
    svg.classList.toggle("dead", !next);
    if (next) chaseStart = performance.now();
    for (var i = 0; i < 4; i++) setLed(i, false);
    setOn("w-pwr", next);
    setOn("w-gnd", next);
    if (typeof queueLinks === "function") queueLinks();
  }

  // ---------- build ----------
  host.innerHTML =
    '<div class="bn-head"><span class="bn-kicker">the bench</span><span class="bn-day" id="bn-day"></span></div>' +
    '<svg id="bn-svg" class="bn-svg" viewBox="0 -' + TOP + " " + VIEW_W + " " + (VIEW_H + TOP) + '" preserveAspectRatio="xMidYMin meet" role="img" aria-label="An ESP32 on a breadboard; the breadboard and parts change with each day">' +
    boardSvg() + usbSvg() + '<g id="bn-parts" class="bn-parts"></g>' + espSvg() + "</svg>" +
    '<div class="bn-caption" id="bn-cap" role="status" hidden></div>' +
    '<div class="bn-controls" id="bn-controls"></div>';

  svg = document.getElementById("bn-svg");
  partsG = document.getElementById("bn-parts");
  clipRect = document.getElementById("bn-clip-rect");
  statusEl = document.getElementById("bn-cap");
  titleEl = document.getElementById("bn-day");
  controlsEl = document.getElementById("bn-controls");

  // hovering (or touching) a hole highlights its whole five-hole strip
  svg.addEventListener("pointerover", function (e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains("bn-strip")) return;
    var cls = svg.querySelectorAll(".bn-strip.hot");
    for (var i = 0; i < cls.length; i++) cls[i].classList.remove("hot");
    t.classList.add("hot");
  });
  svg.addEventListener("pointerleave", function () {
    var cls = svg.querySelectorAll(".bn-strip.hot");
    for (var i = 0; i < cls.length; i++) cls[i].classList.remove("hot");
  });

  var sw = svg.querySelector("#bn-switch");
  sw.classList.add("on");
  sw.addEventListener("click", function () { setPower(!powered); });
  sw.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); setPower(!powered); }
  });

  // ---------- real wires from the sensors (in the text) to the bench ----------
  var split = host.parentNode;
  var link = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  link.setAttribute("class", "bn-link");
  link.setAttribute("aria-hidden", "true");
  split.appendChild(link);

  var TARGETS = {
    "soil-sig": [XC.a, y(pinStrip("D4"))],
    "soil-pwr": [LP, y(44)],
    "soil-gnd": [LG, y(46)],
    "dht-sig": [XC.a, y(pinStrip("D18"))],
    "dht-pwr": [LP, y(50)],
    "dht-gnd": [LG, y(52)],
  };

  function toClient(mx, my) {
    var p = svg.createSVGPoint();
    p.x = mx; p.y = my;
    return p.matrixTransform(svg.getScreenCTM());
  }

  var linkQueued = false;
  function drawLinks() {
    linkQueued = false;
    var wired = cur === "3" || ((cur === "4" || cur === "5") && problem === "flood");
    if (!host.offsetParent || !wired) {
      link.innerHTML = "";
      return;
    }
    var kit = document.querySelector('#pcb li[data-label="' + cur + '"] .bn-kit');
    if (!kit) { link.innerHTML = ""; return; }
    var box = split.getBoundingClientRect();
    link.setAttribute("width", box.width);
    link.setAttribute("height", box.height);
    var html = "";
    Object.keys(TARGETS).forEach(function (name) {
      var pin = kit.querySelector('[data-pin="' + name + '"]');
      if (!pin) return;
      var a = pin.getBoundingClientRect();
      var x1 = a.left + a.width / 2 - box.left;
      var y1 = a.top + a.height / 2 - box.top;
      var t = toClient(TARGETS[name][0], TARGETS[name][1]);
      var x2 = t.x - box.left;
      var y2 = t.y - box.top;
      var k = Math.max(70, Math.abs(x2 - x1) * 0.55);
      var d = "M" + x1 + "," + y1 + " C" + (x1 + k) + "," + y1 + " " + (x2 - k) + "," + y2 + " " + x2 + "," + y2;
      var color = pin.style.getPropertyValue("--wc");
      html +=
        '<g class="bn-lw' + (powered ? " on" : "") + '" style="--wc:' + color + '">' +
        '<path class="bn-lw-base" d="' + d + '"/><path class="bn-lw-flow" d="' + d + '"/>' +
        '<circle cx="' + x1 + '" cy="' + y1 + '" r="3.4"/><circle cx="' + x2 + '" cy="' + y2 + '" r="3.4"/></g>';
    });
    link.innerHTML = html;
  }

  function queueLinks() {
    if (linkQueued) return;
    linkQueued = true;
    requestAnimationFrame(drawLinks);
  }

  window.addEventListener("scroll", queueLinks, { passive: true });
  window.addEventListener("resize", queueLinks);
  if (window.ResizeObserver) new ResizeObserver(queueLinks).observe(split);

  // ---------- which day is in view ----------
  var items = list.querySelectorAll("li[data-label]");
  function activeDay() {
    var line = window.innerHeight * 0.4;
    var pick = items[0].getAttribute("data-label");
    for (var i = 0; i < items.length; i++) {
      if (items[i].getBoundingClientRect().top <= line) pick = items[i].getAttribute("data-label");
    }
    return pick;
  }

  var first = true;
  function update() {
    if (!host.offsetParent) return; // hidden on narrow screens
    var day = activeDay();
    if (day !== cur) {
      cur = day;
      render(day, !first);
      first = false;
      setPower(powered);
    }
    queueLinks();
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      setRunning(entries[0].isIntersecting && !!host.offsetParent);
    }).observe(host);
  } else {
    setRunning(true);
  }
})();
