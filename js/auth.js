/* 다입찰 로그인 · 회원가입 화면 동작 (서버 연결 없는 화면 시안용)
   - 로그인: 입력 확인만 하고 이동하지 않음
   - 회원가입: 약관 → 기업 → 기본 3단계, 인증 코드는 화면에서만 흉내 냄 */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 준비중 링크 (ID 찾기 · 비밀번호 찾기 · 약관 전문) */
  $$("[data-soon]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      alert(el.getAttribute("data-soon") + " 화면은 준비중입니다");
    });
  });

  /* ---------- 로그인 ---------- */
  var login = $("#login-form");
  if (login) {
    login.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = false;
      $$(".bc-ainp", login).forEach(function (inp) {
        var ng = !inp.value.trim() || (inp.type === "email" && !inp.checkValidity());
        inp.classList.toggle("is-bad", ng);
        if (ng && !bad) { inp.focus(); bad = true; }
      });
    });
    $$(".bc-ainp", login).forEach(function (inp) {
      inp.addEventListener("input", function () { inp.classList.remove("is-bad"); });
    });
    return;
  }

  /* ---------- 회원가입 ---------- */
  var cards = $$("[data-step]");
  if (!cards.length) return;
  var LABELS = ["약관", "기업", "기본"];

  function renderSteps(cur) {
    $$(".bc-steps").forEach(function (box) {
      box.innerHTML = LABELS.map(function (lb, i) {
        var n = i + 1, st = n < cur ? " is-done" : n === cur ? " is-on" : "";
        var bar = i > 0 ? '<span class="bc-bar' + (n <= cur ? " is-done" : "") + '"></span>' : "";
        return bar + '<span class="bc-s' + st + '"><span class="bc-n">' + (n < cur ? "✓" : n) + '</span><span class="bc-slb">' + lb + "</span></span>";
      }).join("");
    });
  }
  function go(n) {
    cards.forEach(function (c) { c.hidden = c.getAttribute("data-step") !== String(n); });
    renderSteps(n);
    window.scrollTo(0, 0);
  }
  $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(+b.getAttribute("data-go")); }); });
  go(1);

  /* 1단계: 약관 */
  var all = $("#agree-all"), agrees = $$(".agree"), next1 = $("#step1-next");
  function syncAgree() {
    all.checked = agrees.every(function (a) { return a.checked; });
    next1.disabled = !agrees.filter(function (a) { return a.hasAttribute("data-req"); }).every(function (a) { return a.checked; });
  }
  all.addEventListener("change", function () { agrees.forEach(function (a) { a.checked = all.checked; }); syncAgree(); });
  agrees.forEach(function (a) { a.addEventListener("change", syncAgree); });
  next1.addEventListener("click", function () { go(2); });

  /* 2단계: 기업 — 숫자 10자리면 확인됨으로 처리 */
  var company = $("#bc-su-company"), bizno = $("#bc-su-bizno"), bizBtn = $("#biz-check"), next2 = $("#step2-next");
  var bizOk = false;
  function digits(v) { return v.replace(/\D/g, ""); }
  function sync2() {
    bizBtn.disabled = digits(bizno.value).length !== 10;
    next2.disabled = !(bizOk && company.value.trim());
  }
  bizno.addEventListener("input", function () {
    var d = digits(bizno.value).slice(0, 10);
    bizno.value = d.length > 5 ? d.slice(0, 3) + "-" + d.slice(3, 5) + "-" + d.slice(5) : d.length > 3 ? d.slice(0, 3) + "-" + d.slice(3) : d;
    bizOk = false; $("#biz-ok").hidden = true; $("#biz-help").hidden = false; sync2();
  });
  company.addEventListener("input", sync2);
  bizBtn.addEventListener("click", function () { bizOk = true; $("#biz-ok").hidden = false; $("#biz-help").hidden = true; sync2(); });
  next2.addEventListener("click", function () { go(3); });

  /* 3단계: 이메일 · 연락처 인증 (화면용 흉내) */
  var verified = { "이메일": false, "연락처": false };
  var phone = $("#bc-su-phone");
  $$("[data-verify]").forEach(function (box) {
    var key = box.getAttribute("data-verify");
    var inp = $(".bc-arow2 .bc-ainp", box), send = $("[data-send]", box), wrap = $(".bc-codewrap", box);
    var code = $("[data-code]", box), vbtn = $("[data-verify-btn]", box), timer = $("[data-timer]", box), sends = $("[data-sends]", box);
    var count = 0, left = 0, tick = null;
    function canSend() {
      return key === "이메일" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()) : /^010\d{8}$/.test(digits(inp.value));
    }
    function syncSend() { send.disabled = inp.disabled || verified[key] || !canSend() || count >= 3; }
    inp.addEventListener("input", function () {
      if (key === "연락처") inp.value = digits(inp.value).slice(0, 11);
      syncSend();
    });
    send.addEventListener("click", function () {
      count += 1; left = 300; sends.textContent = count; send.textContent = "다시";
      wrap.hidden = false; $("[data-help]", box).hidden = true; code.value = ""; vbtn.disabled = true; code.focus();
      clearInterval(tick);
      timer.textContent = "5:00";
      tick = setInterval(function () {
        left = Math.max(0, left - 1);
        timer.textContent = Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2);
        if (!left) clearInterval(tick);
      }, 1000);
      syncSend();
    });
    code.addEventListener("input", function () { code.value = digits(code.value).slice(0, 6); vbtn.disabled = code.value.length !== 6; });
    vbtn.addEventListener("click", function () {
      clearInterval(tick); verified[key] = true;
      wrap.hidden = true; inp.disabled = true; $("[data-ok]", box).hidden = false; syncSend();
      if (key === "이메일") {
        phone.disabled = false; var w = $("[data-phone-wait]"); if (w) w.hidden = true;
      }
      $("#step3-err").hidden = true;
    });
  });

  /* 비밀번호 규칙 */
  var pw = $("#bc-su-pw"), pw2 = $("#bc-su-pw2"), match = $("#pw-match");
  var RULES = { len: function (v) { return v.length >= 10; }, upper: function (v) { return /[A-Z]/.test(v); }, lower: function (v) { return /[a-z]/.test(v); }, num: function (v) { return /[0-9]/.test(v); }, sym: function (v) { return /[^A-Za-z0-9]/.test(v); } };
  function syncPw() {
    $$("#pw-rules [data-rule]").forEach(function (s) { s.classList.toggle("is-ok", RULES[s.getAttribute("data-rule")](pw.value)); });
    if (!pw2.value) { match.hidden = true; pw2.classList.remove("is-bad"); return; }
    var same = pw.value === pw2.value;
    match.hidden = false;
    match.className = "bc-ahelp " + (same ? "is-ok" : "is-err");
    match.textContent = same ? "두 번 넣으신 비밀번호가 같습니다" : "두 번 넣으신 비밀번호가 다릅니다";
    pw2.classList.toggle("is-bad", !same);
  }
  pw.addEventListener("input", syncPw); pw2.addEventListener("input", syncPw);

  /* 가입 완료 */
  var name = $("#bc-su-name");
  name.addEventListener("input", function () { if (name.value.trim()) name.classList.remove("is-bad"); });
  $("#signup-done").addEventListener("click", function () {
    var pwOk = Object.keys(RULES).every(function (k) { return RULES[k](pw.value); }) && pw.value === pw2.value;
    var msg = "";
    if (!verified["이메일"]) msg = "이메일 인증을 마쳐야 가입이 완료됩니다.";
    else if (!verified["연락처"]) msg = "번호 소유 확인을 마쳐야 가입이 완료됩니다.";
    else if (!name.value.trim() || !pwOk) msg = "남은 칸을 채워 주세요.";
    name.classList.toggle("is-bad", !name.value.trim());
    if (msg) { $("#step3-err-msg").textContent = msg; $("#step3-err").hidden = false; return; }
    location.href = "onboarding-welcome.html";
  });
})();
