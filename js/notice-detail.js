/* ==========================================================================
   다입찰 — 공지사항 상세 화면 동작
   · 모바일 메뉴 열기/닫기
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


  Array.prototype.forEach.call(document.querySelectorAll("[data-soon]"), function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      alert("PMS 준비중입니다");
    });
  });
})();
