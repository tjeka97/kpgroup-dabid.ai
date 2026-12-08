/* ==========================================================================
   다입찰 — 블로그 글 상세 화면 동작
   · 모바일 메뉴 열기/닫기
   · 공유: 링크 복사 + 토스트 알림
   · 목차: 접기/펼치기(본문 가운데 정렬), 선택 표시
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

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy-link]"), function (btn) {
    var toast = btn.parentNode.querySelector(".toast");
    btn.addEventListener("click", function () {
      var show = function () {
        toast.hidden = true;
        void toast.offsetWidth;
        toast.hidden = false;
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { toast.hidden = true; }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(location.href).then(show, show);
      else {
        var t = document.createElement("textarea");
        t.value = location.href;
        document.body.appendChild(t);
        t.select();
        try { document.execCommand("copy"); } catch (e) {}
        t.remove();
        show();
      }
    });
  });

  var layout = document.querySelector(".post-layout");
  if (layout) {
    Array.prototype.forEach.call(document.querySelectorAll(".sidetog, .sideopen"), function (btn) {
      btn.addEventListener("click", function () {
        var on = layout.classList.toggle("is-focus");
        var next = document.querySelector(on ? ".sideopen" : ".sidetog");
        if (next) next.focus();
      });
    });
  }

  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc__link"));
  tocLinks.forEach(function (a) {
    a.addEventListener("click", function () {
      tocLinks.forEach(function (x) { x.classList.toggle("is-active", x === a); });
    });
  });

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
