// "Try it" lab for Circuits module 1, matching the camp: the ESP32 gets 3V3 on
// the (+) rail and GND on the (-) rail, then each LED is
// GPIO -> resistor -> LED anode -> LED cathode -> GND. Holes in the same
// five-hole contact strip (rows a-e of a column) are connected, and the drawing
// wires every part that way. Edit the wait time in the MicroBlocks-style
// program (shown as text) or flip the power switch. A simulation only.
(function () {
  var lab = document.getElementById("blink-lab");
  var out = document.getElementById("bl-out");
  if (!lab || !out) return;

  var onIn = document.getElementById("bl-on");

  var PINS = [5, 18, 19, 21];
  var COLORS = ["#e04a3a", "#f2b705", "#3fae49", "#3b82f6"];
  var X0 = 20;
  var PITCH = 8.5;
  var ROW = { a: 128, b: 136, c: 144, d: 152, e: 160 };
  var RAIL_GND = 108;
  var RAIL_PWR = 100;
  var PIN_Y = 46;

  function x(col) {
    return X0 + (col - 1) * PITCH;
  }

  // ---- build the breadboard ----
  var holes = "";
  for (var c = 1; c <= 39; c++) {
    ["a", "b", "c", "d", "e"].forEach(function (r) {
      holes += "M" + (x(c) - 1.1) + "," + (ROW[r] - 1.1) + "h2.2v2.2h-2.2z";
    });
  }
  for (var rc = 1; rc <= 39; rc++) {
    if (rc % 6 === 0) continue;
    holes += "M" + (x(rc) - 1.1) + "," + (RAIL_PWR - 1.1) + "h2.2v2.2h-2.2z";
    holes += "M" + (x(rc) - 1.1) + "," + (RAIL_GND - 1.1) + "h2.2v2.2h-2.2z";
  }

  var labels = "";
  ["a", "b", "c", "d", "e"].forEach(function (r) {
    labels += '<text x="9" y="' + (ROW[r] + 2.2) + '">' + r + "</text>";
  });
  [1, 5, 10, 15, 20, 25, 30, 35].forEach(function (n) {
    labels += '<text x="' + x(n) + '" y="172" text-anchor="middle">' + n + "</text>";
  });
  labels += '<text x="3" y="' + (RAIL_PWR + 2) + '" fill="#d8392b">+</text><text x="3" y="' + (RAIL_GND + 2) + '" fill="#3b82f6">−</text>';

  var parts = "";
  PINS.forEach(function (pin, k) {
    var b = 8 + k * 8;
    var color = COLORS[k];
    var xin = x(b);
    var xr1 = x(b);
    var xr2 = x(b + 4);
    var xa = x(b + 4);
    var xc = x(b + 5);
    var xm = (xa + xc) / 2;
    parts +=
      '<g class="bl-grp" data-k="' + k + '" style="--lc:' + color + '">' +
      // GPIO pin -> contact strip b (row a)
      '<path class="bl-wire" d="M' + xin + "," + PIN_Y + " V" + ROW.a + '"/>' +
      '<circle class="bl-end" cx="' + xin + '" cy="' + ROW.a + '" r="2.4"/>' +
      // resistor: strip b -> strip b+4 (row b)
      '<path class="bl-lead" d="M' + xr1 + "," + ROW.b + " H" + xr2 + '"/>' +
      '<rect class="bl-res" x="' + (xr1 + 6) + '" y="' + (ROW.b - 3.4) + '" width="' + (xr2 - xr1 - 12) + '" height="6.8" rx="2.2"/>' +
      '<rect class="bl-band" x="' + (xr1 + 9) + '" y="' + (ROW.b - 3.4) + '" width="1.6" height="6.8"/>' +
      '<rect class="bl-band" x="' + (xr1 + 12.5) + '" y="' + (ROW.b - 3.4) + '" width="1.6" height="6.8"/>' +
      // LED: anode (long leg) in strip b+4, cathode (short leg) in strip b+5, row e
      '<path class="bl-leg" d="M' + xa + "," + ROW.e + " V" + (ROW.d + 1) + " M" + xc + "," + ROW.e + " V" + (ROW.d + 4) + '"/>' +
      '<path class="bl-led-body" d="M' + (xm - 7.5) + ",153 V147 A7.5,7.5 0 0 1 " + (xm + 7.5) + ",147 V153 Z" + '"/>' +
      '<path class="bl-led-flat" d="M' + (xm - 9) + ",153 H" + (xm + 9) + '"/>' +
      '<circle class="bl-halo" cx="' + xm + '" cy="146" r="17"/>' +
      // cathode strip b+5 (row a) -> GND rail
      '<path class="bl-wire" d="M' + xc + "," + ROW.a + " V" + RAIL_GND + '"/>' +
      '<circle class="bl-end" cx="' + xc + '" cy="' + ROW.a + '" r="2.4"/>' +
      '<circle class="bl-end" cx="' + xc + '" cy="' + RAIL_GND + '" r="2.4"/>' +
      "</g>";
  });

  // ESP32 power pins (always the first step) and the four GPIO pins
  var xPwr = x(2);
  var xGnd = x(4);
  var pinDots =
    '<circle class="bl-pin" cx="' + xPwr + '" cy="' + PIN_Y + '" r="3.2"/><text class="bl-pinlbl" x="' + xPwr + '" y="38" text-anchor="middle">3V3</text>' +
    '<circle class="bl-pin" cx="' + xGnd + '" cy="' + PIN_Y + '" r="3.2"/><text class="bl-pinlbl" x="' + xGnd + '" y="38" text-anchor="middle">GND</text>';
  PINS.forEach(function (pin, k) {
    var px = x(8 + k * 8);
    pinDots +=
      '<circle class="bl-pin" cx="' + px + '" cy="' + PIN_Y + '" r="3.2"/>' +
      '<text class="bl-pinlbl" x="' + px + '" y="38" text-anchor="middle">D' + pin + "</text>";
  });

  out.innerHTML =
    '<svg class="bl-board" viewBox="0 0 360 188" role="img" aria-label="ESP32 wired to four LEDs on a breadboard">' +
    '<g class="bl-esp">' +
    '<rect class="bl-esp-body" x="8" y="4" width="344" height="42" rx="5"/>' +
    '<rect class="bl-usb" x="4" y="14" width="16" height="22" rx="2"/>' +
    '<rect class="bl-chip" x="150" y="10" width="64" height="26" rx="2"/>' +
    '<path class="bl-ant" d="M232,14 h30 v8 h-30 v8 h30"/>' +
    '<text class="bl-esp-label" x="182" y="27" text-anchor="middle">ESP32</text>' +
    '<circle class="bl-pwr-led" cx="130" cy="14" r="2.6"/>' +
    "</g>" +
    pinDots +
    '<rect class="bl-bb" x="6" y="92" width="348" height="88" rx="5"/>' +
    '<rect class="bl-trench" x="6" y="164" width="348" height="2"/>' +
    '<path class="bl-rail bl-rail-pwr" d="M12,' + RAIL_PWR + " H348" + '"/>' +
    '<path class="bl-rail bl-rail-gnd" d="M12,' + RAIL_GND + " H348" + '"/>' +
    '<path class="bl-holes" d="' + holes + '"/>' +
    '<g class="bl-labels">' + labels + "</g>" +
    // step 1, always: 3V3 -> (+) rail and GND -> (-) rail
    '<g class="bl-rails-on">' +
    '<path class="bl-wire bl-pwrwire" d="M' + xPwr + "," + PIN_Y + " V" + RAIL_PWR + '"/><circle class="bl-end bl-pwrend" cx="' + xPwr + '" cy="' + RAIL_PWR + '" r="2.4"/>' +
    '<path class="bl-wire bl-gndwire" d="M' + xGnd + "," + PIN_Y + " V" + RAIL_GND + '"/><circle class="bl-end" cx="' + xGnd + '" cy="' + RAIL_GND + '" r="2.4"/>' +
    "</g>" +
    parts +
    '<g class="bl-switch" id="bl-switch" role="switch" aria-checked="true" tabindex="0" aria-label="Power switch for the ESP32">' +
    '<rect x="236" y="6" width="100" height="26" fill="transparent"/>' +
    '<text class="bl-sw-label" x="290" y="21.5" text-anchor="end">POWER</text>' +
    '<rect class="bl-sw-track" x="296" y="11" width="34" height="14" rx="7"/>' +
    '<circle class="bl-sw-knob" cx="323" cy="18" r="5.4"/>' +
    "</g>" +
    "</svg>" +
    '<div class="bl-hint">holes in the same contact strip (a&ndash;e) are connected</div>' +
    '<svg class="bl-wave" viewBox="0 0 240 64" preserveAspectRatio="none" aria-hidden="true">' +
    '<path class="bl-lane" data-k="0" d=""/><path class="bl-lane" data-k="1" d=""/>' +
    '<path class="bl-lane" data-k="2" d=""/><path class="bl-lane" data-k="3" d=""/>' +
    '<line class="bl-cursor" x1="0" y1="0" x2="0" y2="64"/></svg>' +
    '<div class="bl-read" id="bl-read"></div>';

  var groups = out.querySelectorAll(".bl-grp");
  var lanes = out.querySelectorAll(".bl-lane");
  var cursor = out.querySelector(".bl-cursor");
  var read = document.getElementById("bl-read");
  var sw = document.getElementById("bl-switch");
  var board = out.querySelector(".bl-board");
  var railsOn = out.querySelector(".bl-rails-on");

  var W = 240;
  var onMs = 500;
  var powered = true;

  function clamp(v) {
    v = parseInt(v, 10);
    if (isNaN(v)) v = 500;
    return Math.max(50, Math.min(3000, v));
  }

  function readValues() {
    onMs = clamp(onIn.value);
    var period = onMs * PINS.length;
    for (var k = 0; k < lanes.length; k++) {
      var x1 = (k * onMs) / period * W;
      var x2 = ((k + 1) * onMs) / period * W;
      var y = 12 + k * 15;
      lanes[k].setAttribute("d", "M0," + y + " H" + x1.toFixed(1) + " V" + (y - 9) + " H" + x2.toFixed(1) + " V" + y + " H" + W);
      lanes[k].style.stroke = COLORS[k];
    }
    read.textContent = powered
      ? "one pass " + period + " ms · one LED on at a time"
      : "ESP32 is off — flip the power switch";
  }

  onIn.addEventListener("input", readValues);
  onIn.addEventListener("change", function () {
    onIn.value = clamp(onIn.value);
    readValues();
  });

  var start = performance.now();
  var lit = -2;
  var running = false;
  var pausedAt = 0;

  function lightOnly(k) {
    if (k === lit) return;
    lit = k;
    for (var i = 0; i < groups.length; i++) groups[i].classList.toggle("on", i === k);
  }

  function frame(now) {
    if (!running) return;
    if (powered) {
      var period = onMs * PINS.length;
      var phase = (now - start) % period;
      lightOnly(Math.floor(phase / onMs));
      var cx = (phase / period) * W;
      cursor.setAttribute("x1", cx);
      cursor.setAttribute("x2", cx);
    }
    requestAnimationFrame(frame);
  }

  function setRunning(next) {
    if (next === running) return;
    running = next;
    if (running) {
      if (pausedAt) start += performance.now() - pausedAt;
      requestAnimationFrame(frame);
    } else {
      pausedAt = performance.now();
    }
  }

  function setPower(next) {
    powered = next;
    sw.setAttribute("aria-checked", next ? "true" : "false");
    sw.classList.toggle("on", next);
    board.classList.toggle("off", !next);
    lab.classList.toggle("is-off", !next);
    railsOn.classList.toggle("dead", !next);
    if (next) {
      start = performance.now();
      pausedAt = 0;
    } else {
      lightOnly(-1);
    }
    readValues();
  }

  sw.addEventListener("click", function () {
    setPower(!powered);
  });
  sw.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setPower(!powered);
    }
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      setRunning(entries[0].isIntersecting);
    }).observe(lab);
  } else {
    setRunning(true);
  }

  sw.classList.add("on");
  readValues();
})();
