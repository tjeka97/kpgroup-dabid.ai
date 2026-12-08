/* ==========================================================================
   다입찰 — 자주 묻는 질문(/faq) 화면 동작
   · PMS 준비중 안내 (모바일 메뉴는 design-system/ds.js)
   · 분류 탭 + 실시간 검색(질문·답변, 키워드 강조)
   · 항목 단위 딥링크 (#q-…) · URL에 ?cls=&q= 반영
   실제 서비스에서는 FAQ 데이터를 백오피스 API로 받는다 (기능정의서 4절)
   ========================================================================== */
(function () {
  "use strict";

  var FAQ = window.FAQ_DATA;

  var $ = function (s) { return document.querySelector(s); };
  var list = $("#faq-items"), head = $("#list-title"), empty = $(".faq__empty");
  var input = $("#faq-q"), clearBtn = $(".faq-search__clear");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".faq__tabs .tab"));
  var params = new URLSearchParams(location.search);
  var cls = params.get("cls") || "전체", query = params.get("q") || "";
  var PER_PAGE = 10, page = Math.max(1, parseInt(params.get("page"), 10) || 1);
  var pager = $(".faq__pager");

  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var reEsc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  var strip = function (h) { var d = document.createElement("div"); d.innerHTML = h; return d.textContent; };

  // 텍스트 노드만 강조 — 링크·태그는 건드리지 않는다
  var highlight = function (root, term) {
    if (!term) return;
    var re = new RegExp(reEsc(term), "gi");
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      if (!re.test(n.nodeValue)) return;
      re.lastIndex = 0;
      var span = document.createElement("span");
      span.innerHTML = esc(n.nodeValue).replace(new RegExp(reEsc(esc(term)), "gi"), "<mark>$&</mark>");
      n.parentNode.replaceChild(span, n);
    });
  };

  var syncUrl = function () {
    var p = new URLSearchParams();
    if (cls !== "전체") p.set("cls", cls);
    if (query) p.set("q", query);
    if (page > 1) p.set("page", page);
    var s = p.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
  };

  var render = function () {
    var term = query.trim().toLowerCase();
    var matched = FAQ.filter(function (f) {
      if (cls !== "전체" && f.cls !== cls) return false;
      return !term || (f.q + " " + strip(f.a)).toLowerCase().indexOf(term) > -1;
    });

    // 페이지 — 한 페이지 10개
    var pages = Math.max(1, Math.ceil(matched.length / PER_PAGE));
    if (page > pages) page = pages;

    list.innerHTML = "";
    matched.slice((page - 1) * PER_PAGE, page * PER_PAGE).forEach(function (f) {
      // design-system 아코디언: details.acc__item > summary.acc__q + .acc__a
      var wrap = document.createElement("div");
      wrap.innerHTML =
        '<details class="acc__item" id="q-' + f.id + '"><summary class="acc__q">' +
        '<span class="acc__cls">' + f.cls + '</span><span class="acc__text">' + esc(f.q) + '</span></summary>' +
        '<div class="acc__a">' + f.a + '<a class="acc__more" href="faq-detail.html?id=' + f.id + '">자세히 보기 →</a></div></details>';
      var item = wrap.firstChild;
      highlight(item, query.trim());
      list.appendChild(item);
    });

    head.textContent = term ? "‘" + query.trim() + "’ 검색 결과 " + matched.length + "건" : cls + " " + matched.length + "건";
    empty.hidden = matched.length > 0;
    empty.querySelector("strong").textContent = query.trim() || cls;
    clearBtn.hidden = !query;
    renderPager(pages);
    syncUrl();
  };

  // 페이지 번호 — design-system .pager (a, 현재 페이지 aria-current)
  var pagerLink = function (label, target, opts) {
    var a = document.createElement("a");
    a.href = "#list-title";
    if (opts.icon) {
      a.setAttribute("aria-label", label);
      a.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + opts.icon + '"/></svg>';
    } else {
      a.textContent = label;
    }
    if (opts.current) a.setAttribute("aria-current", "page");
    if (opts.disabled) { a.className = "is-disabled"; a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); }
    else a.addEventListener("click", function (e) {
      e.preventDefault();
      page = target;
      history.replaceState(null, "", location.pathname + location.search);
      render();
      head.scrollIntoView({ block: "start" });
    });
    return a;
  };
  var renderPager = function (pages) {
    pager.innerHTML = "";
    pager.hidden = pages < 2;
    if (pages < 2) return;
    pager.appendChild(pagerLink("이전 페이지", page - 1, { icon: "m15 6-6 6 6 6", disabled: page === 1 }));
    for (var i = 1; i <= pages; i++) pager.appendChild(pagerLink(String(i), i, { current: i === page }));
    pager.appendChild(pagerLink("다음 페이지", page + 1, { icon: "m9 6 6 6-6 6", disabled: page === pages }));
  };

  // 분류 탭 — 이름 옆에 건수
  tabs.forEach(function (tab) {
    var name = tab.textContent.trim();
    tab.dataset.cls = name;
    var n = name === "전체" ? FAQ.length : FAQ.filter(function (f) { return f.cls === name; }).length;
    tab.innerHTML = "<span>" + name + '</span><span class="tab__count">' + n + "</span>";
    tab.setAttribute("aria-selected", String(name === cls));
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      cls = name;
      page = 1;
      render();
    });
  });

  input.value = query;
  input.addEventListener("input", function () { query = input.value; page = 1; render(); });
  input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = query = ""; page = 1; render(); } });
  clearBtn.addEventListener("click", function () { input.value = query = ""; page = 1; render(); input.focus(); });

  // 항목을 펼치면 주소에 #q-… 를 남겨 공유할 수 있게 한다
  list.addEventListener("toggle", function (e) {
    if (e.target.open) history.replaceState(null, "", location.pathname + location.search + "#" + e.target.id);
  }, true);

  // 딥링크 진입: 질문이 다른 페이지에 있으면 그 페이지부터 연다
  if (location.hash.indexOf("#q-") === 0) {
    var hid = location.hash.slice(3);
    var pos = FAQ.filter(function (f) { return cls === "전체" || f.cls === cls; }).map(function (f) { return f.id; }).indexOf(hid);
    if (pos > -1 && !query) page = Math.floor(pos / PER_PAGE) + 1;
  }
  render();

  // 딥링크 진입: 해당 질문 펼치고 스크롤
  if (location.hash.indexOf("#q-") === 0) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) { target.open = true; target.scrollIntoView({ block: "start" }); }
  }

  // 모바일 메뉴는 design-system/ds.js 가 처리한다. 여기서는 PMS 준비중 안내만
  Array.prototype.forEach.call(document.querySelectorAll("[data-soon]"), function (link) {
    link.addEventListener("click", function (e) { e.preventDefault(); alert("PMS 준비중입니다"); });
  });
})();
