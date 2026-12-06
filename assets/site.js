(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // fade-in on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // wall layout: same maths as build.py
  function layout(wall, longSide, shortSide) {
    var W = +wall.dataset.ww, H = +wall.dataset.wh, cy = +wall.dataset.cy, gap = +wall.dataset.gap;
    var cs = wall.querySelectorAll(".canvas"), dims = [], total = 0, i;
    for (i = 0; i < cs.length; i++) {
      var land = cs[i].dataset.o === "landscape";
      var w = land ? longSide : shortSide, h = land ? shortSide : longSide;
      dims.push([w, h]); total += w;
    }
    total += gap * (cs.length - 1);
    var x = (W - total) / 2;
    for (i = 0; i < cs.length; i++) {
      var d = dims[i], s = cs[i].style;
      s.left = (x / W * 100).toFixed(3) + "%";
      s.bottom = ((cy - d[1] / 2) / H * 100).toFixed(3) + "%";
      s.width = (d[0] / W * 100).toFixed(3) + "%";
      s.height = (d[1] / H * 100).toFixed(3) + "%";
      x += d[0] + gap;
    }
  }

  var buy = document.querySelector("[data-buy]");
  if (buy) {
    var wall = document.querySelector(".wall[data-live]");
    var price = buy.querySelector("[data-price]");
    var btn = buy.querySelector("[data-btn]");
    var note = buy.querySelector("[data-note]");
    var update = function () {
      var r = buy.querySelector("input[name=tier]:checked");
      if (!r) return;
      if (wall) layout(wall, +r.dataset.l, +r.dataset.s);
      if (price) price.textContent = r.dataset.price;
      if (note) note.textContent = r.dataset.name + ", " + r.dataset.dim;
      var href = r.dataset.href;
      if (href) {
        btn.setAttribute("href", href);
        btn.removeAttribute("aria-disabled");
        btn.classList.remove("is-disabled");
        btn.textContent = btn.dataset.on;
      } else {
        btn.removeAttribute("href");
        btn.setAttribute("aria-disabled", "true");
        btn.classList.add("is-disabled");
        btn.textContent = btn.dataset.off;
      }
    };
    buy.addEventListener("change", update);
    update();
  }

  // zoom
  var z = document.querySelector("a.zoom");
  if (z) {
    var lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-label", "Enlarged photograph");
    var im = document.createElement("img");
    var cb = document.createElement("button");
    cb.type = "button"; cb.textContent = "Close";
    lb.appendChild(im); lb.appendChild(cb);
    document.body.appendChild(lb);
    var close = function () { lb.classList.remove("open"); document.body.style.overflow = ""; z.focus(); };
    z.addEventListener("click", function (e) {
      e.preventDefault();
      im.src = z.getAttribute("href");
      im.alt = z.querySelector("img").alt;
      lb.classList.add("open"); document.body.style.overflow = "hidden"; cb.focus();
    });
    lb.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("open")) close(); });
  }
})();
