/* ==========================================================================
   다입찰 — FAQ 상세(/faq/detail?id=…) 화면 동작
   · ?id= 로 질문 하나를 그린다 (데이터: js/faq-data.js)
   · 같은 분류의 다른 질문
   ========================================================================== */
(function () {
  "use strict";

  var FAQ = window.FAQ_DATA || [];
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var link = function (f) { return "faq-detail.html?id=" + encodeURIComponent(f.id); };

  var id = new URLSearchParams(location.search).get("id");
  var item = FAQ.filter(function (f) { return f.id === id; })[0];

  if (!item) {
    $(".faq-detail__inner").hidden = true;
    $(".faq-detail__missing").hidden = false;
    document.title = "질문을 찾을 수 없습니다 | 다입찰";
  } else {
    var listUrl = "faq.html?cls=" + encodeURIComponent(item.cls);
    document.title = item.q + " | 다입찰";

    var crumb = $(".faq-detail__crumb-cls");
    crumb.textContent = item.cls;
    $(".faq-detail__cls").textContent = item.cls;
    $(".faq-detail__title").textContent = item.q;
    var time = $(".faq-detail__meta time");
    time.textContent = item.updated;
    time.setAttribute("datetime", item.updated.replace(/\./g, "-"));
    $(".faq-detail__body").innerHTML = item.a;
    $(".faq-detail__back .btn").href = listUrl;

    var same = FAQ.filter(function (f) { return f.cls === item.cls; });

    // 같은 분류의 다른 질문
    var others = same.filter(function (f) { return f !== item; });
    var ul = $(".faq-detail__list");
    if (!others.length) $(".faq-detail__related").hidden = true;
    others.forEach(function (f) {
      var li = document.createElement("li");
      li.innerHTML = '<a href="' + link(f) + '">' + esc(f.q) + "</a>";
      ul.appendChild(li);
    });
  }

  // PMS 준비중 (모바일 메뉴는 design-system/ds.js)
  Array.prototype.forEach.call(document.querySelectorAll("[data-soon]"), function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); alert("PMS 준비중입니다"); });
  });
})();
