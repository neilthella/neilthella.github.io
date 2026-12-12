// "Try it" lab for Circuits module 2, the camp's "Red Light, Green Light":
// a button on D4 (read with pull up) toggles between STOP (red, D5) and GO
// (green, D21). The program polls the button every `wait` ms, so a very long
// wait can miss a quick tap. Shown as MicroBlocks-style text. A simulation.
(function () {
  var lab = document.getElementById("tl-lab");
  if (!lab) return;

  var waitIn = document.getElementById("tl-wait");
  var btn = document.getElementById("tl-btn");
  var sign = document.getElementById("tl-sign");
  var status = document.getElementById("tl-status");
  var lamps = {
    red: lab.querySelector(".tl-lamp-red"),
    green: lab.querySelector(".tl-lamp-green"),
  };
  var wires = {
    red: lab.querySelector(".tl-w-red"),
    green: lab.querySelector(".tl-w-green"),
    btn: lab.querySelector(".tl-w-btn"),
  };

  var toggle = true;
  var pressed = false;
  var phase = "sleep"; // "sleep" (the wait block) or "release" (wait until released)
  var nextPoll = performance.now();
  var msg = "";

  function clamp(v) {
    v = parseInt(v, 10);
    if (isNaN(v)) v = 200;
    return Math.max(50, Math.min(2000, v));
  }

  waitIn.addEventListener("change", function () {
    waitIn.value = clamp(waitIn.value);
  });

  function show(red, green) {
    lamps.red.classList.toggle("on", red);
    lamps.green.classList.toggle("on", green);
    wires.red.classList.toggle("on", red);
    wires.green.classList.toggle("on", green);
    sign.textContent = red ? "STOP" : green ? "GO" : "—";
  }

  function press() {
    pressed = true;
    btn.classList.add("down");
    wires.btn.classList.add("on");
  }

  function release() {
    pressed = false;
    btn.classList.remove("down");
    wires.btn.classList.remove("on");
  }

  btn.addEventListener("pointerdown", function (e) {
    press();
    if (btn.setPointerCapture) btn.setPointerCapture(e.pointerId);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (evt) {
    btn.addEventListener(evt, release);
  });
  btn.addEventListener("keydown", function (e) {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      press();
    }
  });
  btn.addEventListener("keyup", release);
  btn.addEventListener("blur", release);

  var running = false;
  var pausedAt = 0;

  function say(text) {
    if (text !== msg) {
      status.textContent = text;
      msg = text;
    }
  }

  function frame(now) {
    if (!running) return;
    if (phase === "sleep") {
      if (now >= nextPoll) {
        // if not (read digital pin buttonPin pull up): the button is held right now
        if (pressed) {
          toggle = !toggle;
          show(toggle, !toggle);
          phase = "release";
          say(toggle ? "STOP — red on (toggle = on)" : "GO — green on (toggle = off)");
        } else {
          nextPoll = now + clamp(waitIn.value);
        }
      }
    } else if (!pressed) {
      phase = "sleep";
      nextPoll = now + clamp(waitIn.value);
    }
    if (msg === "") say("press the button to switch the light");
    requestAnimationFrame(frame);
  }

  function setRunning(next) {
    if (next === running) return;
    running = next;
    if (running) {
      if (pausedAt) nextPoll += performance.now() - pausedAt;
      requestAnimationFrame(frame);
    } else {
      pausedAt = performance.now();
    }
  }

  show(false, false);
  sign.textContent = "—";

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      setRunning(entries[0].isIntersecting);
    }).observe(lab);
  } else {
    setRunning(true);
  }
})();
