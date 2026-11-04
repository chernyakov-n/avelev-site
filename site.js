/* АВЕЛЕВ — общий скрипт сайта: меню, счётчики, каталоги, форма заявки. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- мобильное меню ---------------- */
  var burger = document.getElementById("burger");
  var mob = document.getElementById("mobnav");
  if (burger && mob) {
    burger.addEventListener("click", function () {
      var willOpen = mob.hidden;
      mob.hidden = !willOpen;
      burger.setAttribute("aria-expanded", String(willOpen));
    });
    mob.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        mob.hidden = true;
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------------- выпадающее меню «Продукция» ---------------- */
  document.querySelectorAll(".navitem").forEach(function (item) {
    var btn = item.querySelector("button");
    var menu = item.querySelector(".dropdown");
    if (!btn || !menu) return;

    function setOpen(open) {
      item.dataset.open = String(open);
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    }
    setOpen(false);

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(menu.hidden);
    });
    item.addEventListener("mouseenter", function () { setOpen(true); });
    item.addEventListener("mouseleave", function () { setOpen(false); });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setOpen(false); btn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (!item.contains(e.target)) setOpen(false);
    });
  });

  /* ---------------- счётчики в штампе ---------------- */
  if (!reduce) {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var small = el.querySelector("small");
      var suffix = small ? small.outerHTML : "";
      var t0 = null;
      var dur = 900;
      function frame(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.innerHTML = Math.round(target * e) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  /* ---------------- каталоги ---------------- */
  var listEl = document.getElementById("catList");
  if (listEl && window.AVELEV_DOCS) {
    var BASE = "https://avelev.by";
    var D = window.AVELEV_DOCS;
    var BRANDS = ["HERZ", "KAN-therm", "WESER", "FRESE", "BERG"];
    var GROUPS = ["Каталоги", "Технические", "Справочники", "Памятки"];
    var state = { q: "", brand: null, group: null };

    var countEl = document.getElementById("catCount");
    var bHost = document.getElementById("brandChips");
    var tHost = document.getElementById("typeChips");

    function addChip(label, key, val, host) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      b.setAttribute("aria-pressed", "false");
      b.dataset.val = val;
      b.addEventListener("click", function () {
        state[key] = state[key] === val ? null : val;
        host.querySelectorAll(".chip").forEach(function (c) {
          c.setAttribute("aria-pressed", String(c.dataset.val === state[key]));
        });
        render();
      });
      host.appendChild(b);
    }

    BRANDS.forEach(function (b) { addChip(b, "brand", b, bHost); });
    GROUPS.forEach(function (g) { addChip(g, "group", g, tHost); });

    function render() {
      var q = state.q.trim().toLowerCase();
      var rows = D.filter(function (d) {
        if (state.brand && d[0] !== state.brand) return false;
        if (state.group && d[1] !== state.group) return false;
        if (q && (d[2] + " " + d[0] + " " + d[1]).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      countEl.textContent = rows.length
        ? "ПОКАЗАНО " + rows.length + " ИЗ " + D.length + " ДОКУМЕНТОВ"
        : "НИЧЕГО НЕ НАЙДЕНО";

      listEl.textContent = "";
      if (!rows.length) {
        var e = document.createElement("p");
        e.className = "empty";
        e.textContent = "По этому запросу документов нет. Попробуйте другое слово или снимите фильтры.";
        listEl.appendChild(e);
        return;
      }

      GROUPS.forEach(function (g) {
        var part = rows.filter(function (d) { return d[1] === g; });
        if (!part.length) return;

        var h = document.createElement("div");
        h.className = "cat-group";
        h.textContent = g + " · " + part.length;
        listEl.appendChild(h);

        part.forEach(function (d) {
          var a = document.createElement("a");
          a.className = "doc";
          a.href = BASE + encodeURI(d[3]);
          a.target = "_blank";
          a.rel = "noopener noreferrer";

          var nm = document.createElement("span"); nm.className = "nm"; nm.textContent = d[2];
          var bd = document.createElement("span"); bd.className = "bd"; bd.textContent = d[0];
          var sz = document.createElement("span"); sz.className = "sz"; sz.textContent = "PDF · " + d[4] + " МБ";
          var dl = document.createElement("span"); dl.className = "dl";
          dl.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8m0 0L5 7m3 3l3-3M3 13h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

          a.appendChild(nm); a.appendChild(bd); a.appendChild(sz); a.appendChild(dl);
          listEl.appendChild(a);
        });
      });
    }

    var search = document.getElementById("catSearch");
    if (search) {
      search.addEventListener("input", function () { state.q = search.value; render(); });
    }
    render();
  }

  /* ---------------- форма заявки ---------------- */
  var copyBtn = document.getElementById("copyBtn");
  if (copyBtn) {
    var copied = document.getElementById("copied");

    copyBtn.addEventListener("click", function () {
      var needs = [].slice.call(document.querySelectorAll('input[name="need"]:checked'))
        .map(function (i) { return i.value; });

      var text = [
        "ЗАЯВКА — АВЕЛЕВ",
        "————————————",
        "Имя: " + (document.getElementById("fName").value || "—"),
        "Контакт: " + (document.getElementById("fContact").value || "—"),
        "Объект: " + document.getElementById("fObject").value,
        "Нужно: " + (needs.length ? needs.join(", ") : "—"),
        "Задача: " + (document.getElementById("fMsg").value || "—")
      ].join("\n");

      function done() {
        copied.hidden = false;
        setTimeout(function () { copied.hidden = true; }, 2600);
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { /* тихо */ }
        document.body.removeChild(ta);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  }
})();
