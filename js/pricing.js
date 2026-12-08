/* ==========================================================================
   다입찰 — 요금 안내 화면 동작
   · 결제 주기 전환: 월간결제 / 연간결제 (금액 · 결제 안내 문구 교체)
   · 전체 기능 비교: 표 접기 / 펼치기
   ========================================================================== */
(function () {
  "use strict";

  var btns = Array.prototype.slice.call(document.querySelectorAll(".cycle__btn"));
  btns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cycle = btn.getAttribute("data-cycle");
      btns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-month]"), function (el) {
        el.textContent = el.getAttribute("data-" + cycle);
      });
    });
  });
})();


/* 전체 기능 비교 — 처음엔 접혀 있고, 제목을 누르면 펼친다 */
(function () {
  "use strict";

  var btn = document.querySelector(".cmp__toggle");
  var body = document.getElementById("cmp-body");
  if (!btn || !body) return;

  btn.addEventListener("click", function () {
    var open = btn.getAttribute("aria-expanded") !== "true";
    body.classList.toggle("is-closed", !open);
    btn.setAttribute("aria-expanded", String(open));
  });
})();


/* 견적서 출력 — 요금제 · 결제 주기를 고르면 견적서가 바뀌고, 출력 버튼으로 견적서만 인쇄한다 */
(function () {
  "use strict";

  var openBtn = document.querySelector(".quote-btn");
  var modal = document.querySelector(".qm--quote");
  if (!openBtn || !modal) return;

  var plans = { 1: ["Start", 49000], 2: ["Standard / 선행 정보형", 129000], 3: ["Standard / 결과형", 129000], 4: ["Pro", 299000] };
  var won = function (n) { return n.toLocaleString("ko-KR") + "원"; };
  var two = function (n) { return String(n).padStart(2, "0"); };

  function render() {
    var sel = modal.querySelector('select[name="qplan"]');
    var p = (sel && sel.value) || "2";
    var yr = ((modal.querySelector('input[name="qcycle"]:checked') || {}).value || "year") === "year";
    var m = plans[p][1];
    var list = yr ? m * 12 : m, disc = yr ? m * 2 : 0, supply = list - disc, vat = Math.round(supply * 0.1);
    var d = new Date();
    var v = {
      name: plans[p][0], cycle: yr ? "연간 결제 (12개월)" : "월간 결제 (1개월)", list: won(list),
      disc: disc ? "− " + won(disc) + " (2개월)" : "없음", supply: won(supply), vat: won(vat), total: won(supply + vat),
      date: d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate())
    };
    Array.prototype.forEach.call(modal.querySelectorAll("[data-q]"), function (el) { el.textContent = v[el.getAttribute("data-q")]; });
  }

  function open() {
    var cur = document.querySelector('.cycle__btn.is-on');
    var c = modal.querySelector('input[name="qcycle"][value="' + (cur ? cur.getAttribute("data-cycle") : "year") + '"]');
    if (c) c.checked = true;
    render();
    modal.hidden = false;
    modal.classList.add("is-open");
    modal.querySelector(".qm__x").focus();
  }
  function close() {
    modal.classList.remove("is-open");
    modal.hidden = true;
    openBtn.focus();
  }

  openBtn.addEventListener("click", open);
  modal.addEventListener("change", render);
  modal.querySelector(".qm__dim").addEventListener("click", close);
  modal.querySelector(".qm__x").addEventListener("click", close);
  modal.querySelector(".qm__btn--line").addEventListener("click", close);
  modal.querySelector(".qm__btn--primary").addEventListener("click", function () {
    var sel = modal.querySelector('select[name="qplan"]');
    var cyc = (modal.querySelector('input[name="qcycle"]:checked') || {}).value || "year";
    window.open("quote-print.html?p=" + ((sel && sel.value) || "2") + "&c=" + cyc, "_blank");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });
})();


/* 모바일 요금 카드 — 카드마다 더보기 / 접기 (기본 접힘) */
(function () {
  "use strict";

  var table = document.querySelector(".splan");
  if (!table) return;

  Array.prototype.forEach.call(document.querySelectorAll(".sp-mmore"), function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      table.classList.toggle("mopen-" + btn.getAttribute("data-card"), open);
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector("span").textContent = open ? "접기" : "더보기";
    });
  });
})();


/* 도입 문의 — 「도입 문의하기」 버튼으로 열고, 보내면 접수 완료 화면으로 바꾼다 */
(function () {
  "use strict";

  var modal = document.querySelector(".iq");
  var openers = document.querySelectorAll("[data-inq]");
  if (!modal || !openers.length) return;
  var last = null;

  function open(e) {
    last = e.currentTarget;
    modal.classList.remove("is-done");
    modal.hidden = false;
    modal.classList.add("is-open");
    modal.querySelector(".qm__x").focus();
  }
  function close() {
    modal.classList.remove("is-open");
    modal.hidden = true;
    if (last) last.focus();
  }

  Array.prototype.forEach.call(openers, function (b) { b.addEventListener("click", open); });
  modal.querySelector(".qm__dim").addEventListener("click", close);
  modal.querySelector(".qm__x").addEventListener("click", close);
  modal.querySelector(".iq__form .qm__btn--line").addEventListener("click", close);
  modal.querySelector(".iq__done .qm__btn--primary").addEventListener("click", close);
  modal.querySelector(".iq__form .qm__btn--primary").addEventListener("click", function () {
    var bad = Array.prototype.filter.call(modal.querySelectorAll(".iq__form [required]"), function (el) { return !el.checkValidity(); });
    if (bad.length) { bad[0].reportValidity(); return; }
    modal.classList.add("is-done");
  });
  /* 개인정보 처리방침 전문 */
  var pv = document.querySelector(".pv"), pvDim = document.querySelector(".pv-dim"), pvBtn = modal.querySelector(".iq__more");
  function pvOpen(e) { e.preventDefault(); pv.classList.add("is-open"); pvDim.classList.add("is-open"); pv.querySelector(".pv__btn").focus(); }
  function pvClose() { pv.classList.remove("is-open"); pvDim.classList.remove("is-open"); if (pvBtn) pvBtn.focus(); }
  if (pv && pvDim && pvBtn) {
    pvBtn.addEventListener("click", pvOpen);
    pvDim.addEventListener("click", pvClose);
    pv.querySelector(".pv__btn").addEventListener("click", pvClose);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (pv && pv.classList.contains("is-open")) { pvClose(); return; }
    if (!modal.hidden) close();
  });
})();
