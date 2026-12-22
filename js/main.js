(function () {
  var APP_ID = "6b2acc21c259f8ca3555bbcb";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // header state + mobile menu
  var header = $(".site-header");
  var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 24); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  var menuBtn = $(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", open);
    });
    $$(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // reveal on scroll
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add("in"); }); }

  // Japan reel buttons
  var reel = $(".reel");
  if (reel) {
    var step = function (d) { reel.scrollBy({ left: d * Math.min(reel.clientWidth * 0.7, 560), behavior: "smooth" }); };
    var p = $(".reel-ctl .prev"), n = $(".reel-ctl .next");
    if (p) p.addEventListener("click", function () { step(-1); });
    if (n) n.addEventListener("click", function () { step(1); });
  }

  // contact form -> Base44 Inquiry entity
  var form = $("#contact-form");
  if (form) {
    var note = $(".form-note", form), btn = $("button[type=submit]", form);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (form.website && form.website.value) { form.reset(); note.className = "form-note ok"; note.textContent = "Thank you. Your message is on its way."; return; }
      var data = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        topic: form.topic.value,
        message: form.message.value.trim()
      };
      if (!data.name || !data.email || !data.message) { note.className = "form-note err"; note.textContent = "Please fill in your name, email and a message."; return; }
      btn.disabled = true; note.className = "form-note"; note.textContent = "Sending…";
      fetch("https://calliope-lilly-studio-3555bbcb.base44.app/api/apps/" + APP_ID + "/entities/Inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-App-Id": APP_ID },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        note.className = "form-note ok";
        note.textContent = "Thank you. Your message has been sent, and Calliope will be in touch.";
      }).catch(function () {
        note.className = "form-note err";
        note.textContent = "Something went wrong sending that. Please try again in a moment.";
      }).then(function () { btn.disabled = false; });
    });
  }

  // gallery: filters + lightbox
  var gal = $(".gallery");
  if (gal) {
    var figs = $$("figure", gal);
    $$(".filters button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".filters button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        var c = b.dataset.cat;
        figs.forEach(function (f) { f.classList.toggle("hide", c !== "all" && f.dataset.cat !== c); });
      });
    });
    var lb = $(".lb"), lbImg = $("img", lb), lbCap = $("p", lb), idx = 0, cur = [];
    var show = function (i) {
      idx = (i + cur.length) % cur.length;
      var im = $("img", cur[idx]);
      lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = (idx + 1) + " / " + cur.length + "  ·  " + im.alt;
    };
    var open = function (f) {
      cur = figs.filter(function (x) { return !x.classList.contains("hide"); });
      lb.classList.add("open"); document.body.style.overflow = "hidden";
      show(cur.indexOf(f)); $(".x", lb).focus();
    };
    var close = function () { lb.classList.remove("open"); document.body.style.overflow = ""; };
    figs.forEach(function (f) { $("button", f).addEventListener("click", function () { open(f); }); });
    $(".x", lb).addEventListener("click", close);
    $(".pv", lb).addEventListener("click", function () { show(idx - 1); });
    $(".nx", lb).addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }
})();
