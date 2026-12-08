/* ==========================================================================
   비드캐치 — 02.활용사례 아코디언 (Figma node 506:1639)
   · 케이스 카드 4장 중 01만 펼친 상태로 시작
   · 헤더 클릭 → 해당 카드 토글 (한 번에 하나만 펼침)
   · 상단 업종 내비 클릭 → 해당 카드로 스크롤 + 펼침
   ========================================================================== */
(function () {
  "use strict";

  var cases = Array.prototype.slice.call(document.querySelectorAll(".case"));
  var sectors = Array.prototype.slice.call(document.querySelectorAll(".sector"));

  if (!cases.length) return;

  /* 카드를 펼치거나 접는다. open=true 인 카드 외 나머지는 모두 접는다. */
  function setOpen(targetCase, open) {
    cases.forEach(function (caseEl) {
      var head = caseEl.querySelector(".case__head");
      var isTarget = caseEl === targetCase;
      var next = isTarget ? open : false;

      caseEl.classList.toggle("is-open", next);
      head.setAttribute("aria-expanded", String(next));
    });

    syncSectorNav();
  }

  /* 펼쳐진 카드에 맞춰 상단 업종 내비의 현재 표시를 갱신 */
  function syncSectorNav() {
    sectors.forEach(function (sector) {
      var linked = document.getElementById(sector.dataset.target);
      var isOpen = !!linked && linked.classList.contains("is-open");

      if (isOpen) {
        sector.setAttribute("aria-current", "true");
      } else {
        sector.removeAttribute("aria-current");
      }
    });
  }

  /* 카드 헤더 클릭 → 토글 */
  cases.forEach(function (caseEl) {
    var head = caseEl.querySelector(".case__head");

    head.addEventListener("click", function () {
      var willOpen = !caseEl.classList.contains("is-open");
      setOpen(caseEl, willOpen);
    });
  });

  /* 업종 내비 클릭 → 해당 카드 펼치고 스크롤 */
  sectors.forEach(function (sector) {
    sector.addEventListener("click", function () {
      var target = document.getElementById(sector.dataset.target);
      if (!target) return;

      setOpen(target, true);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  /* 초기 상태 — HTML의 aria-expanded="true" 인 카드(=01)를 펼침 */
  var initial = cases.filter(function (caseEl) {
    return caseEl.querySelector(".case__head").getAttribute("aria-expanded") === "true";
  })[0] || cases[0];

  setOpen(initial, true);
})();

