/* ==========================================================================
   다입찰 — 블로그 목록 화면 동작
   · 모바일 메뉴 열기/닫기
   · 카테고리: 한 번에 하나만 선택, 좁은 화면에서 가로 슬라이드(마우스 드래그 포함)
   · 뉴스레터 구독: 같은 모달에서 ① 구독 신청 → ② 확인 대기
   · PMS 준비중 안내
   ========================================================================== */
(function () {
  "use strict";

  var menuBtn = document.querySelector(".gnb__menu");
  var mobileNav = document.getElementById("gnb-mobile");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      menuBtn.setAttribute("aria-label", open ? "메뉴 열기" : "메뉴 닫기");
      mobileNav.hidden = open;
    });
  }

  var cats = Array.prototype.slice.call(document.querySelectorAll(".cat"));
  cats.forEach(function (cat) {
    cat.addEventListener("click", function () {
      cats.forEach(function (c) { c.setAttribute("aria-pressed", String(c === cat)); });
    });
  });

  // 좁은 화면: 칩 줄을 마우스로 끌어서 넘기기 (터치는 기본 스크롤)
  var catBar = document.querySelector(".cats");
  if (catBar) {
    var startX = 0, startLeft = 0, moved = false, down = false;
    catBar.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || catBar.scrollWidth <= catBar.clientWidth) return;
      down = true; moved = false; startX = e.clientX; startLeft = catBar.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) { moved = true; catBar.classList.add("is-dragging"); }
      if (moved) catBar.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", function () {
      down = false;
      catBar.classList.remove("is-dragging");
    });
  }

  var modal = document.getElementById("nl-modal");
  var form = modal && modal.querySelector(".nl-form");
  if (modal && form) {
    var stepForm = modal.querySelector('[data-step="form"]');
    var stepSent = modal.querySelector('[data-step="sent"]');
    var lastFocus = null;
    var openModal = function () {
      lastFocus = document.activeElement;
      form.reset();
      stepForm.hidden = false;
      stepSent.hidden = true;
      modal.hidden = false;
      form.querySelector("#nl-email").focus();
      document.addEventListener("keydown", onKey);
    };
    var closeModal = function () {
      modal.hidden = true;
      document.removeEventListener("keydown", onKey);
      if (lastFocus) lastFocus.focus();
    };
    var onKey = function (e) { if (e.key === "Escape") closeModal(); };
    Array.prototype.forEach.call(document.querySelectorAll(".nl-open"), function (btn) {
      btn.addEventListener("click", openModal);
    });
    Array.prototype.forEach.call(modal.querySelectorAll("[data-close]"), function (el) {
      el.addEventListener("click", closeModal);
    });
    // 구독 신청 → 같은 모달에서 확인 대기 화면으로 전환
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      document.getElementById("nl-sent-email").textContent = form.querySelector("#nl-email").value.trim();
      stepForm.hidden = true;
      stepSent.hidden = false;
      stepSent.querySelector(".modal__title").focus();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-soon]"), function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      alert("PMS 준비중입니다");
    });
  });
})();
