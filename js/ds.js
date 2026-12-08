/* ==========================================================================
   다입찰 디자인 시스템 — 공통 동작
   · 모바일 메뉴(≤767): .gnb__menu 버튼이 #gnb-mobile 패널을 열고 닫는다
   · Esc로 닫기, 패널 밖 클릭으로 닫기, 데스크톱 폭으로 넓어지면 자동으로 닫기
   ========================================================================== */
(function () {
  "use strict";
  var btn = document.querySelector(".gnb__menu");
  var panel = document.getElementById("gnb-mobile");
  if (!btn || !panel) return;

  function set(open) {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    panel.hidden = !open;
  }
  btn.addEventListener("click", function () {
    set(btn.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) set(false);
  });
  window.matchMedia("(min-width: 768px)").addEventListener("change", function (m) {
    if (m.matches) set(false);
  });
})();

/* 링크 복사: [data-copy-link] 클릭 → 현재 주소(또는 data-copy-link 값) 복사, 2초간 「복사됨」 */
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy-link]");
    if (!b) return;
    var url = b.getAttribute("data-copy-link") || location.href;
    var label = b.querySelector("span") || b;
    function done() {
      if (!b.dataset.label) b.dataset.label = label.textContent;
      label.textContent = "복사됨";
      b.classList.add("btn--copied");
      clearTimeout(b._t);
      b._t = setTimeout(function () {
        label.textContent = b.dataset.label;
        b.classList.remove("btn--copied");
      }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () {});
    } else {
      var t = document.createElement("textarea");
      t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch (_) {}
      t.remove();
    }
  });
})();
