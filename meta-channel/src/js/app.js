/* ==========================================================================
   App — 라우팅 / Meta 비즈니스 공통 레이아웃 / FBE 연동 플로우 / 시나리오 패널
   ========================================================================== */
const App = (function () {
  const appEl = document.getElementById("app");
  const TABS = [
    { key: "home", label: "홈" },
    { key: "connect", label: "연결 관리" },
    { key: "feed", label: "상품 피드" },
    { key: "ads", label: "광고 관리" },
    { key: "shops", label: "Shops 관리" },
  ];
  const Pages = { home: HomePage, connect: ConnectPage, feed: FeedPage, ads: AdsPage, shops: ShopsPage };

  function parseHash() {
    const h = location.hash.replace(/^#/, "") || "/meta/home";
    const [path, qs] = h.split("?");
    const params = {};
    (qs || "").split("&").filter(Boolean).forEach((kv) => {
      const [k, v] = kv.split("=");
      params[k] = decodeURIComponent(v || "");
    });
    return { parts: path.split("/").filter(Boolean), params };
  }
  function go(tab, params) {
    const q = params ? "?" + Object.keys(params).map((k) => k + "=" + encodeURIComponent(params[k])).join("&") : "";
    const next = "#/meta/" + tab + q;
    if (location.hash === next) render();
    else location.hash = next;
  }

  /* ---------------- 공통 마크업 ---------------- */
  function pageHead(title, crumbs) {
    return `<div class="page-head"><h1>${title}<span class="chip-manual">매뉴얼</span></h1><div class="crumbs">${crumbs.map((c) => `<span>${c}</span>`).join("")}</div></div>`;
  }
  function emptyState({ title, desc, btn, note, onClick, fbIcon }) {
    const el = document.createElement("div");
    el.className = "empty-hero";
    el.innerHTML = `
      <div class="empty-hero__logo">${UI.icon.meta.replace('width="56" height="35"', 'width="104" height="65"')}</div>
      <h2>${title}</h2>
      <p>${desc}</p>
      <button class="btn btn--primary btn--xl" type="button">${fbIcon ? '<span class="fb-ic">' + UI.icon.fb + "</span>" : UI.icon.gear}<span>${btn}</span></button>
      <div class="empty-hero__note">${UI.icon.info}<span>${note}</span></div>`;
    el.querySelector("button").addEventListener("click", onClick);
    return el;
  }
  function banner(title, desc) {
    const el = document.createElement("section");
    el.className = "card banner";
    el.innerHTML = `<div><h3 class="banner__title">${title}</h3><p class="banner__desc">${desc}</p></div><button type="button" class="btn btn--dark btn--sm">자세히보기</button>`;
    el.querySelector("button").addEventListener("click", () => UI.toast("가이드/매뉴얼 페이지가 새 탭으로 열립니다. (URL 추후 제공 — 프로토타입 미연결)", "info"));
    return el;
  }
  /** 접기/펼치기 가능한 섹션 카드 */
  function section(title, actionsHtml, bodyHtml, opts) {
    const el = document.createElement("section");
    el.className = "card sec" + (opts && opts.cls ? " " + opts.cls : "");
    el.innerHTML = `
      <div class="sec__head"><h3>${title}</h3><div class="sec__actions">${actionsHtml || ""}<button type="button" class="sec__toggle" aria-label="접기/펼치기" aria-expanded="true">${UI.icon.chevUp}</button></div></div>
      <div class="sec__body">${bodyHtml || ""}</div>`;
    const tg = el.querySelector(".sec__toggle");
    tg.addEventListener("click", () => {
      const c = el.classList.toggle("is-collapsed");
      tg.setAttribute("aria-expanded", String(!c));
    });
    return el;
  }

  /* ---------------- FBE 연동 플로우 ---------------- */
  const CONSENT_VERSION = "2026-11-20"; // 안내사항 최종본 버전
  /** 0단계 Meta 비즈니스 연동 안내(필수 동의) 모달 → 동의 시 Meta Embedded Signup(시뮬레이션) */
  function startFbe() {
    const migration = Store.migrationPending();
    const history = Store.s.consentHistory || [];
    if (!migration && history.some(x => x.version === CONSENT_VERSION)) { openWizard(!Store.s.connected); return; }
    // 최종 안내사항(2026-11-20 최종본): 안내 전문 스크롤 영역 + 필수 체크 1개, [취소]·[확인]
    const items = [
      ["1. 연동 기능", "메이크샵에 상점의 Meta 비즈니스 계정 및 관련 자산(비즈니스, 카탈로그, 픽셀, 광고 계정, Instagram 계정 등)을 연결하여 연결 상태 확인, 상품 정보 전송, 전환 추적 및 광고 관련 기능을 이용할 수 있습니다. 실제 제공 기능은 연동 권한과 운영 정책에 따라 달라질 수 있습니다."],
      ["2. 계정 및 권한", "상점이 직접 보유·관리하는 Meta 계정으로 로그인하고 필요한 접근 권한을 승인해야 합니다. 일부 권한을 허용하지 않거나 Meta 자산 상태에 제한이 있는 경우 관련 기능을 이용할 수 없습니다."],
      ["3. 상품 정보 연동", "연동된 상품 정보는 Meta 카탈로그에 등록·갱신·삭제될 수 있으며, 동일한 상품 식별자로 등록된 정보는 메이크샵의 상품 정보로 변경될 수 있습니다. 상품 노출 여부 및 심사 기준은 Meta 정책에 따릅니다."],
      ["4. 이용자 정보 및 전환 추적", "픽셀 및 전환 API 기능을 사용하는 경우 쇼핑몰 방문·행동·주문 관련 정보가 Meta에 전송될 수 있습니다. 상점은 실제 전송 항목과 적용 기능을 확인하고, 개인정보처리방침 고지·동의 등 관련 법령상 필요한 조치를 이행해야 합니다. 기존에 별도 설치한 픽셀이 있다면 중복 집계 여부를 확인해 주세요."],
      ["5. Meta 정책 및 비용", "Meta 계정·카탈로그·광고의 심사, 노출 및 운영에는 Meta 정책이 적용됩니다. 메이크샵의 연동 기능 이용료는 별도로 부과하지 않으며, Meta 광고 집행에 따른 비용은 상점이 Meta에 직접 부담합니다."],
      ["6. 연결 해제 및 유의사항", "상점은 연결 관리에서 연동을 해제할 수 있습니다. 해제 시 메이크샵에서 Meta로 보내는 연동 데이터의 신규 전송이 중단되지만, 이미 Meta로 전달된 정보와 Meta 자산에 남아 있는 데이터는 Meta의 정책 및 상점의 별도 관리에 따릅니다. Meta 정책 변경이나 장애에 따라 기능이 제한될 수 있습니다."],
      ["7. 연동 신청 및 책임", "Meta 비즈니스 연동은 상점의 신청에 따라 제공되는 기능으로, 상점은 연동 신청 및 이용에 따른 책임을 부담합니다."],
    ];
    const body = '<p class="consent-lead">아래 안내사항 및 유의사항을 확인한 후 연동을 진행해 주세요.</p>' +
      '<div class="consent-scroll" tabindex="0" aria-label="Meta 비즈니스 연동 안내사항 및 유의사항">' +
      items.map(([t, d]) => '<h4>' + UI.esc(t) + '</h4><p>' + UI.esc(d) + '</p>').join("") +
      '<p class="consent-scroll__note">※ 상기 내용은 연동 신청 전 확인을 위한 안내사항이며, 별도의 서비스 이용약관이 아닙니다.</p></div>' +
      '<label class="chk consent-agree"><input type="checkbox" class="required-consent"><span class="req">[필수]</span>Meta 비즈니스 연동 안내사항 및 유의사항을 확인하였으며, 이에 동의합니다.</label>';
    const m = UI.modal({ title: "Meta 비즈니스 연동 안내", size: "lg", cls: "modal--consent", body,
      footer: '<button class="btn btn--line" id="consent-cancel">취소</button><button class="btn btn--dark" id="consent-ok" disabled>확인</button>',
      onClose: () => { if (migration || !Store.s.connected) go("connect"); return true; }
    });
    const checks = [...m.el.querySelectorAll(".required-consent")];
    const ok = m.el.querySelector("#consent-ok");
    const sync = () => { const on = checks.every(x => x.checked); ok.disabled = !on; ok.classList.toggle("is-off", !on); };
    sync();
    checks.forEach(x => x.addEventListener("change", sync));
    m.el.querySelector("#consent-cancel").addEventListener("click", () => m.close());
    ok.addEventListener("click", () => {
      if (!checks.every(x => x.checked)) return;
      Store.s.consentHistory = [...history, { version: CONSENT_VERSION, at: new Date().toISOString(), operator: "prototype-admin", items: [true] }];
      Store.save(); m.close(true);
      if (migration) { Store.completeMigration(); go("connect"); UI.toast("Meta 비즈니스 연동이 완료되었습니다.", "success"); setTimeout(() => ConnectPage.openCategoryMatch(true), 200); return; }
      openWizard(!Store.s.connected);
    });
  }
  /** Meta Embedded Signup 위저드(시뮬레이션). initial=true 최초 연동, false [설정] 재설정 */
  function openWizard(initial) {
    // 시나리오 "MBE 권한 여부" = 없음 → 메이크샵 Meta 계정 연결 팝업 / 있음 → 기존 MBE 위저드(buildSteps)
    if (!Store.s.mbe) return openNoMbe(initial);
    window.MOCK.account.instagramConnected = initial ? true : Store.s.ig;
    FbeOAuth.open({
      onComplete: (sel) => {
        if (initial) {
          Store.connect(sel);
          go("connect");
          UI.toast("Meta 비즈니스 연동이 완료되었습니다.", "success");
          setTimeout(() => ConnectPage.openCategoryMatch(true), 200);
        } else {
          Store.reconfigure(sel);
          render();
          UI.toast("페이스북 자산 연동 정보가 갱신되었습니다.", "success");
        }
      },
      onCancel: () => {
        UI.toast(initial ? "Meta 연동이 완료되지 않았습니다. 연동 정보는 저장되지 않으며 연동 가이드 화면을 유지합니다." : "재설정을 취소하여 기존 연결 정보를 유지합니다.", "warn");
      },
    });
  }
  /** MBE 권한 없음 — 메이크샵 시스템 팝업. 완료 후 흐름(토스트·연결 관리·카테고리 매칭)은 MBE와 동일 */
  function toAssets(sel) {
    const pick = (v) => (!v || v === "skip" ? null : { id: v.id, name: v.name, desc: v.desc || "" });
    return { biz: pick(sel.biz), page: pick(sel.page), ig: pick(sel.ig), catalog: pick(sel.catalog), ad: pick(sel.ad), pixel: pick(sel.pixel) };
  }
  function openNoMbe(initial) {
    const cancelMsg = () => UI.toast(initial ? "Meta 연동이 완료되지 않았습니다. 연동 정보는 저장되지 않으며 연동 시작 화면을 유지합니다." : "재설정을 취소하여 기존 연결 정보를 유지합니다.", "warn");
    // Meta 창: 기존 Facebook 로그인·권한 동의 화면만 → 이후 메이크샵 "Meta 계정 연결" 팝업
    window.MOCK.account.instagramConnected = true;
    const result = Store.s.metaResult || "multi";
    const assets = ConnectNoMbe.assetsFor(result);
    FbeOAuth.open({
      loginOnly: true,
      onCancel: cancelMsg,
      onComplete: (metaSel) => {
        if (result === "cancel") return UI.toast("Meta 연동이 취소되었습니다", "warn");
        openNoMbeAssets(initial, assets, result);
      },
    });
  }
  function openNoMbeAssets(initial, data, result) {
    const prevCatalog = Store.s.assets && Store.s.assets.catalog ? Store.s.assets.catalog.id : null;
    ConnectNoMbe.open({
      data, result,
      reauth: () => openNoMbe(initial),
      onComplete: (sel) => {
        const assets = toAssets(sel);
        const r = { igChoice: assets.ig ? assets.ig.id : "skip", catalogChanged: !initial && prevCatalog !== (assets.catalog && assets.catalog.id) };
        if (initial) {
          Store.s.assets = assets;
          Store.connect(r);
          go("connect");
          UI.toast("Meta 계정 연동이 완료되었습니다.", "success");
          setTimeout(() => ConnectPage.openCategoryMatch(true), 200);
        } else {
          Store.s.assets = assets;
          Store.reconfigure(r);
          render();
          UI.toast("Meta 자산 연동 정보가 갱신되었습니다.", "success");
        }
      },
      onCancel: () => {
        UI.toast(initial ? "Meta 연동이 완료되지 않았습니다. 연동 정보는 저장되지 않으며 연동 시작 화면을 유지합니다." : "재설정을 취소하여 기존 연결 정보를 유지합니다.", "warn");
      },
    });
  }
  /** 연결 관리 — 인스타그램 "연결 안 함" 의 [연결하기]: 3단계(인스타그램)만 단독으로 연다 */
  function openIgOnly() {
    ConnectNoMbe.open({
      only: "ig",
      data: ConnectNoMbe.assetsFor("multi"),
      base: Store.s.assets || {},
      onComplete: (sel) => {
        Store.s.assets = Object.assign({}, Store.s.assets, { ig: toAssets(sel).ig });
        Store.reconfigure({ igChoice: Store.s.assets.ig ? "ig" : "skip" });
        render();
        UI.toast("Instagram 계정을 연결했습니다.", "success");
      },
      onCancel: () => UI.toast("Instagram 연결을 취소했습니다.", "warn"),
    });
  }
  /** 미연동 탭의 [비즈니스 자산 설정하기] — 연결 관리 탭 이동 직후 FBE(동의 팝업) 자동 노출 */
  function gotoConnectAndStart() {
    go("connect");
    setTimeout(startFbe, 150);
  }

  /* ---------------- 렌더 ---------------- */
  function render() {
    UI.closeInfo();
    UI.closeAllDropdowns();
    const { parts, params } = parseHash();
    appEl.innerHTML = "";
    if (parts[0] === "channel") {
      lastSurface = "channel";
      appEl.appendChild(ChannelList());
      window.scrollTo(0, 0);
      return;
    }
    const entry = lastSurface !== "meta";
    lastSurface = "meta";
    if (entry && Store.migrationPending()) queueMicrotask(() => enterMigration());
    const tab = Pages[parts[1]] ? parts[1] : "home";
    appEl.insertAdjacentHTML("beforeend", pageHead("Meta 서비스", ["부가서비스", "채널", "Meta 서비스"]));
    const wrap = document.createElement("div");
    wrap.className = "meta-wrap";
    wrap.innerHTML = `<nav class="subnav card" aria-label="Meta 비즈니스 메뉴"><div class="subnav__logo">${UI.icon.meta}</div><ul>${TABS.map(
      (t) => `<li><a href="#/meta/${t.key}" class="${t.key === tab ? "is-active" : ""}">${t.label}</a></li>`
    ).join("")}</ul></nav><div class="meta-main" id="meta-main"></div>`;
    appEl.appendChild(wrap);
    Pages[tab].render(wrap.querySelector("#meta-main"), params);
    INFO.bind(appEl);
  }
  let lastHash = "";
  let lastSurface = null, entering = false;
  async function enterMigration() {
    if (entering || !Store.migrationPending()) return;
    entering = true;
    const confirmed = await UI.alert("페이스북 연동 기능이 Meta 비즈니스로 업그레이드되었습니다. 기존 연동 정보는 약관 동의 후 바로 이용하실 수 있습니다.");
    if (confirmed && Store.migrationPending()) {
      lastSurface = "meta";
      go("connect");
      startFbe();
    }
    entering = false;
  }
  window.addEventListener("hashchange", () => {
    const base = location.hash.split("?")[0];
    render();
    if (base !== lastHash) window.scrollTo(0, 0);
    lastHash = base;
  });

  /* ---------------- 3-1 채널 목록 ---------------- */
  function ChannelList() {
    const el = document.createElement("div");
    const cards = [
      ["N", "#03c75a", "네이버 연동 설정", "네이버 서비스 연동 설정 및 네이버 광고 유입 관련 설정을 진행할 수 있습니다."],
      ["N+", "#03c75a", "네이버 쇼핑", "네이버 이용자와 네이버 쇼핑에 입점한 쇼핑몰 및 스마트스토어간의 편리한 연결과 정보를 제공하는 쇼핑 포털 서비스입니다."],
      ["N", "#03c75a", "네이버 앵커", "네이버 메인에 노출되는 고유 영역으로, 다양한 방문자에게 매출 및 브랜드 경쟁력을 극대화하는 광고입니다."],
      ["pay", "#03c75a", "네이버페이 CPS", "네이버페이 혜택광고 영역을 통해 쇼핑몰 배너를 노출하고 링크를 통해 쇼핑몰 방문 또는 결제 시 포인트 리워드를 지급하는 결제 유도형 광고상품입니다."],
      ["D", "#1f2b4d", "다음/제휴마케팅", "쇼핑몰 홍보에 가장 효과적인 키워드 광고 '다음클릭스'와 기타 제휴 마케팅 설정을 관리할 수 있습니다."],
      ["D", "#1f2b4d", "다음 앵커", "카카오의 특화된 영역을 통해 카카오의 수많은 소비자와 만날 수 있는 쇼핑광고이며 매출 및 브랜드 인지도 상승, 구매 전환에 최적화된 광고입니다."],
      ["±", "#f6a04d", "가격비교사이트 등록", "가격 비교 사이트에 쇼핑몰 상품을 등록 시, 필요한 상품 DB 링크 주소를 제공하는 기능입니다."],
      ["k", "#fee500", "카카오 연동 설정", "카카오 채널, 톡 체크아웃과 같은 카카오 비즈니스를 간편하게 연결하고 관리할 수 있습니다."],
      ["G", "#4285f4", "구글 쇼핑 상품 피드", "광고 문구를 작성하거나 키워드를 선택할 필요 없이 상품 피드 기반 자동 완성되는 상품으로 구글 프리미엄 영역에서 진행합니다."],
      ["meta", "#0081fb", "Meta 비즈니스", "메타 비즈니스 계정을 연동하여 광고 운영부터 쇼핑 기능까지 다양한 마케팅 기능을 간편하게 이용할 수 있습니다.", true],
      ["V", "#17c3b2", "V파인더", "쇼핑몰 방문자의 행동 데이터를 분석해 맞춤 상품을 추천하는 개인화 마케팅 서비스입니다."],
      ["⌘", "#5cb85c", "네트워크 광고", "다양한 제휴 매체 네트워크에 쇼핑몰 광고를 노출할 수 있는 광고 상품입니다."],
    ];
    el.innerHTML =
      pageHead("채널", ["부가서비스", "부가서비스", "채널"]) +
      `<div class="ch-grid">${cards
        .map(
          (c) => `<a class="ch-card ${c[4] ? "is-new" : "is-dim"}" ${c[4] ? 'href="#/meta/home"' : ""}>
          <span class="ch-ic" style="background:${c[0] === "meta" ? "#fff" : c[1]};color:${c[1] === "#fee500" ? "#222" : "#fff"}">${c[0] === "meta" ? UI.icon.meta.replace('width="56" height="35"', 'width="30" height="19"') : c[0]}</span>
          <strong>${c[2]}${c[4] ? '<em class="new-badge">NEW</em>' : ""}</strong><p>${c[3]}</p></a>`
        )
        .join("")}</div>`;
    el.querySelectorAll(".ch-card.is-dim").forEach((a) => a.addEventListener("click", () => UI.toast("프로토타입 범위 밖의 메뉴입니다. Meta 비즈니스 카드를 선택해 주세요.", "info")));
    return el;
  }

  /* ---------------- 시나리오 패널 (Drawer) ---------------- */
  const drawerEl = document.getElementById("scn-drawer");
  function paintDrawer() {
    const s = Store.s;
    const sel = (name, val, opts) => `<select data-k="${name}">${opts.map((o) => `<option value="${o[0]}" ${String(val) === String(o[0]) ? "selected" : ""}>${o[1]}</option>`).join("")}</select>`;
    drawerEl.innerHTML = `
      <div class="drawer__head"><h3>프로토타입 시나리오 패널</h3><button type="button" class="drawer__close" aria-label="닫기">×</button></div>
      <div class="drawer__body">
        <p class="drawer__hint">QA·리뷰용 상태 전환 도구입니다. 실제 서비스 화면에는 존재하지 않습니다.</p>
        <h4>연동 상태 프리셋</h4>
        <div class="drawer__btns"><button type="button" class="btn btn--line btn--sm" data-act="reset-new">미연동(최초 진입)</button><button type="button" class="btn btn--line btn--sm" data-act="reset-conn">연동 완료(운영 중)</button></div>
        <div class="drawer__btns"><button type="button" class="btn btn--line btn--sm" data-act="reset-legacy">기존 상점(승계 전)</button></div>
        <h4>연결 관리</h4>
        <label>MBE 권한 여부 ${sel("mbe", !!s.mbe, [[false, "없음 (메이크샵 Meta 계정 연결 팝업)"], [true, "있음 (Meta Business Extension 위저드)"]])}</label>
        <label>Meta 로그인 결과(MBE 없음) ${sel("metaResult", s.metaResult || "multi", [["one", "성공-자산 1개씩"], ["multi", "성공-자산 여러 개"], ["noPage", "성공-페이지 없음"], ["noIg", "성공-인스타그램 없음"], ["noCatalog", "성공-카탈로그 없음"], ["noAd", "성공-광고 계정 없음"], ["noPixel", "성공-픽셀 없음"], ["cancel", "사용자 취소"], ["partial", "권한 일부 거부"]])}</label>
        <label>Facebook 로그인 계정 ${sel("fbLogin", s.fbLogin, [["email", "이메일(이메일 표시)"], ["phone", "휴대폰번호(이름 표시)"]])}</label>
        <label>Instagram 연결 ${sel("ig", s.ig, [[true, "연결됨"], [false, "미연결(위저드 스킵)"]])}</label>
        <label>자산 조회 결과 ${sel("assetError", s.assetError, [["none", "정상"], ["page", "페이지 조회 실패(확인불가)"], ["pixel", "픽셀 조회 실패(확인불가)"]])}</label>
        <label>도메인 인증 ${sel("domainVerified", s.domainVerified, [[false, "미인증(안내 노출)"], [true, "인증 완료(안내 미노출)"]])}</label>
        <label>연결 해제 결과 ${sel("unlinkResult", s.unlinkResult, [["success", "성공"], ["network", "실패 - 통신·서버 오류"], ["auth", "실패 - 인증·권한 오류"]])}</label>
        <h4>상품 피드</h4>
        <div class="drawer__btns"><button type="button" class="btn btn--line btn--sm" data-act="sync">Meta 심사 결과 동기화 (검토중→결과)</button><button type="button" class="btn btn--line btn--sm" data-act="queue">전송 큐 지금 처리 (반영대기→검토중)</button><button type="button" class="btn btn--line btn--sm" data-act="catalog">카탈로그 변경(재설정) 시뮬레이션</button><button type="button" class="btn btn--line btn--sm" data-act="addcat">쇼핑몰 최하위 분류 추가</button></div>
        <label>전송 큐 자동 처리 ${sel("queueAuto", s.queueAuto !== false, [[true, "사용 (반영 5초 후 자동 전송)"], [false, "일시정지 (반영대기 유지)"]])}</label>
        <h4>광고 관리</h4>
        <label>광고 계정 상태 ${sel("adStatus", s.ads.status, ["활성", "차단", "비활성", "미결제", "펜딩"].map((x) => [x, x]))}</label>
        <label>주문형 네이버페이+공통 인증키 ${sel("prNaver", s.prereq.naver, [[true, "설정됨"], [false, "미설정"]])}</label>
        <label>카카오 톡 체크아웃 연동 ${sel("prKakao", s.prereq.kakao, [[true, "연동됨"], [false, "미연동"]])}</label>
        <h4>데이터</h4>
        <div class="drawer__btns"><button type="button" class="btn btn--line btn--sm" data-act="clear">저장 데이터 전체 초기화</button></div>
      </div>`;
    drawerEl.querySelector(".drawer__close").addEventListener("click", () => UI.drawer(drawerEl, false));
    drawerEl.querySelectorAll("select[data-k]").forEach((x) =>
      x.addEventListener("change", () => {
        const v = x.value === "true" ? true : x.value === "false" ? false : x.value;
        const k = x.dataset.k;
        if (k === "adStatus") s.ads.status = v;
        else if (k === "prNaver") { s.prereq.naver = v; if (!v) s.ads.naver = "off"; }
        else if (k === "prKakao") { s.prereq.kakao = v; if (!v) s.ads.kakao = "off"; }
        else s[k] = v;
        Store.save();
        if (k === "queueAuto" && v) Store.scheduleQueue();
        render();
        UI.toast("시나리오 값이 변경되었습니다.", "info");
      })
    );
    drawerEl.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const a = b.dataset.act;
        if (a === "reset-legacy") { Store.reset("legacy"); location.hash = "#/channel"; render(); UI.drawer(drawerEl, false); }
        if (a === "reset-new") { Store.reset("new"); go("home"); }
        if (a === "reset-conn") { Store.reset("connected"); go("home"); }
        if (a === "sync") {
          if (!Store.s.connected) return UI.toast("연동 완료 상태에서만 사용할 수 있습니다.", "warn");
          const n = Store.syncMeta();
          UI.toast(n ? `검토중 상품 ${n}건의 Meta 처리 결과가 반영되었습니다.` : "검토중 상태의 상품이 없습니다.", "info");
          render();
        }
        if (a === "queue") {
          if (!Store.s.connected) return UI.toast("연동 완료 상태에서만 사용할 수 있습니다.", "warn");
          const n = Store.processQueue();
          UI.toast(n ? `반영대기 상품 ${n}건이 Meta로 전송되어 검토중으로 바뀌었습니다.` : "반영대기 상태의 상품이 없습니다.", "info");
          render();
        }
        if (a === "catalog") {
          if (!Store.s.connected) return UI.toast("연동 완료 상태에서만 사용할 수 있습니다.", "warn");
          Store.changeCatalog();
          UI.toast("카탈로그가 변경되어 기존 상품 피드 상태를 초기화하고 전송 대상 상품을 반영대기로 다시 등록했습니다.", "info");
          render();
        }
        if (a === "addcat") {
          Store.addLeafCategory();
          UI.toast("쇼핑몰에 최하위 분류 1개가 추가되었습니다. 카테고리 설정의 대상 수가 늘어납니다.", "info");
          render();
        }
        if (a === "clear") {
          try { localStorage.clear(); } catch (e) {}
          Store.reset("new");
          go("home");
        }
        paintDrawer();
      })
    );
  }
  document.getElementById("scn-open").addEventListener("click", () => {
    paintDrawer();
    UI.drawer(drawerEl, true);
  });
  document.getElementById("drawer-dim").addEventListener("click", () => UI.drawer(drawerEl, false));

  setTimeout(() => {
    render();
    lastHash = location.hash.split("?")[0];
  }, 0);

  return { go, render, startFbe, openWizard, openIgOnly, gotoConnectAndStart, emptyState, banner, section };
})();
