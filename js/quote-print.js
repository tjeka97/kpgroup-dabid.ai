/* 견적서 출력 — 요금 안내 페이지의 견적서 출력 모달에서 넘긴 값(p: 요금제, c: 결제 주기)으로 양식을 채우고 인쇄 창을 엽니다. */
(function () {
  "use strict";
  var plans = { 1: ["Start", 49000], 2: ["Standard / 선행 정보형", 129000], 3: ["Standard / 결과형", 129000], 4: ["Pro", 299000] };
  var q = new URLSearchParams(location.search);
  var p = plans[q.get("p")] ? q.get("p") : "2";
  var yr = q.get("c") !== "month";
  var m = plans[p][1];
  var list = yr ? m * 12 : m, disc = yr ? m * 2 : 0, supply = list - disc, vat = Math.round(supply * 0.1), total = supply + vat;
  var n = function (x) { return x.toLocaleString("ko-KR"); };
  var two = function (x) { return String(x).padStart(2, "0"); };

  function kor(x) {
    var d = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"], u = ["", "십", "백", "천"], big = ["", "만", "억", "조"], s = "";
    for (var g = 0; x > 0; g++, x = Math.floor(x / 10000)) {
      var c = x % 10000, part = "";
      for (var i = 0; i < 4; i++, c = Math.floor(c / 10)) { var k = c % 10; if (k) part = d[k] + u[i] + part; }
      if (part) s = part + big[g] + s;
    }
    return (s || "영") + "원";
  }

  var t = new Date();
  var f = {
    no: "DQ-" + t.getFullYear() + two(t.getMonth() + 1) + two(t.getDate()) + "-" + two(t.getHours()) + two(t.getMinutes()),
    dk: t.getFullYear() + "년 " + (t.getMonth() + 1) + "월 " + t.getDate() + "일",
    kor: kor(total).replace(/원$/, ""), total: n(total), list: n(list), disc: "−" + n(disc),
    supply: n(supply), vat: n(vat), name: plans[p][0], cyc: yr ? "연간 결제" : "월간 결제", m: n(m)
  };
  Array.prototype.forEach.call(document.querySelectorAll("[data-f]"), function (el) { el.textContent = f[el.getAttribute("data-f")]; });

  var rows = [["다입찰 " + plans[p][0], yr ? "연간 결제 (12개월)" : "월간 결제 (1개월)", yr ? 12 : 1, n(m), n(list), "정가", ""]];
  if (yr) rows.push(["연간 결제 할인", "2개월 이용료 할인", 2, "−" + n(m), "−" + n(disc), "", "color:#d92d20"]);
  while (rows.length < 8) rows.push(null);
  document.getElementById("rows").innerHTML = rows.map(function (r, i) {
    if (!r) return "<tr>" + "<td></td>".repeat(8) + "</tr>";
    return '<tr><td class="c">' + (i + 1) + "</td><td>" + r[0] + "</td><td>" + r[1] + '</td><td class="c">' + r[2] + '</td><td class="c">개월</td><td class="r">' + r[3] + '</td><td class="r" style="' + r[6] + '">' + r[4] + '</td><td class="c" style="font-size:10.5px">' + r[5] + "</td></tr>";
  }).join("");
  if (!yr) { document.getElementById("discRow").remove(); document.getElementById("discNote").remove(); }
  document.title = "견적서_" + plans[p][0].replace(/[ \/]+/g, "_") + "_" + (yr ? "연간" : "월간");

  if (q.get("print") !== "0") {
    var go = function () { setTimeout(function () { window.print(); }, 200); };
    (document.fonts && document.fonts.ready) ? document.fonts.ready.then(go) : window.addEventListener("load", go);
  }
})();
