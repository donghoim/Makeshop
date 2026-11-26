/* ==========================================================================
   App — 라우팅 / 관리자·쇼핑몰 셸 전환 / LNB / 시나리오 패널
   ========================================================================== */
const App = (function () {
  const appEl = document.getElementById("app");
  const lnbEl = document.getElementById("lnb-menu");
  const LNB = [
    { g: "기본 설정" }, { g: "결제 설정" }, { g: "상품 설정" },
    { g: "주문 설정", open: true, items: [
      { label: "주문/가입창 안내문구" },
      { label: "주문서 추가 정보 설정", href: "#/admin/addinfo", isNew: true },
      { label: "주문 반품/환불 조건" }, { label: "주문서 설정" }, { label: "장바구니/위시리스트 설정" },
    ] },
    { g: "배송 설정" }, { g: "회원 설정" }, { g: "운영자 설정" },
  ];
  const ROUTES = {
    "/admin/addinfo": () => Admin.list(appEl),
    "/admin/order": () => Admin.orderDetail(appEl),
    "/shop/order": () => Shop.order(appEl),
    "/shop/done": () => Shop.done(appEl),
    "/shop/mypage": () => Shop.mypage(appEl),
    "/shop/mail": () => Shop.mail(appEl),
  };
  const curHash = () => (window.SPEC_MODE ? window.SPEC_MODE.hash : location.hash);
  function nav(h) {
    if (window.SPEC_MODE) { window.SPEC_MODE.hash = h; render(); return; }
    if (location.hash === h) render(); else location.hash = h;
  }
  function render() {
    const path = (curHash().replace(/^#/, "") || "/admin/addinfo").split("?")[0];
    const fn = ROUTES[path] || ROUTES["/admin/addinfo"];
    const isShop = path.startsWith("/shop");
    document.body.classList.toggle("is-shop", isShop);
    if (!isShop) document.body.classList.remove("skin-mobile");
    document.querySelector(".gnb li.is-active") && document.querySelector(".gnb li.is-active").classList.remove("is-active");
    const gnbKey = path === "/admin/order" ? "주문" : "설정";
    document.querySelectorAll(".gnb li").forEach((li) => li.classList.toggle("is-active", li.textContent === gnbKey));
    document.getElementById("lnb-title").textContent = gnbKey;
    paintLnb(path);
    UI.closeInfo();
    document.querySelectorAll(".modal-overlay,.c-dim").forEach((m) => m.remove());
    document.body.classList.remove("is-modal-open");
    fn();
    window.scrollTo(0, 0);
  }
  function paintLnb(path) {
    if (path === "/admin/order") { lnbEl.innerHTML = '<div class="lnb__group"><div class="lnb__gtitle">주문 조회 <i>⌃</i></div><ul><li class="is-active"><a>주문 상세</a></li></ul></div>'; return; }
    lnbEl.innerHTML = LNB.map((g) => `<div class="lnb__group ${g.open ? "" : "is-folded"}"><div class="lnb__gtitle">${g.g} <i>${g.open ? "⌃" : "⌄"}</i></div>${g.items ? `<ul>${g.items.map((it) => `<li class="${it.href && path === it.href.slice(1) ? "is-active" : ""}"><a ${it.href ? `data-go="${it.href}"` : ""}>${it.label}</a>${it.isNew ? ' <span class="new-dot">NEW</span>' : ""}</li>`).join("")}</ul>` : ""}</div>`).join("");
    lnbEl.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", async () => {
      if (path === "/admin/addinfo" && Store.dirty() && !(await UI.confirm("저장하지 않은 변경 사항이 있습니다. 이동하시겠습니까?"))) return;
      nav(a.dataset.go);
    }));
  }

  /* ---------------- 시나리오 패널 ---------------- */
  function scenario() {
    const dr = document.getElementById("scn-drawer");
    const s = Store.s;
    const P = window.MOCK.presets;
    const C = window.MOCK.carts;
    dr.innerHTML = `<div class="drawer__head"><h3>시나리오 패널</h3><button class="drawer__close" aria-label="닫기">×</button></div>
      <div class="drawer__body">
        <h4>화면 이동</h4>
        <div class="scn-links">${[["#/admin/addinfo", "관리자 · 주문서 추가 정보 설정"], ["#/shop/order", "쇼핑몰 · 주문서"], ["#/shop/mypage", "쇼핑몰 · 마이페이지 주문상세"], ["#/admin/order", "관리자 · 주문상세"], ["#/shop/mail", "구매자 · 주문내역서 메일"]].map(([h, l]) => `<button type="button" class="btn btn--line btn--sm" data-go="${h}">${l}</button>`).join("")}</div>
        <h4>설정 상태</h4><label>설정 예시<select data-s="preset">${Object.entries(P).map(([k, v]) => `<option value="${k}" ${s.preset === k ? "selected" : ""}>${v.label}</option>`).join("")}</select></label>
        <h4>주문서</h4><label>쇼핑몰 스킨 예시<select data-s="skin"><option value="resp" ${s.skin === "resp" ? "selected" : ""}>반응형</option><option value="basic" ${s.skin === "basic" ? "selected" : ""}>베이직심플(PC)</option><option value="mobile" ${s.skin === "mobile" ? "selected" : ""}>모바일 4.0</option></select></label>
        <label>장바구니<select data-s="cart">${Object.entries(C).map(([k, v]) => `<option value="${k}" ${s.cart === k ? "selected" : ""}>${k}. ${v.label}</option>`).join("")}</select></label>
        <label>상점 부가세 설정<select data-s="vat"><option value="incl" ${s.vat !== "excl" ? "selected" : ""}>판매가에 포함</option><option value="excl" ${s.vat === "excl" ? "selected" : ""}>부가세 별도 추가</option></select></label>
        <label class="chk"><input type="checkbox" data-s="changeBeforePay" ${s.changeBeforePay ? "checked" : ""}/> 결제 직전 다른 창에서 장바구니 변경(B로 바뀜)</label>
        <h4>취소·반품</h4><label>스마트 마이페이지 구매자 사용범위<select data-s="mypageScope"><option value="prep" ${s.mypageScope === "prep" ? "selected" : ""}>구매자 PG 결제 취소: 상품 준비 단계</option><option value="off" ${s.mypageScope === "off" ? "selected" : ""}>사용 안 함</option></select></label>
        <label>주문 상태<select data-s="orderStatus"><option value="준비" ${s.orderStatus === "준비" ? "selected" : ""}>상품 준비중</option><option value="완료" ${s.orderStatus === "완료" ? "selected" : ""}>배송완료</option></select></label>
        <div class="drawer__btns"><button type="button" class="btn btn--line btn--sm" data-act="reset">저장 데이터 전체 초기화</button></div>
        <p class="drawer__hint">실제 서비스에는 없는 목업 도구입니다. 상태는 이 브라우저에만 저장됩니다.</p>
      </div>`;
    dr.querySelector(".drawer__close").addEventListener("click", () => UI.drawer(dr, false));
    dr.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => { UI.drawer(dr, false); nav(b.dataset.go); }));
    dr.querySelectorAll("[data-s]").forEach((el) => el.addEventListener("change", () => {
      const k = el.dataset.s;
      if (k === "preset") { const keep = { cart: s.cart, skin: s.skin, lastOrder: s.lastOrder }; Store.reset(el.value); Object.assign(Store.s, keep); }
      else Store.s[k] = el.type === "checkbox" ? el.checked : el.value;
      if (k === "cart") Store.s.inputs = {};
      Store.save(); scenario(); render();
    }));
    dr.querySelector('[data-act="reset"]').addEventListener("click", () => { Store.reset("demo"); scenario(); render(); });
  }
  document.getElementById("scn-open").addEventListener("click", () => { scenario(); UI.drawer(document.getElementById("scn-drawer"), true); });
  document.getElementById("drawer-dim").addEventListener("click", () => UI.drawer(document.getElementById("scn-drawer"), false));
  window.addEventListener("hashchange", () => { if (!window.SPEC_MODE) render(); });
  document.addEventListener("DOMContentLoaded", render);
  return { nav, render };
})();
