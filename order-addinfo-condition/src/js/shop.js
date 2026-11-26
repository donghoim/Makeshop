/* ==========================================================================
   쇼핑몰(구매자) 화면 — 관련 Task 장바구니 결제 정보 목업과 같은 UI(반응형 기본 스킨)
   - WF-004 주문서: 추가 정보 영역 + 결제 정보 내 '추가금액' (FR-006부터 FR-009)
   - WF-005 주문완료 (FR-010)
   - 마이페이지 주문상세 취소·반품·교환 (FR-011, POL-024·025·030·031)
   ========================================================================== */
const Shop = (function () {
  const esc = (x) => UI.esc(x);
  const won = (n) => Store.fmt(n);
  const COLORS = ["#d9c3a5", "#9fb4c7", "#c7a0a0", "#a3b18a", "#b8a1c9", "#e0b77c"];

  const SKIN = { resp: ["", "반응형"], basic: ["skin-basic", "베이직심플"], mobile: ["is-mobile", "모바일 4.0"] };
  function shell(title, body) {
    const sk = SKIN[Store.s.skin || "resp"];
    document.body.classList.toggle("skin-mobile", Store.s.skin === "mobile");
    title += `<span class="c-skin">${sk[1]} 스킨 예시</span>`;
    return `<div class="cart-root is-live ${sk[0]}">
      <div class="c-topbar">5만원 이상 구매 시 사은품 증정 (예시)</div>
      <div class="c-header"><span class="c-logo">BAKING MARKET</span><span class="c-icons"><span>검색</span><span>마이페이지</span><span>장바구니</span></span></div>
      <nav class="c-gnb"><span>BEST</span><span>냉장·냉동</span><span>베이킹 재료</span><span>베이킹 도구</span><span>포장 용품</span></nav>
      <div class="c-wrap"><h2 class="c-title">${title}</h2>${body}</div></div>`;
  }
  const sub = (lbl, amt, cls) => `<div class="c-row sub ${cls || ""}"><span class="lbl">${lbl}</span><span class="amt">${amt}</span></div>`;

  /* ---------- 공통 얼럿·레이어 (관련 Task 목업과 같은 레이어 표현, 실제는 브라우저 기본 알림창) ---------- */
  function alert(text) {
    return new Promise((res) => {
      const d = document.createElement("div");
      d.className = "c-dim c-alert-dim";
      d.innerHTML = `<div class="c-alert" role="alertdialog" aria-modal="true"><p>${esc(text).replace(/\n/g, "<br>")}</p><button type="button" class="c-apply">확인</button></div>`;
      document.body.appendChild(d);
      d.querySelector("button").addEventListener("click", () => { d.remove(); res(); });
    });
  }
  function toast(t) {
    const el = document.createElement("div");
    el.className = "c-toast";
    el.textContent = t;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  /* ---------- 추가 정보 입력 컨트롤 ---------- */
  function control(it) {
    const v = Store.s.inputs[it.id];
    const name = "ai-" + it.id;
    const opts = Store.options(it);
    const lbl = (o) => `<span>${esc(o.label)}${o.price ? ` <em>+${won(o.price)}원</em>` : ""}</span>`;
    if (it.type === "radio") return `<div class="o-opts" style="--per:${it.perLine || 2}">${opts.map((o) => `<label><input type="radio" name="${name}" value="${esc(o.label)}" ${v === o.label ? "checked" : ""}/>${lbl(o)}</label>`).join("")}</div>`;
    if (it.type === "checkbox") return `<div class="o-opts" style="--per:${it.perLine || 2}">${opts.map((o) => `<label><input type="checkbox" name="${name}" value="${esc(o.label)}" ${(v || []).includes(o.label) ? "checked" : ""}/>${lbl(o)}</label>`).join("")}</div>`;
    if (it.type === "select") return `<select class="o-sel" name="${name}"><option value="">${esc(it.placeholder || "선택해 주세요")}</option>${opts.map((o) => `<option value="${esc(o.label)}" ${v === o.label ? "selected" : ""}>${esc(o.label)}${o.price ? ` (+${won(o.price)}원)` : ""}</option>`).join("")}</select>`;
    if (it.type === "textarea") return `<textarea class="o-in" name="${name}" rows="${it.rows || 3}" placeholder="${esc(it.placeholder || "")}">${esc(v || "")}</textarea>`;
    return `<input class="o-in" name="${name}" type="${it.mask ? "password" : "text"}" maxlength="${it.maxLen || it.fieldLen || 250}" style="width:${Math.min(40, Number(it.fieldLen) || 30) + 2}ch" value="${esc(v || "")}" autocomplete="off" placeholder="${esc(it.placeholder || "")}"/>`;
  }

  /* ===================== WF-004 주문서 ===================== */
  function order(app) {
    const s = Store.s;
    Store.dropHidden(); // POL-016
    const t = Store.totals();
    const vis = Store.visible();
    const add = Store.addinfoTotal();
    const disc = t.coupon + t.point + t.deposit;
    const pay = Math.max(0, t.goods - disc) + t.vat + t.ship + add;
    const items = t.lines.map((l, i) => `<div class="c-item"><span class="c-thumb" style="background:linear-gradient(135deg,${COLORS[l.id % COLORS.length]},#fff)">${esc(l.name.charAt(0))}</span>
      <div><div class="c-name">${esc(l.name)}</div><div class="c-opt">${l.optName ? "옵션 : " + esc(l.optName) + " (+" + won(l.optPrice) + "원)" : "기본 상품"} · ${esc(window.MOCK.cats.find((c) => c.id === l.cat).name)}</div><div class="c-price"><b>${won(l.price + l.optPrice)}원</b></div></div>
      <div class="c-qtytxt">${l.qty}개</div><div class="c-amt">${won(l.amount)}원</div></div>`).join("");
    const addSec = vis.length
      ? `<section class="o-sec o-addinfo" data-mk="addinfo"><div class="c-listhead"><span>추가 정보</span><small>쇼핑몰에서 요청하는 추가 정보입니다.</small></div><div class="o-rows">${vis
          .map((it) => `<div class="o-row" data-ai="${it.id}"><div class="lbl">${esc(it.name)}${it.required ? '<em class="req">*</em>' : ""}</div><div class="o-ctl">${control(it)}${it.desc ? `<p class="o-help">${esc(it.desc)}</p>` : ""}</div></div>`)
          .join("")}</div></section>`
      : "";
    const addSubs = vis.filter((it) => Store.itemPrice(it) > 0).map((it) => {
      const v = s.inputs[it.id];
      return sub(`${esc(it.name)} : ${esc(Array.isArray(v) ? v.join(", ") : v)}`, "+" + won(Store.itemPrice(it)) + "원");
    }).join("");
    app.innerHTML = shell(
      "주문서",
      `<div class="c-body"><div class="c-main">
        <div class="c-listhead"><span>주문 상품 ${t.lines.length}개</span></div>${items}
        <section class="o-sec"><div class="c-listhead"><span>배송지</span></div><div class="o-rows">
          <div class="o-row"><div class="lbl">받는 분</div><div class="o-ctl"><span style="padding-top:9px">홍길동 (예시)</span></div></div>
          <div class="o-row"><div class="lbl">주소</div><div class="o-ctl"><select class="o-sel" data-k="region">${window.MOCK.regions.map((r) => `<option value="${r.id}" ${s.region === r.id ? "selected" : ""}>${r.label}</option>`).join("")}</select></div></div></div></section>
        <section class="o-sec" data-mk="discount"><div class="c-listhead"><span>할인 · 적립금</span></div><div class="o-rows">
          <div class="o-row"><div class="lbl">쿠폰</div><div class="o-ctl"><select class="o-sel" data-k="coupon">${window.MOCK.coupons.map((c) => `<option value="${c.id}" ${s.coupon === c.id ? "selected" : ""}>${c.label}</option>`).join("")}</select></div></div>
          <div class="o-row"><div class="lbl">적립금</div><div class="o-ctl o-inline"><input class="o-in num" data-k="point" value="${s.point || 0}" aria-label="적립금 사용액"/>원 <span class="c-muted">보유 ${won(window.MOCK.buyer.point)}원</span></div></div>
          <div class="o-row"><div class="lbl">예치금</div><div class="o-ctl o-inline"><input class="o-in num" data-k="deposit" value="${s.deposit || 0}" aria-label="예치금 사용액"/>원 <span class="c-muted">보유 ${won(window.MOCK.buyer.deposit)}원</span></div></div></div></section>
        ${addSec}
      </div>
      <aside class="c-pay"><div class="c-paybox" data-mk="paybox"><div class="c-payhead"><h3>결제 정보</h3></div><div class="c-sumgrid">
        <div class="grp" data-mk="goods"><div class="c-row main"><span>총 상품 금액</span><span>${won(t.goods + t.vat + t.ship + add)}원</span></div>${sub("상품 금액", won(t.goods) + "원")}${t.vat ? sub("부가세", won(t.vat) + "원") : ""}${sub("배송비", won(t.ship) + "원")}${sub("추가금액", won(add) + "원", "is-add")}</div>
        <div class="grp" data-mk="disc"><div class="c-row main"><span>총 할인 금액</span><span>${won(-disc)}원</span></div>${sub("쿠폰 할인", won(-t.coupon) + "원")}${sub("적립금", won(-t.point) + "원")}${sub("예치금", won(-t.deposit) + "원")}</div>
        </div>
        <div class="c-final" data-mk="final"><span>최종 결제 금액</span><span class="amt">${won(pay)}<span class="won">원</span></span></div>
        <p class="c-paynote">추가금액은 할인·쿠폰 적용 대상이 아닙니다.</p></div>
        <div class="c-order-wrap"><button class="c-order" data-act="pay" type="button">결제하기</button></div></aside></div>`
    );
    // 재판정 트리거 (POL-017): 쿠폰·적립금·예치금·배송지
    app.querySelectorAll("[data-k]").forEach((el) =>
      el.addEventListener("change", () => {
        s[el.dataset.k] = el.tagName === "SELECT" ? el.value : Number(String(el.value).replace(/,/g, "")) || 0;
        Store.save();
        order(app);
      })
    );
    app.querySelectorAll("[data-ai]").forEach((row) => {
      const id = row.dataset.ai;
      const it = Store.applied().items.find((x) => x.id === id);
      row.querySelectorAll("input,select,textarea").forEach((el) =>
        el.addEventListener(el.type === "text" || el.type === "password" || el.tagName === "TEXTAREA" ? "input" : "change", () => {
          if (it.type === "checkbox") s.inputs[id] = [...row.querySelectorAll("input:checked")].map((x) => x.value);
          else s.inputs[id] = el.value;
          Store.save();
          if (["radio", "select", "checkbox"].includes(it.type)) order(app);
        })
      );
    });
    app.querySelector('[data-act="pay"]').addEventListener("click", () => pay_(app, vis.map((i) => i.id)));
  }

  async function pay_(app, shownIds) {
    const s = Store.s;
    // POL-018: 결제 시점 주문 정보로 다시 판정
    if (s.changeBeforePay) { s.cart = "B"; s.changeBeforePay = false; Store.save(); }
    const now = Store.visible().map((i) => i.id);
    if (now.join() !== shownIds.join()) {
      await alert("주문 정보가 바뀌어 추가 정보 항목이 달라졌습니다.\n추가 정보와 결제 금액을 확인한 뒤 다시 결제해 주세요.");
      return order(app);
    }
    const miss = Store.missingRequired(); // POL-022
    if (miss.length) {
      await alert(`[${miss[0].name}] 항목은 필수입니다. 입력하거나 선택해 주세요.`);
      const row = app.querySelector(`[data-ai="${miss[0].id}"]`);
      if (row) { row.classList.add("is-err"); row.scrollIntoView({ block: "center" }); }
      return;
    }
    const t = Store.totals();
    const vis = Store.visible();
    const add = Store.addinfoTotal();
    s.lastOrder = {
      no: "20261125-0001234",
      date: "2026-11-25 14:32",
      lines: t.lines.map((l) => ({ id: l.id, name: l.name, qty: l.qty, amount: l.amount })),
      t, add,
      pay: Math.max(0, t.goods - t.coupon - t.point - t.deposit) + t.vat + t.ship + add,
      addinfo: vis.map((it) => ({ name: it.name, value: Array.isArray(s.inputs[it.id]) ? s.inputs[it.id].join(", ") : s.inputs[it.id] || "", price: Store.itemPrice(it), encrypt: !!it.encrypt })), // POL-028 주문 시점 값
    };
    s.orderStatus = "준비";
    s.inputs = {};
    Store.save();
    App.nav("#/shop/done");
  }

  /* ---------- 결제 정보 요약(주문완료·마이페이지 공통) ---------- */
  function paySummary(o) {
    const disc = o.t.coupon + o.t.point + o.t.deposit;
    const addSubs = o.addinfo.filter((a) => a.price).map((a) => sub(`${esc(a.name)} : ${esc(a.value)}`, "+" + won(a.price) + "원")).join("");
    return `<div class="c-paybox"><div class="c-payhead"><h3>결제 정보</h3></div><div class="c-sumgrid">
      <div class="grp"><div class="c-row main"><span>총 상품 금액</span><span>${won(o.t.goods + (o.t.vat || 0) + o.t.ship + o.add)}원</span></div>${sub("상품 금액", won(o.t.goods) + "원")}${o.t.vat ? sub("부가세", won(o.t.vat) + "원") : ""}${sub("배송비", won(o.t.ship) + "원")}${sub("추가금액", won(o.add) + "원", "is-add")}</div>
      <div class="grp"><div class="c-row main"><span>총 할인 금액</span><span>${won(-disc)}원</span></div></div>
      </div>
      <div class="c-final"><span>최종 결제 금액</span><span class="amt">${won(o.pay)}<span class="won">원</span></span></div></div>`;
  }
  const addinfoKv = (o, showPrice = true) => (o.addinfo.length ? `<div class="c-listhead" style="margin-top:32px"><span>추가 정보</span></div><dl class="c-kv">${o.addinfo.map((a) => `<dt>${esc(a.name)}</dt><dd>${a.encrypt ? "●●●●●●" : esc(a.value || "-")}${showPrice && a.price ? `<span class="p">(+${won(a.price)}원)</span>` : ""}</dd>`).join("")}</dl>` : "");
  const goodsList = (o) => `<div class="c-listhead"><span>주문 상품</span></div>${o.lines.map((l) => `<div class="c-item"><span class="c-thumb" style="background:linear-gradient(135deg,${COLORS[l.id % COLORS.length]},#fff)">${esc(l.name.charAt(0))}</span><div><div class="c-name">${esc(l.name)}</div></div><div class="c-qtytxt">${l.qty}개</div><div class="c-amt">${won(l.amount)}원</div></div>`).join("")}`;

  /* ---------- 주문완료 결제 금액 계산식(현행 주문완료 화면과 같은 한 줄 표시) ----------
     부가세는 부가세 별도 상점만, 추가금액은 추가 정보 금액이 있을 때만 표시 */
  function payFormula(o) {
    const disc = o.t.coupon + o.t.point + o.t.deposit;
    const parts = [`${won(o.t.goods)}원`];
    if (o.t.vat) parts.push(`+ 부가세 ${won(o.t.vat)}원`);
    if (o.add) parts.push(`+ 추가금액 ${won(o.add)}원`);
    if (disc) parts.push(`- 할인금액 ${won(disc)}원`);
    parts.push(`+ 배송비 ${won(o.t.ship)}원`);
    return `<p class="c-formula" data-mk="formula">${parts.join(" ")} = <b>${won(o.pay)}원</b></p>`;
  }

  /* ===================== 주문완료 ===================== */
  function done(app) {
    const o = Store.s.lastOrder;
    if (!o) return App.nav("#/shop/order");
    app.innerHTML = shell("주문 완료", `<div class="c-done"><h3>주문이 완료되었습니다.</h3><p>주문번호 ${o.no}</p></div>
      <div class="c-done-body" style="margin-top:32px">${goodsList(o)}${payFormula(o)}${addinfoKv(o, false)}<div class="c-actions"><button class="c-btn lg" data-go="#/shop/mypage">주문상세 보기</button><button class="c-btn lg" data-go="#/admin/order">관리자 주문상세 보기 (목업 이동)</button><button class="c-btn lg line" data-go="#/shop/mail">주문내역서 메일 보기 (목업 이동)</button></div></div>`);
    app.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => App.nav(b.dataset.go)));
  }

  /* ===================== 마이페이지 주문상세 (취소·반품·교환) ===================== */
  function mypage(app) {
    const s = Store.s;
    const o = s.lastOrder;
    if (!o) return App.nav("#/shop/order");
    const ready = s.orderStatus === "준비";
    let btns = "";
    if (s.mypageScope === "prep" && ready) btns = '<button class="c-btn lg line" data-act="cancel">주문취소</button>';
    if (s.mypageScope === "prep" && !ready) btns = '<button class="c-btn lg line" data-act="exchange">교환신청</button><button class="c-btn lg line" data-act="return">반품신청</button>';
    app.innerHTML = shell("주문 상세", `<div class="c-listhead" style="border-bottom:0;padding-bottom:16px"><span>주문번호 ${o.no}<span class="c-status">${ready ? "상품 준비중" : "배송완료"}</span></span></div>
      <div class="c-body"><div>${goodsList(o)}${addinfoKv(o)}<div class="c-actions" data-mk="mp-btns">${btns || '<span class="c-muted">이 주문은 마이페이지에서 취소·반품을 요청할 수 없습니다. 쇼핑몰에 문의해 주세요.</span>'}</div></div><aside class="c-pay">${paySummary(o)}</aside></div>`);
    [["cancel", "cancel"], ["return", "return"], ["exchange", "exchange"]].forEach(([a, k]) => {
      const b = app.querySelector(`[data-act="${a}"]`);
      if (b) b.addEventListener("click", () => refundModal(k));
    });
  }
  function refundModal(kind) {
    const o = Store.s.lastOrder;
    const title = { cancel: "주문취소", return: "반품신청", exchange: "교환신청" }[kind];
    const d = document.createElement("div");
    d.className = "c-dim";
    d.innerHTML = `<div class="c-modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="c-modal-head"><h4>${title}</h4><button class="c-x" aria-label="닫기">×</button></div>
      <div class="c-msec"><h5>${kind === "cancel" ? "취소할 상품" : kind === "return" ? "반품할 상품" : "교환할 상품"}</h5>${o.lines.map((l, i) => `<label class="c-pick"><input type="checkbox" data-i="${i}" checked/> ${esc(l.name)} × ${l.qty}<span class="r">${won(l.amount)}원</span></label>`).join("")}</div>
      ${kind === "exchange" ? '<ul class="c-mnotes"><li>교환해도 추가금액은 바뀌지 않습니다.</li></ul>' : '<div class="c-refund" data-mk="refund"></div><ul class="c-mnotes"><li>배송비 환불은 쇼핑몰 정책을 따릅니다(목업 단순화).</li></ul>'}
      <button class="c-apply" type="button">${title} 요청</button></div>`;
    document.body.appendChild(d);
    const box = d.querySelector(".c-refund");
    function calc() {
      if (!box) return;
      const picked = [...d.querySelectorAll("[data-i]")].filter((c) => c.checked).map((c) => o.lines[c.dataset.i]);
      const all = picked.length === o.lines.length;
      // R02: 상품 환불액은 현행 환불 계산 결과. 전체면 실제 납부한 상품 금액(할인·적립금·예치금 차감), 일부면 현행 배분 결과로만 표시
      const prodRefund = all ? Math.max(0, o.t.goods - o.t.coupon - o.t.point - o.t.deposit) : null;
      const addRefund = kind === "cancel" && all ? o.add : 0; // POL-030 / POL-025 / POL-031
      const tag = kind === "cancel" ? (all ? '<span class="tag">주문 전체 취소 · 환불</span>' : '<span class="tag off">일부 취소 · 유지</span>') : '<span class="tag off">반품 · 환불 제외</span>';
      box.innerHTML = `<div class="c-row"><span>상품 환불액</span><span>${prodRefund == null ? "현행 환불 계산 결과" : won(prodRefund) + "원"}</span></div><div class="c-row"><span>추가금액${tag}</span><span>${won(addRefund)}원</span></div><div class="c-row tot"><span>환불 예정 금액(배송비 제외)</span><span>${prodRefund == null ? "상품 환불액 + " + won(addRefund) + "원" : won(prodRefund + addRefund) + "원"}</span></div>`;
    }
    d.querySelectorAll("[data-i]").forEach((c) => c.addEventListener("change", calc));
    calc();
    d.querySelector(".c-x").addEventListener("click", () => d.remove());
    d.querySelector(".c-apply").addEventListener("click", () => { d.remove(); toast(title + " 요청이 접수되었습니다(시뮬레이션)."); });
  }

  /* ===================== 주문내역서 메일 (현행 메일 구성, 2026-11-26 demoshop01 수신 메일 확인) =====================
     - 추가 정보 금액은 '할인/추가내역'에 '고객 선택 추가 금액' 행으로만 보임, 항목 입력값은 메일에 없음(현행)
     - 부가세 별도 상점만 'VAT 별도' 행 */
  function mail(app) {
    const o = Store.s.lastOrder;
    if (!o) return App.nav("#/shop/order");
    const t = o.t;
    const row = (k, v) => `<tr><td></td><td class="ml-l">${k}</td><td class="ml-r">${v}</td><td class="ml-r">0원</td></tr>`;
    const hist = [
      t.coupon ? row("쿠폰 할인", `-${won(t.coupon)}원`) : "",
      t.point ? row("적립금 사용", `-${won(t.point)}원`) : "",
      t.deposit ? row("예치금 사용", `-${won(t.deposit)}원`) : "",
      t.vat ? row("VAT 별도", `${won(t.vat)}원`).replace("<tr>", '<tr data-mk="ml-vat">') : "",
      o.add ? row("고객 선택 추가 금액", `${won(o.add)}원`).replace("<tr>", '<tr data-mk="ml-add">') : "",
    ].join("");
    app.innerHTML = `<div class="ml-wrap"><div class="ml-head"><b>[베이킹마켓] ${o.date.replace(/-/g, "/")} 주문내역서</b><span>보낸사람 베이킹마켓 · 받는사람 구매자 (예시)</span></div>
      <div class="ml">
        <table class="ml-tbl"><thead><tr><th>상품명</th><th>단가</th><th>수량</th><th>금액</th></tr></thead><tbody>
          ${o.lines.map((l) => `<tr><td class="ml-l">${esc(l.name)}</td><td class="ml-r">${won(l.amount / l.qty)}원</td><td>${l.qty}</td><td class="ml-r">${won(l.amount)}원</td></tr>`).join("")}
          <tr><td colspan="4" class="ml-r ml-total">(배송비 ${won(t.ship)}원 포함) <em>${won(o.pay)}원</em></td></tr></tbody></table>
        ${hist ? `<table class="ml-tbl" data-mk="ml-hist"><thead><tr><th>할인/추가내역</th><th>내용</th><th>금액</th><th>적립</th></tr></thead><tbody>${hist}</tbody></table>` : ""}
        <dl class="ml-kv"><dt>- 결제방법</dt><dd>무통장 입금 (예시)</dd><dt>- 주문금액</dt><dd><em>${won(o.pay)}원</em></dd><dt>- 결제금액</dt><dd><em>${won(o.pay)}원</em></dd></dl>
        <p class="ml-txt">주문이 완료되었습니다. 주문확인 번호는 <b>${o.no}</b>입니다.</p>
      </div>
      <div class="c-actions" style="justify-content:center"><button class="c-btn lg" data-go="#/shop/done">주문완료로 돌아가기</button></div></div>`;
    app.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => App.nav(b.dataset.go)));
  }

  return { order, done, mypage, mail, refundModal };
})();
