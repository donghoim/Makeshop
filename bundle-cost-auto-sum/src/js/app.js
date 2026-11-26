/* 묶음상품 등록·수정 목업 — 원본 요청 구입원가·구성 상품 금액 합계 자동합계
   정책 번호는 사양 정의서 14장 정책 원장(POL) 기준입니다.
   - 안내값: 입력 칸이 비어 있으면 미리보기 칸과 같은 합계를 흐린 글자로 표시(POL-001, POL-002, POL-004)
   - 저장: 비운 칸은 저장 시점 합계(개선 후) / 0(현행), 값이 있는 칸은 입력값(POL-006, POL-007)
   - 저장값 0도 저장값으로 표시(POL-003, POL-008), 구성상품 가격이 바뀌어도 저장값 유지(POL-009) */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const won = (n) => Number(n).toLocaleString("ko-KR");

  let S;
  function base() {
    return {
      mode: S ? S.mode : "tobe",
      page: "ins", tab: "bundle",
      products: clone(window.MOCK.products),
      items: [], buy: "", price: "", total: "0", name: "",
      saved: null,
    };
  }
  const prod = (uid) => S.products.find((p) => p.uid === uid);
  const byKey = (k) => S.products.find((p) => p.key === k);

  /* ---------- 계산 ---------- */
  // 미리보기 = 구성상품 금액 × 묶음수량 합계. 구입원가가 없는 구성상품은 0으로 합산(현행 미리보기와 같음)
  function sums() {
    let buy = 0, price = 0;
    S.items.forEach((it) => { const p = prod(it.uid); const q = Math.max(0, parseInt(it.qty, 10) || 0); buy += (p.cost || 0) * q; price += p.price * q; });
    return { buy, price };
  }

  /* ---------- 화면 ---------- */
  function presetName() {
    if (S.page === "upd") return "상품 수정";
    return "상품 등록";
  }
  function render() {
    document.querySelectorAll("#lnb-ins,#lnb-upd").forEach((a) => a.classList.toggle("on", a.id === "lnb-" + S.page));
    $("quick-save").textContent = S.page === "upd" ? "상품수정›" : "상품등록›";
    const title = presetName();
    let h = '<div class="location"><b>›</b> 상품 &gt; 상품 관리 &gt; ' + title + "</div>";
    h += '<div class="page_title"><div class="t"><b>' + title + "</b><span>" + (S.page === "upd" ? "쇼핑몰에 등록되어 있는 상품을 수정/삭제 하실 수 있습니다." : "쇼핑몰에서 판매할 상품을 신규 등록 하실 수 있습니다.") + '</span></div><button type="button" class="btn-env" data-act="noop">⌄ 환경설정</button></div>';
    if (S.page === "upd") h += '<div class="selected-prd" id="selected-prd"><span>등록상품 선택</span><b>' + esc(window.MOCK.bundle.name) + "</b><span>(" + window.MOCK.bundle.uid + ")</span><span>· 묶음상품</span></div>";
    h += '<h3 class="sec first">상품 기본 정보 <button type="button" class="btn-manual" data-act="noop">매뉴얼</button></h3>';
    if (S.page === "ins") {
      h += '<div class="regtab" id="regtab"><button type="button" data-tab="basic" class="' + (S.tab === "basic" ? "on" : "") + '">기본상품 등록</button><button type="button" data-tab="set">세트상품 등록</button><button type="button" id="tab-bundle" data-tab="bundle" class="' + (S.tab === "bundle" ? "on" : "") + '">묶음상품 등록</button>' +
        (S.tab === "basic" ? '<button type="button" class="other" data-act="noop">다른 상품 정보 가져오기 ›</button>' : "") + '<span class="req">* 필수항목</span></div>';
    }
    h += basicInfo();
    h += S.tab === "basic" && S.page === "ins" ? basicPrice() : bundleSections();
    h += '<h3 class="sec">개별옵션설정</h3><div class="collapsed">기존 영역(변경 없음) · 목업에서는 접어 두었습니다.</div>';
    h += '<h3 class="sec">추가 구성 상품 설정</h3><div class="collapsed">기존 영역(변경 없음) · 목업에서는 접어 두었습니다.</div>';
    h += '<div class="btn-area"><button type="button" class="btn-reg" id="btn-save" data-act="save">' + title + "</button></div>";
    $("main").innerHTML = h;
    refresh();
  }
  function basicInfo() {
    const nm = esc(S.page === "upd" ? window.MOCK.bundle.name : S.name);
    return '<div class="table-type01"><table><tbody>' +
      '<tr><th class="req">기본 상품명 <span class="cnt">( ' + nm.length + ' / 250)</span></th><td><input type="text" class="full" id="f-name" value="' + nm + '" aria-label="기본 상품명"></td></tr>' +
      '<tr><th>추가 상품명 <span class="cnt">( 0 / 250)</span></th><td><textarea class="full" aria-label="추가 상품명"></textarea></td></tr>' +
      '<tr><th>상품무게<span class="helper">?</span></th><td><input type="text" class="txt" value="0" style="width:70px;text-align:right" aria-label="상품무게"><div class="txt-blu">- 무게 별 차등 배송비 설정 시, 배송비 책정에 기준이 되는 정보이니 정확히 입력 해주세요.</div></td></tr>' +
      '<tr><th>제조원</th><td><input type="text" class="mid" aria-label="제조원"> &nbsp; 원산지 <input type="text" class="mid" aria-label="원산지"></td></tr>' +
      '<tr><th>브랜드</th><td><input type="text" class="mid" aria-label="브랜드"> &nbsp; 모델명 <input type="text" class="mid" aria-label="모델명"></td></tr>' +
      "</tbody></table></div>";
  }
  function basicPrice() {
    return '<div class="table-type01" style="border-top:0;margin-top:0"><table><tbody id="basic-price"><tr><th class="req">가격설정</th><td>' +
      '<div>* 판매가격 <input type="text" class="txt" aria-label="판매가격"> <span class="txt-blu">쇼핑몰에 실제 판매할 가격</span></div>' +
      '<div>* 소비자가격 <input type="text" class="txt" value="0" style="text-align:right" aria-label="소비자가격"> <span class="txt-blu">시중에 판매되는 가격, 0입력시 노출 안됨</span></div>' +
      '<div>&nbsp;&nbsp;구입원가 &nbsp;&nbsp;<input type="text" class="txt" aria-label="구입원가"> <span class="txt-blu">운영자가 구입한 가격</span></div>' +
      '<div><label><input type="checkbox"> 가격 대체 문구</label> <span class="gray-box"></span> <span class="txt-blu">가격대신 보여질 문구를 노출할 때 입력, 주문불가</span></div>' +
      '</td></tr></tbody></table></div><p class="txt-blu" style="margin-top:8px">기본상품(일반상품) 가격 입력은 이번 변경 대상이 아닙니다(현행 유지).</p>';
  }
  function bundleSections() {
    let h = '<h3 class="sec">묶음 상품 구성 설정</h3><div class="upper-control"><button type="button" class="btn-fold" data-act="noop">닫기 ▾</button></div>';
    h += '<div class="table-type01" style="margin-top:0"><table><tbody><tr><th>묶음 상품 구성</th><td><button type="button" class="btn-blue-s" id="btn-pick" data-act="pick">상품 선택</button></td></tr></tbody></table></div>';
    h += '<div class="table-type03"><table id="bundle-list"><thead><tr><th style="width:34px">이동</th><th>상품명/상품번호</th><th style="width:64px">판매가</th><th style="width:66px">진열상태</th><th style="width:66px">판매상태</th><th style="width:82px">묶음수량</th><th style="width:34px">삭제</th></tr></thead><tbody>';
    if (!S.items.length) h += '<tr class="empty"><td colspan="7">등록된 상품 내역이 없습니다.</td></tr>';
    S.items.forEach((it, i) => {
      const p = prod(it.uid);
      h += '<tr data-row="' + i + '"><td><button type="button" class="mv" data-act="noop" aria-label="순서 이동">⇕</button></td><td class="l"><div class="prd"><span class="thumb">IMG</span><div><a class="nm">' + esc(p.name) + '</a><br><a class="uid">(' + p.uid + ")</a>" +
        p.opts.map((o) => '<div class="opt">- ' + esc(o) + "</div>").join("") + "</div></div></td><td>" + p.price + "</td><td>" + p.display + "</td><td>" + p.sale + '</td><td><input type="text" class="qty" inputmode="numeric" data-qty="' + i + '" value="' + esc(it.qty) + '" aria-label="' + esc(p.name) + ' 묶음수량">개</td><td><button type="button" class="del" data-act="del" data-i="' + i + '" aria-label="삭제">✕</button></td></tr>';
    });
    h += '</tbody></table><div class="list-bottom"><button type="button" class="btn20" data-act="del-all">전체 삭제</button></div></div>';

    h += '<h3 class="sec">묶음 상품 판매 설정</h3><div class="upper-control"><button type="button" class="btn-fold" data-act="noop">닫기 ▾</button></div>';
    h += '<div class="table-type01" style="margin-top:0"><table><tbody>' +
      '<tr id="row-price"><th>가격 설정<span class="helper" title="묶음 상품으로 판매될 최종판매가를 직접 입력/수정이 가능합니다. 최종판매가는 쇼핑몰에 실제 판매할 가격입니다.">?</span></th><td><div class="table-type02"><table><tbody>' +
      '<tr id="r-buy"><th>구성 상품 원가</th><td><input type="text" class="txt" id="pv-buy" disabled aria-label="구성 상품 원가 미리보기"><span class="unit">원</span><input type="text" class="txt" id="in-buy" data-field="buy" inputmode="numeric" aria-label="구성 상품 원가 입력"><span class="unit">원</span></td></tr>' +
      '<tr id="r-price"><th>구성 상품 금액 합계</th><td><input type="text" class="txt" id="pv-price" disabled aria-label="구성 상품 금액 합계 미리보기"><span class="unit">원</span><input type="text" class="txt" id="in-price" data-field="price" inputmode="numeric" aria-label="구성 상품 금액 합계 입력"><span class="unit">원</span></td></tr>' +
      '<tr id="r-total"><th>최종 판매가</th><td><input type="text" class="txt" id="in-total" data-field="total" inputmode="numeric" aria-label="최종 판매가"><span class="unit">원</span></td></tr>' +
      "</tbody></table></div></td></tr>" +
      '<tr><th>판매가 대체문구 설정</th><td><label><input type="checkbox"> 판매가 대체 문구</label> <span class="gray-box"></span> <span class="txt-blu">가격 대신 노출할 때 입력, 주문불가</span></td></tr>' +
      '<tr><th>적립금<span class="helper">?</span></th><td><select class="sel"><option>기본적립금</option></select> <input type="text" class="txt" style="width:76px"> <select class="sel"><option>원</option></select> = <input type="text" class="txt" style="width:76px"></td></tr>' +
      '<tr><th>포인트<span class="helper">?</span></th><td><input type="text" class="txt" value="0" style="width:76px;text-align:right"> <select class="sel"><option>원</option></select> = <input type="text" class="txt" value="0" style="width:76px;text-align:right"></td></tr>' +
      '<tr><th>상품별 그룹 혜택 설정<span class="helper">?</span></th><td><label><input type="radio" name="grp" checked> 사용안함</label> &nbsp; <label><input type="radio" name="grp"> 사용함</label></td></tr>' +
      "</tbody></table></div>";
    return h;
  }
  // 입력 중 포커스를 잃지 않도록 미리보기·안내값·입력값만 갱신
  function refresh() {
    if (!$("pv-buy")) return;
    const s = sums();
    $("pv-buy").value = s.buy; $("pv-price").value = s.price;
    $("in-buy").placeholder = s.buy; $("in-price").placeholder = s.price; // 안내값(POL-001, POL-002, POL-004)
    if (document.activeElement !== $("in-buy")) $("in-buy").value = S.buy;
    if (document.activeElement !== $("in-price")) $("in-price").value = S.price;
    if (document.activeElement !== $("in-total")) $("in-total").value = S.total;
  }

  /* ---------- 팝업 ---------- */
  let toastTimer;
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2200); }
  function modal(title, body, foot, review) {
    $("pop").innerHTML = '<div class="overlay" data-act="close-bg"><div class="win" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="hd' + (review ? " review-hd" : "") + '"><span>' + esc(title) + '</span><button type="button" data-act="close" aria-label="닫기">✕</button></div><div class="bd">' + body + '</div><div class="ft">' + foot + "</div></div></div>";
  }
  function closeModal() { $("pop").innerHTML = ""; }
  function picker() {
    modal("상품 검색",
      '<div class="pick-search"><select class="sel"><option>상품명</option><option>상품코드</option><option>상품번호</option></select><input type="text" class="txt" style="width:220px" aria-label="검색어"><button type="button" class="btn-blue-s" data-act="noop">검색</button></div>' +
      '<table id="pick-table"><thead><tr><th style="width:30px"><input type="checkbox" data-act="pick-all" aria-label="전체 선택"></th><th style="width:36px">No</th><th>상품명</th><th style="width:90px">판매가<br>(옵션추가금액)</th><th style="width:66px">진열상태</th><th style="width:66px">판매상태</th><th style="width:84px">등록일시<br>(수정일시)</th></tr></thead><tbody>' +
      S.products.map((p, i) => '<tr><td><input type="checkbox" data-pick="' + p.uid + '" aria-label="' + esc(p.name) + ' 선택"' + (S.items.some((it) => it.uid === p.uid) ? " disabled" : "") + '></td><td>' + (S.products.length - i) + '</td><td class="l"><div class="prd"><span class="thumb">IMG</span><div>' + esc(p.name) + "<br>(" + p.uid + ")</div></div></td><td>" + p.price + "</td><td>" + p.display + "</td><td>" + p.sale + "</td><td>2026-11-20<br>2026-11-20</td></tr>").join("") +
      '</tbody></table><p class="note">기존 상품 검색 창입니다(변경 없음). 실제 화면은 새 창으로 열립니다. 목업에서는 고른 상품을 묶음수량 1개로 추가합니다.</p>',
      '<button type="button" class="btn-reg" style="width:auto;padding:0 34px 0 18px;height:26px" data-act="pick-done">선택</button>');
  }
  // 브라우저 얼럿(현행 화면과 같은 문구). 목업에서는 화면 캡처를 위해 창으로 그립니다.
  let alertNext = null;
  function alertBox(msg, next) {
    alertNext = next || null;
    $("pop").innerHTML = '<div class="overlay alert-ov"><div class="alertbox" role="alertdialog" aria-label="알림"><b>demoshop01.cocen.net 내용:</b><p id="alert-msg">' + esc(msg) + '</p><div class="r"><button type="button" data-act="alert-ok">확인</button></div></div></div>';
  }
  // 저장 검증 순서는 현행 neoproduct_registry.js 묶음상품 저장 검증과 같음
  //  상품명 → 최종 판매가 빈 칸 → (현행만) 구성 상품 금액 합계 빈 칸 → 구성상품 없음 → 최종 판매가 0원 안내 후 저장
  //  구성 상품 원가·구성 상품 금액 합계는 0원 허용, 별도 검증 없음
  function save() {
    const name = S.page === "upd" ? window.MOCK.bundle.name : String(S.name).trim();
    if (!name) return alertBox("상품명을 입력 하세요");
    if (String(S.total).trim() === "") return alertBox("판매가격을 입력해 주세요.");
    if (S.mode === "asis" && String(S.price).trim() === "") return alertBox("구성상품합계금액을 입력해 주세요."); // 개선 후: 빈 칸이면 합계 저장(POL-006)
    if (!S.items.length) return alertBox("묶음으로 구성할 상품을 선택해 주세요.");
    if (parseInt(S.total, 10) === 0) return alertBox("판매가격 0원으로 상품 등록하는 것은 권장사항이 아닙니다.", commit);
    commit();
  }
  function commit() {
    const s = sums();
    const val = (input, sum) => (String(input).trim() === "" ? (S.mode === "tobe" ? sum : 0) : parseInt(input, 10) || 0);
    const buy = val(S.buy, s.buy), price = val(S.price, s.price), total = parseInt(S.total, 10) || 0;
    S.page = "upd"; S.tab = "bundle"; S.buy = String(buy); S.price = String(price); S.total = String(total);
    closeModal(); render();
    $("last-saved").textContent = "저장값 · 구성 상품 원가 " + won(buy) + "원 / 구성 상품 금액 합계 " + won(price) + "원 / 최종 판매가 " + won(total) + "원";
  }

  /* ---------- 예시 상태 ---------- */
  const AB = () => [{ uid: byKey("A").uid, qty: "2" }, { uid: byKey("B").uid, qty: "1" }];
  const PRESETS = {
    "ins-empty": () => {},
    "ins-ab": () => { S.items = AB(); S.name = "여름 데일리 세트(티셔츠+팬츠)"; },
    "upd-saved": () => { S.page = "upd"; S.items = AB(); S.buy = "3500"; S.price = "35000"; S.total = "30000"; },
    "upd-zero": () => { S.page = "upd"; S.items = AB(); S.buy = "0"; S.price = "0"; S.total = "30000"; },
    "upd-changed": () => { S.page = "upd"; S.items = AB(); S.buy = "4000"; S.price = "40000"; S.total = "30000"; const a = byKey("A"); a.cost = 1500; a.price = 12000; },
  };
  function preset(name) { S = base(); $("last-saved").textContent = ""; (PRESETS[name] || PRESETS["ins-empty"])(); $("preset").value = PRESETS[name] ? name : "ins-empty"; closeModal(); render(); }

  /* ---------- 이벤트 ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act],[data-mode],[data-tab]");
    if (!t) return;
    if (t.dataset.mode) { S.mode = t.dataset.mode; document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b === t)); toast(S.mode === "tobe" ? "개선 후 동작으로 보고 있습니다." : "현행 동작으로 보고 있습니다(빈 칸 저장 시 0)."); return; }
    if (t.dataset.tab) { if (t.dataset.tab === "set") { toast("목업에서는 세트상품 등록을 다루지 않습니다."); return; } S.tab = t.dataset.tab; render(); return; }
    const act = t.dataset.act;
    if (act === "close-bg" && e.target !== t) return;
    switch (act) {
      case "pick": picker(); break;
      case "pick-all": document.querySelectorAll("[data-pick]:not(:disabled)").forEach((c) => { c.checked = t.checked; }); break;
      case "pick-done": {
        const sel = [...document.querySelectorAll("[data-pick]:checked")].map((c) => +c.dataset.pick);
        if (!sel.length) { toast("추가할 상품을 선택해 주세요."); return; }
        sel.forEach((uid) => S.items.push({ uid, qty: "1" }));
        closeModal(); render(); toast("구성상품 " + sel.length + "개를 추가했습니다."); break;
      }
      case "del": S.items.splice(+t.dataset.i, 1); render(); break;
      case "del-all": S.items = []; render(); break;
      case "save": if (S.tab === "basic" && S.page === "ins") { toast("목업에서는 기본상품 저장을 다루지 않습니다(현행 유지)."); return; } save(); break;
      case "alert-ok": { const n = alertNext; alertNext = null; closeModal(); if (n) n(); break; }
      case "go-ins": preset("ins-empty"); break;
      case "go-upd": preset("upd-saved"); break;
      case "go-list": toast("목업에서는 전체 상품 관리를 다루지 않습니다."); break;
      case "close": case "close-bg": closeModal(); break;
      case "noop": toast("목업에서는 동작하지 않는 기능입니다."); break;
      case "reset": S = null; preset("ins-empty"); toast("예시 데이터를 처음 상태로 되돌렸습니다."); break;
    }
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.qty != null) { S.items[+el.dataset.qty].qty = el.value; refresh(); return; } // 안내값 즉시 갱신(POL-004)
    if (el.dataset.field) { S[el.dataset.field] = el.value; el.classList.remove("err"); return; }
    if (el.id === "f-name") S.name = el.value;
  });
  document.addEventListener("change", (e) => { if (e.target.id === "preset") preset(e.target.value); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("pop").innerHTML) closeModal(); });

  S = base(); render();
  window.BundleApp = {
    preset, render, sums,
    mode(m) { S.mode = m; document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === m)); },
    tab(t) { S.tab = t; render(); },
    set(v) { Object.assign(S, v); refresh(); },
    qty(i, n) { S.items[i].qty = String(n); render(); },
    picker, save,
  };
})();
