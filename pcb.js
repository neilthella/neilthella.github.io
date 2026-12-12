// Circuits modules as a PCB: a trace runs down the list, the numbered pads
// light up as you scroll past them, and clicking a pad opens that day's
// materials in place. Layout and colors live in styles.css (.pcb).
(function () {
  var list = document.getElementById("pcb");
  if (!list) return;
  var pads = list.querySelectorAll(".module-badge");
  if (!pads.length) return;

  function update() {
    var lr = list.getBoundingClientRect();
    var first = pads[0].getBoundingClientRect();
    var last = pads[pads.length - 1].getBoundingClientRect();
    var top = first.top + first.height / 2 - lr.top;
    var bottom = last.top + last.height / 2 - lr.top;
    var probe = window.innerHeight * 0.6 - lr.top;
    var fill = Math.max(0, Math.min(bottom - top, probe - top));

    list.style.setProperty("--pcb-top", top + "px");
    list.style.setProperty("--pcb-span", bottom - top + "px");
    list.style.setProperty("--pcb-fill", fill + "px");

    for (var i = 0; i < pads.length; i++) {
      var r = pads[i].getBoundingClientRect();
      pads[i].classList.toggle("lit", r.top + r.height / 2 - lr.top <= probe);
    }
  }

  for (var i = 0; i < pads.length; i++) {
    pads[i].addEventListener("click", function (e) {
      var pad = e.currentTarget;
      var detail = document.getElementById(pad.getAttribute("aria-controls"));
      if (!detail) return;
      var open = detail.hasAttribute("hidden");
      detail.toggleAttribute("hidden", !open);
      pad.setAttribute("aria-expanded", open ? "true" : "false");
      pad.classList.toggle("open", open);
      update();
    });
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("load", update);
  if (window.ResizeObserver) new ResizeObserver(update).observe(list);
  update();
})();
