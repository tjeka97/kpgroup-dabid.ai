/* ==========================================================================
   다입찰 — 공지사항 목록 화면 동작
   · 모바일 메뉴 열기/닫기
   · 분류 탭: 한 번에 하나만 선택, 해당 분류만 걸러 보이기 · 페이지 나누기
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

  // 분류 탭 · 페이지 — 시안에서는 화면 안의 행을 걸러 보인다.
  // 실제 서버에서는 /notice?cls=…&page=… 로 목록을 다시 받는다
  var PER_PAGE = 10;
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var items = Array.prototype.slice.call(document.querySelectorAll(".rows > li"));
  var head = document.getElementById("list-title");
  var pager = document.querySelector(".pager");
  var empty = document.querySelector(".list__empty");
  var current = "전체", page = 1;

  var pagerBtn = function (label, target, opts) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pager__btn" + (opts.disabled ? " is-disabled" : "");
    if (opts.icon) {
      b.setAttribute("aria-label", label);
      b.innerHTML = '<span class="ico ico--' + opts.icon + '" aria-hidden="true"></span>';
    } else {
      b.textContent = label;
    }
    if (opts.current) b.setAttribute("aria-current", "page");
    if (opts.disabled) b.disabled = true;
    b.addEventListener("click", function () { page = target; render(); head.scrollIntoView({ block: "start" }); });
    return b;
  };

  var render = function () {
    var matched = items.filter(function (li) {
      return current === "전체" || li.querySelector(".row__cls").textContent === current;
    });
    var pages = Math.max(1, Math.ceil(matched.length / PER_PAGE));
    if (page > pages) page = pages;
    items.forEach(function (li) { li.hidden = true; });
    matched.slice((page - 1) * PER_PAGE, page * PER_PAGE).forEach(function (li) { li.hidden = false; });

    head.textContent = current + " " + matched.length + "건";
    if (empty) empty.hidden = matched.length > 0;

    if (pager) {
      pager.innerHTML = "";
      pager.appendChild(pagerBtn("이전 페이지", page - 1, { icon: "prev", disabled: page === 1 }));
      for (var i = 1; i <= pages; i++) pager.appendChild(pagerBtn(String(i), i, { current: i === page }));
      pager.appendChild(pagerBtn("다음 페이지", page + 1, { icon: "next", disabled: page === pages }));
    }
  };

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.setAttribute("aria-pressed", String(t === tab)); });
      current = tab.textContent.trim();
      page = 1;
      render();
    });
  });
  if (items.length) render();


  Array.prototype.forEach.call(document.querySelectorAll("[data-soon]"), function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      alert("PMS 준비중입니다");
    });
  });
})();
