// Wrench-mode homepage: a desk with a circuit. Flip the switch to power it.
(function () {
  var desk = document.getElementById("desk");
  var sw = document.getElementById("desk-switch");
  if (!desk || !sw) return;

  function set(on) {
    desk.classList.toggle("is-on", on);
    sw.classList.toggle("on", on);
    sw.setAttribute("aria-checked", on ? "true" : "false");
    desk.classList.add("has-flipped");
  }

  sw.addEventListener("click", function () {
    set(!desk.classList.contains("is-on"));
  });
  sw.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      set(!desk.classList.contains("is-on"));
    }
  });
})();
