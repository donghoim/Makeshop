/* ==========================================================================
   SCR-GOOGLE-CONN-001 · Google 연결관리
   - Google 계정 연결 후 Merchant Center·Google Ads를 각각 따로 연결한다 (POL-035)
   - 연결 상태는 화면 진입마다 Google API로 다시 확인한다(결정 주체 Google, POL-036)
   - 연결 절차 세부 화면은 v0.1 화면설계서 4-2부터 4-18을 따르며, 여기서는 단계만 시뮬레이션한다
   ========================================================================== */
const GConnect = (function () {
  const G = () => window.GMOCK;
  const C = () => GCommon;

  function render(root, params) {
    const s = GStore.s;
    if (s.account === "none") {
      root.appendChild(
        App.emptyState({
          logo: C().gLogoBig(),
          title: "Google 계정 하나로<br>Merchant Center와 Google Ads를 연결하세요.",
          desc: "Google 계정을 연결한 뒤 Merchant Center(상품 피드)와 Google Ads(광고 성과)를 필요한 것부터 각각 연결할 수 있습니다.",
          btn: "Google 계정으로 시작하기",
          btnIcon: '<span class="g-ic">G</span>',
          note: "Merchant Center만 연결해도 상품 피드를, Google Ads만 연결해도 광고 성과를 이용할 수 있습니다.",
          onClick: () => C().startAccount(() => App.render()),
        })
      );
      if (params && params.open === "account") setTimeout(() => C().startAccount(() => App.render()), 150);
      return;
    }
    root.appendChild(App.banner("연결관리", "Google 계정을 연결하고 Merchant Center와 Google Ads를 각각 연결하는 공간입니다.<br>Google 계정 연결 후 두 서비스는 따로 연결할 수 있으며, 연결 상태와 계정 정보를 확인할 수 있습니다."));
    root.appendChild(accountSection());
    root.appendChild(mcSection());
    if (s.mc !== "none") root.appendChild(feedSection());
    root.appendChild(adsSection());
    if (params && params.open === "ads" && s.ads === "none") setTimeout(openAdsWizard, 150);
    if (params && params.focus === "mc") setTimeout(() => { const el = root.querySelector("#g-mc"); el && el.scrollIntoView({ behavior: "smooth", block: "start" }); el && el.classList.add("is-flash"); }, 50);
  }

  /* ---------------- 1. Google 계정 ---------------- */
  function accountSection() {
    const s = GStore.s;
    const re = s.account === "reauth";
    const body = `<dl class="kv"><div class="kv__row"><dt>Google 계정</dt><dd><span class="g-av">${G().account.name.charAt(0)}</span>${UI.esc(G().account.email)} ${re ? C().pill("재인증 필요", "red") : C().pill("연결됨")}</dd><dd class="kv__link">${re ? '<button type="button" class="btn btn--primary btn--sm" data-act="relogin">다시 연결하기</button>' : ""}</dd></div>
      ${re ? `<div class="kv__row"><dt></dt><dd class="kv__wide"><p class="note note--warn">${UI.icon.info}<span>Google 계정 인증이 만료되어 Merchant Center·Google Ads 모두 재인증이 필요합니다. 상품 피드 전송이 멈춰 있습니다.</span></p></dd></div>` : ""}</dl>`;
    const el = App.section("Google 계정", '<button type="button" class="btn btn--line btn--sm" data-act="unlink-all">전체 연결 해제</button>', body);
    el.querySelector('[data-act="unlink-all"]').addEventListener("click", async () => {
      if (!(await UI.confirm("Google 계정 연결을 해제하면 Merchant Center와 Google Ads 연결도 함께 해제되고 상품 피드 자동 전송이 중단됩니다.\n전체 연결을 해제하시겠습니까?"))) return;
      GStore.disconnectAll();
      App.render();
      UI.toast("Google 전체 연결이 해제되었습니다.", "success");
    });
    const rl = el.querySelector('[data-act="relogin"]');
    if (rl) rl.addEventListener("click", () => C().startAccount(() => { GStore.s.account = "connected"; if (GStore.s.mc === "reauth") GStore.s.mc = "connected"; if (GStore.s.ads === "reauth") GStore.s.ads = "connected"; GStore.save(); GStore.scheduleQueue(); App.render(); }));
    return el;
  }

  /* ---------------- 2. Merchant Center ---------------- */
  function mcSection() {
    const s = GStore.s;
    const st = GStore.mcState();
    let body;
    let actions = "";
    if (st === "none") {
      const pre = GStore.pre();
      const allDone = PRE_ITEMS.every((x) => pre.done[x.key]);
      body = `<p class="sec__lead">Merchant Center를 연결하면 메이크샵 상품을 Google에 무료 리스팅·쇼핑 광고로 노출할 수 있습니다.<br>아래 항목이 모두 완료되어야 Merchant Center를 연결할 수 있습니다. 항목을 누르면 설정 방법을 안내합니다.</p>
        <ul class="precheck">${PRE_ITEMS.map((x) => {
          const ok = pre.done[x.key];
          const auto = x.key === "connect";
          return `<li class="precheck__item ${ok ? "is-done" : ""}">${auto ? '<div class="precheck__row">' : `<button type="button" class="precheck__row" data-pre="${x.key}">`}
            <span class="precheck__mark ${ok ? "is-ok" : "is-no"}">${ok ? "O" : "X"}</span>
            <span class="precheck__txt"><b>${x.title}</b><span class="muted small">${x.desc}</span></span>
            <span class="precheck__end">${auto ? '<span class="muted small">자동 완료</span>' : "›"}</span>
          ${auto ? "</div>" : "</button>"}</li>`;
        }).join("")}</ul>
        <button type="button" class="btn btn--primary btn--lg" data-act="mc-connect" ${allDone ? "" : 'disabled title="준비 항목을 모두 완료해 주세요."'}>Merchant Center 연결하기</button>`;
    } else {
      const a = s.mcAccount || G().merchantCandidates[0];
      const statePill = st === "reauth" ? C().pill("재인증 필요", "red") : C().pill("연결됨");
      const domain = { none: [C().pill("인증 필요", "gray"), '<button type="button" class="btn btn--line btn--sm" data-act="domain">인증하기</button>'], verifying: [C().pill("인증 중", "line"), ""], done: [C().pill("인증 완료", "solid-blue"), ""], fail: [C().pill("인증 실패", "red"), '<button type="button" class="btn btn--line btn--sm" data-act="domain">다시 시도</button>'] }[s.domain];
      body = `<dl class="kv">
        <div class="kv__row"><dt>Merchant Center 계정 ID</dt><dd>${a.id} ${statePill}${s.mcSuspended ? " " + C().pill("계정 정지됨", "red") : ""}</dd><dd class="kv__link"><a class="ext" data-ext="Merchant Center 바로가기" data-url="https://merchants.google.com/mc/overview?a=${a.id}">Merchant Center 바로가기 ${UI.icon.ext}</a></dd></div>
        ${s.mcSuspended ? `<div class="kv__row"><dt></dt><dd class="kv__wide"><p class="note note--warn">${UI.icon.info}<span>Google이 Merchant Center 계정을 정지했습니다. 연결은 유지되며, 정지 해제는 Merchant Center에서 진행해 주세요.</span></p></dd></div>` : ""}
        ${st === "reauth" ? `<div class="kv__row"><dt></dt><dd class="kv__wide"><p class="note note--warn">${UI.icon.info}<span>Merchant Center 접근 권한을 확인할 수 없습니다. 다시 연결해 주세요. Google Ads는 영향이 없습니다.</span></p></dd></div>` : ""}
        <div class="kv__row"><dt>비즈니스 이름</dt><dd>${UI.esc(a.name)}</dd></div>
        <div class="kv__row"><dt>비즈니스 국가</dt><dd>대한민국</dd></div>
        <div class="kv__row"><dt>연결 완료 일시</dt><dd>2026-07-28 14:32</dd></div>
        <div class="kv__row"><dt>쇼핑몰 도메인 인증</dt><dd>${domain[0]} <span class="muted">${G().merchant.domain}${s.domain === "done" ? " · 2026-07-28 15:10" : ""}</span></dd><dd class="kv__link">${domain[1]}</dd></div>
        <div class="kv__row"><dt>판매국가·배송 설정</dt><dd>${s.shipping ? C().pill("설정 완료", "solid-blue") + ' <span class="muted">판매 국가 대한민국 · 쇼핑몰 배송 설정 자동 가져오기</span>' : C().pill("설정 필요", "gray")}</dd><dd class="kv__link"><button type="button" class="btn btn--line btn--sm" data-act="ship">${s.shipping ? "변경하기" : "설정하기"}</button></dd></div>
      </dl>`;
      actions = '<button type="button" class="btn btn--line btn--sm" data-act="mc-change">계정 변경</button><button type="button" class="btn btn--line btn--sm" data-act="mc-unlink">연결 해제</button>';
    }
    const el = App.section("Merchant Center", actions, body);
    el.id = "g-mc";
    C().bindExt(el);
    const on = (k, fn) => { const b = el.querySelector(`[data-act="${k}"]`); if (b) b.addEventListener("click", fn); };
    on("mc-connect", () => openMcWizard(false));
    el.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => openPreItem(b.dataset.pre)));
    on("mc-change", async () => {
      if (!(await UI.confirm("Merchant Center 계정을 바꾸면 Google 상품 피드 정보를 초기화하고 전송 대상 상품을 다시 전송합니다.\n계정을 변경하시겠습니까?"))) return;
      openMcWizard(true);
    });
    on("mc-unlink", async () => {
      if (!(await UI.confirm("Merchant Center 연결을 해제하면 상품 피드 자동 전송이 중단되고 쇼핑 광고 기능을 사용할 수 없습니다. Google Ads 연결은 유지됩니다.\n연결을 해제하시겠습니까?"))) return;
      GStore.disconnectMc();
      App.render();
      UI.toast("Merchant Center 연결이 해제되었습니다.", "success");
    });
    on("domain", () => {
      GStore.s.domain = "verifying";
      GStore.save();
      App.render();
      setTimeout(() => {
        GStore.s.domain = "done"; // Homepage.claimed 재조회 결과로 최종 판정 (POL-044)
        GStore.save();
        UI.toast("쇼핑몰 도메인 인증이 완료되었습니다.", "success");
        afterSetup();
      }, 1500);
    });
    on("ship", openShipping);
    return el;
  }
  /** 도메인 인증·판매국가·배송 설정이 모두 끝나면 카테고리 매칭 모달 1회 자동 노출 (POL-063) */
  function afterSetup() {
    App.render();
    const s = GStore.s;
    if (s.domain === "done" && s.shipping && !s.autoMatchShown) setTimeout(() => C().openCategoryMatch(true), 250);
  }
  function openShipping() {
    const body = `<dl class="kv">
        <div class="kv__row"><dt>판매 국가</dt><dd><select class="select" disabled><option>대한민국</option></select></dd></div>
        <div class="kv__row"><dt>통화</dt><dd><select class="select" disabled><option>KRW (대한민국 원)</option></select></dd></div>
        <div class="kv__row"><dt>배송 설정</dt><dd><label class="chk"><input type="radio" name="ship" checked /> 쇼핑몰 배송 설정 자동 가져오기</label></dd></div>
      </dl><p class="note">${UI.icon.info}<span>착불 배송 또는 무게·가격별 차등 배송비를 쓰면 자동으로 가져올 수 없어 Merchant Center에서 직접 설정해야 합니다.</span></p>`;
    const m = UI.modal({ title: "판매국가·배송 설정", size: "md", body, footer: '<button type="button" class="btn btn--line btn--lg" data-act="c">취소</button><button type="button" class="btn btn--dark btn--lg" data-act="ok">저장</button>' });
    m.el.querySelector('[data-act="c"]').addEventListener("click", () => m.close(true));
    m.el.querySelector('[data-act="ok"]').addEventListener("click", () => {
      GStore.s.shipping = true;
      GStore.save();
      m.close(true);
      UI.toast("판매국가·배송 설정이 저장되었습니다.", "success");
      afterSetup();
    });
  }
  /* ---------------- Merchant Center 준비 항목 (POL-042) ---------------- */
  const PRE_ITEMS = [
    { key: "connect", title: "커넥트 정보 등록", desc: "Google 로그인 정보로 자동 등록되어 별도 설정이 필요 없어요" },
    { key: "ssl", title: "SSL 인증 도메인 사용", desc: "체크아웃 과정이 유효한 SSL 인증서로 보호되어야 해요" },
    { key: "terms", title: "쇼핑몰 이용약관·환불정책 등록", desc: "개인정보처리방침·이용약관·배송·환불정책이 쇼핑몰에 공개되어 있어야 해요" },
    { key: "pay", title: "결제 수단 등록", desc: "쇼핑몰 체크아웃에서 결제가 정상적으로 완료될 수 있어야 해요" },
  ];
  /** 항목별 안내 모달. 현재 상태는 메이크샵 설정값으로 판정하고, [설정 완료 확인]을 눌러야 항목이 완료된다 */
  function openPreItem(key) {
    const pre = GStore.pre();
    const DEF = {
      ssl: {
        title: "SSL 인증 도메인 사용",
        lead: "Google Merchant Center는 쇼핑몰이 HTTPS(https://)로 연결되고, 체크아웃 과정이 유효한 SSL 인증서로 보호될 것을 요구해요.",
        ask: "아래에서 SSL 인증서 및 HTTPS 도메인 등록 여부를 확인해주세요.",
        state: () => (pre.raw.ssl === "done" ? "설정완료" : "미설정"),
        guide: () => (pre.raw.ssl === "nodomain" ? "설정 > 기본 설정 > 도메인에서 내 쇼핑몰 주도메인을 연결 후 체크해주세요." : "설정 > 기본 설정 > SSL 보안서버에서 SSL 인증서 발급을 확인해주세요."),
        btn: "도메인 설정으로 이동",
        check: null,
      },
      terms: {
        title: "쇼핑몰 이용약관 및 환불 정책 등록",
        lead: "Google Merchant Center 연동 시 쇼핑몰에 개인정보처리방침·이용약관·배송정책·환불정책 4가지가 모두 공개되어 있을 것을 요구합니다. 쇼핑몰 내 이용약관 및 환불 정책 등 누락된 경우에는 Google Merchant Center 이용이 제한될 수 있어요.",
        ask: "아래에서 등록된 약관 정보를 확인해주세요.",
        state: null,
        guide: () => "설정 > 기본 설정 > 약관 설정에서 약관을 확인하세요.",
        btn: "약관 설정으로 이동",
        check: "서비스 이용 약관 및 환불 정책이 등록된 쇼핑몰임을 확인하였습니다.",
      },
      pay: {
        title: "결제 수단 등록",
        lead: "Google Merchant Center는 쇼핑몰 체크아웃에서 결제가 정상적으로 완료될 수 있는 결제 수단이 등록되어 있을 것을 요구해요.",
        ask: "아래에서 결제 수단 등록 여부를 확인해주세요.",
        state: () => (pre.raw.pay ? "설정완료" : "미설정"),
        guide: () => "설정 > 결제 설정 > 전자결제(PG) 신청/관리에서 사용 가능한 결제 수단을 등록해주세요.",
        btn: "전자결제(PG) 신청/관리로 이동",
        check: "결제서비스가 정상적으로 등록된 쇼핑몰임을 확인하였습니다.",
      },
    }[key];
    const m = UI.modal({ title: DEF.title, size: "md", body: '<div id="pre-b"></div>', footer: '<button type="button" class="btn btn--line btn--lg" data-act="c">닫기</button><button type="button" class="btn btn--dark btn--lg" data-act="ok">설정 완료 확인</button>' });
    const box = m.el.querySelector("#pre-b");
    const ok = m.el.querySelector('[data-act="ok"]');
    let checked = !!pre.done[key];
    function paint() {
      const stv = DEF.state ? DEF.state() : null;
      box.innerHTML = `<p class="sec__lead">${DEF.lead}</p><p class="sec__lead">${DEF.ask}</p>
        <div class="graybox pre-state">${stv ? `<b>현재 상태: <span class="${stv === "설정완료" ? "txt-blue" : "txt-red"}">${stv}</span></b>` : ""}<ul><li>${DEF.guide()}</li></ul></div>
        <button type="button" class="btn btn--line" data-act="go">${DEF.btn}</button>
        <p class="muted small" style="margin:14px 0 8px">설정을 완료하셨다면 아래 확인 버튼을 눌러주세요.</p>
        ${DEF.check ? `<label class="chk"><input type="checkbox" id="pre-chk" ${checked ? "checked" : ""}/><span>${DEF.check}</span></label>` : ""}`;
      // SSL: 메이크샵 설정이 완료되어야, 약관: 확인 체크, 결제 수단: 설정완료 + 확인 체크
      ok.disabled = !((!DEF.state || stv === "설정완료") && (!DEF.check || checked));
      const ck = box.querySelector("#pre-chk");
      if (ck) ck.addEventListener("change", () => { checked = ck.checked; paint(); });
      box.querySelector('[data-act="go"]').addEventListener("click", () => {
        UI.toast("메이크샵 설정 화면이 새 창으로 열립니다. (프로토타입: 설정을 마친 것으로 가정합니다)", "info");
        if (key === "ssl") pre.raw.ssl = pre.raw.ssl === "nossl" ? "nodomain" : "done"; // 인증서 발급 → 주도메인 연결 순서로 시뮬레이션
        if (key === "pay") pre.raw.pay = true;
        GStore.save();
        paint();
      });
    }
    m.el.querySelector('[data-act="c"]').addEventListener("click", () => m.close(true));
    ok.addEventListener("click", () => {
      pre.done[key] = true;
      GStore.save();
      m.close(true);
      UI.toast(`${DEF.title} 항목이 완료되었습니다.`, "success");
      App.render();
    });
    paint();
  }

  /** Merchant Center 연결 마법사: 계정 선택 → 사업자 정보 제공 동의 → 전화번호 인증 → 약관 동의 (준비 항목은 연결관리 화면 체크리스트에서 완료) */
  function openMcWizard(isChange) {
    // 메이크샵은 Merchant Center 계정을 만들지 않음(POL-092). 데모: GStore.s.mcNoAccount = true 이면 계정 0개
    let candidates = GStore.s.mcNoAccount ? [] : G().merchantCandidates;
    let picked = candidates[0] || null;
    // 2단계는 판매자 센터 주소가 비어 있을 때만(POL-093), 3단계는 이미 인증된 계정이면 건너뜀(POL-043)
    let steps = [];
    function buildSteps() {
      if (isChange) { steps = ["계정 선택"]; return; }
      steps = ["계정 선택"];
      if (picked && !picked.address) steps.push("사업자 정보 제공 동의");
      if (!picked || !picked.phoneVerified) steps.push("대표 전화번호 인증");
      steps.push("판매자 약관 동의");
    }
    buildSteps();
    let i = 0;
    const phone = { verified: false, googleDone: false, failed: false }; // 전화번호 인증은 Google 화면에서 직접 진행 (POL-043)
    const m = UI.modal({ title: isChange ? "Merchant Center 계정 변경" : "Merchant Center 연결", size: "md", body: '<div id="mcw"></div>', footer: '<button type="button" class="btn btn--line btn--lg" data-act="prev">이전</button><button type="button" class="btn btn--dark btn--lg" data-act="next">다음</button>' });
    const box = m.el.querySelector("#mcw");
    const next = m.el.querySelector('[data-act="next"]');
    function paint() {
      const name = steps[i];
      const stepper = `<ol class="wstep">${steps.map((x, k) => `<li class="${k === i ? "is-on" : k < i ? "is-done" : ""}">${k + 1}. ${x}</li>`).join("")}</ol>`;
      let h = "";
      if (name === "계정 선택") h = candidates.length
        ? `<p class="sec__lead">연결할 Merchant Center 계정을 선택하세요.</p>${candidates.map((c, k) => `<label class="radio-card"><input type="radio" name="mc" value="${k}" ${c.id === picked.id ? "checked" : ""}/><span><b>${UI.esc(c.name)}</b><br><span class="muted">${c.id}</span></span></label>`).join("")}`
        : `<div class="infobox mc-none">${UI.icon.info}<div>연결할 Merchant Center 계정이 없습니다. Google 판매자 센터에서 계정을 만든 뒤 다시 선택해 주세요.</div></div><div class="row-inline"><button type="button" class="btn btn--line" data-act="mc-join">Google 판매자 센터 가입하기 ${UI.icon.ext}</button></div><p class="muted small">가입을 마치고 이 화면으로 돌아오면 계정 목록을 다시 조회합니다.</p>`;
      if (name === "사업자 정보 제공 동의") h = `<p class="sec__lead">판매자 센터에 사업장 주소가 등록되어 있지 않아 메이크샵 사업자 정보의 사업장 주소를 Google에 제공합니다.</p><div class="graybox"><b>Google에 제공하는 사업자 정보</b><ul><li>사업장 주소: 서울특별시 성동구 성수이로 ●● (마스킹)</li></ul></div><label class="chk"><input type="checkbox" id="mc-agree"/><span><em>(필수)</em>사업장 주소를 Google에 제공하는 데 동의합니다.</span></label>`;
      if (name === "대표 전화번호 인증") h = `<p class="sec__lead">대표 전화번호가 아직 인증되지 않았습니다. Google 판매자 센터에서 인증할 수 있습니다. 인증하지 않아도 [다음]으로 연결을 계속할 수 있습니다.</p>
        <div class="phone-box"><span class="muted">대표 전화번호 (판매자 센터 등록 번호)</span><b>${picked && picked.phoneMasked ? picked.phoneMasked : "판매자 센터에 등록된 전화번호가 없습니다."}</b><span id="ph-st">${phone.verified ? C().pill("인증 완료", "solid-blue") : C().pill("미인증", "gray")}</span></div>
        <div class="row-inline"><button type="button" class="btn btn--line" data-act="g-verify">Google에서 인증하기 ${UI.icon.ext}</button><button type="button" class="btn btn--dark" data-act="ph-check">인증 확인</button></div>
        <p class="muted small" id="ph-msg"></p>`;
      if (name === "판매자 약관 동의") h = `<div class="consent-box is-open"><div class="consent-box__text">Google Merchant Center 판매자 서비스 약관 (Google 제공 화면)</div></div><label class="chk"><input type="checkbox" id="mc-tos"/><span><em>(필수)</em>판매자 서비스 약관에 동의합니다.</span></label>`;
      box.innerHTML = stepper + h;
      m.el.querySelector('[data-act="prev"]').disabled = i === 0;
      next.textContent = i === steps.length - 1 ? "연결 완료" : "다음";
      box.querySelectorAll('input[name="mc"]').forEach((r) => r.addEventListener("change", () => { picked = candidates[+r.value]; buildSteps(); paint(); }));
      const join = box.querySelector('[data-act="mc-join"]');
      if (join) join.addEventListener("click", () => {
        UI.openExternal("Google 판매자 센터 가입", "https://merchants.google.com/");
        // 복귀 시 계정 목록 다시 조회(시뮬레이션)
        setTimeout(() => { GStore.s.mcNoAccount = false; GStore.save(); candidates = G().merchantCandidates; picked = candidates[0]; buildSteps(); paint(); UI.toast("Merchant Center 계정 목록을 다시 조회했습니다.", "success"); }, 1500);
      });
      const gv = box.querySelector('[data-act="g-verify"]');
      if (gv) gv.addEventListener("click", () => { phone.googleDone = true; UI.openExternal("Merchant Center 비즈니스 정보 · 전화번호 인증", "https://merchants.google.com/mc/businessinfo"); });
      const ck = box.querySelector('[data-act="ph-check"]');
      if (ck) ck.addEventListener("click", () => {
        // [인증 확인]을 누를 때만 phoneVerificationState 조회 — VERIFIED 인증 완료 / UNVERIFIED 미인증
        const st = box.querySelector("#ph-st");
        st.innerHTML = '<span class="spin"></span>';
        ck.disabled = true;
        setTimeout(() => {
          phone.verified = phone.googleDone;
          st.innerHTML = phone.verified ? C().pill("인증 완료", "solid-blue") : C().pill("미인증", "gray");
          box.querySelector("#ph-msg").textContent = phone.verified ? "Google에서 대표 전화번호 인증이 확인되었습니다." : "아직 인증되지 않았습니다. [Google에서 인증하기]로 인증을 마친 뒤 다시 확인해 주세요.";
          ck.disabled = false;
        }, 700);
      });
    }
    m.el.querySelector('[data-act="prev"]').addEventListener("click", () => { if (i > 0) { i--; paint(); } });
    next.addEventListener("click", async () => {
      const name = steps[i];
      if (name === "사업자 정보 제공 동의" && !box.querySelector("#mc-agree").checked) return UI.alert("사업자 정보 제공에 동의해 주세요.");
      if (name === "계정 선택" && !picked) return UI.alert("연결할 Merchant Center 계정이 없습니다. Google 판매자 센터에서 계정을 만든 뒤 다시 선택해 주세요.");
      if (name === "판매자 약관 동의" && !box.querySelector("#mc-tos").checked) return UI.alert("판매자 서비스 약관에 동의해 주세요.");
      if (i < steps.length - 1) { i++; paint(); return; }
      m.close(true);
      if (isChange) {
        GStore.changeMc(picked);
        UI.toast("Merchant Center 계정이 변경되었습니다. 전송 대상 상품을 반영대기로 다시 등록했습니다.", "success");
        App.render();
      } else {
        GStore.connectMc(picked);
        UI.toast("Merchant Center가 연결되었습니다. 도메인 인증과 판매국가·배송 설정을 진행해 주세요.", "success");
        App.nav("#/google/connect?focus=mc");
      }
    });
    paint();
  }

  /* ---------------- 3. 상품 피드 요약 (Meta 연결관리와 같은 구성) ---------------- */
  function feedSection() {
    const s = GStore.s;
    const list = GStore.products();
    const done = Store.leafCategories().every((c) => s.catUse[c.id] === false || GStore.validGpc(Store.s.catMap[c.id]));
    const c = GStore.counts(list);
    const sent = s.firstMatchDone;
    const body = `<dl class="kv">
        <div class="kv__row"><dt>카테고리 설정</dt><dd>${done ? C().pill("설정완료", "solid-blue") : C().pill("미설정", "gray")} <button type="button" class="btn btn--line btn--sm" data-act="match">상품 카테고리 매칭</button></dd></div>
        <div class="kv__row kv__row--top"><dt>Merchant Center 연동 상품</dt><dd class="kv__wide">${C().statusBar(c, sent ? s.lastAuto : null)}</dd></div>
      </dl>`;
    const el = App.section("상품 피드", "", body);
    el.querySelector('[data-act="match"]').addEventListener("click", () => C().openCategoryMatch(false));
    return el;
  }

  /* ---------------- 4. Google Ads ---------------- */
  function adsSection() {
    const s = GStore.s;
    const st = GStore.adsState();
    let body;
    let actions = "";
    if (st === "none") {
      body = `<p class="sec__lead">Google Ads를 연결하면 광고 측정 상태와 캠페인·상품 광고 성과를 확인할 수 있습니다. Merchant Center가 없어도 연결할 수 있습니다.</p><button type="button" class="btn btn--primary btn--lg" data-act="ads-connect">Google Ads 연결하기</button>`;
    } else {
      const a = s.adsAccount || G().adsAccounts[0];
      body = `<dl class="kv">
        <div class="kv__row"><dt>광고 계정</dt><dd>${UI.esc(a.name)} (${a.id}) ${st === "reauth" ? C().pill("재인증 필요", "red") : C().pill("연결됨")}</dd><dd class="kv__link"><a class="ext" data-ext="Google Ads 바로가기" data-url="https://ads.google.com/aw/overview?ocid=${a.id.replace(/-/g, "")}">Google Ads 바로가기 ${UI.icon.ext}</a></dd></div>
        ${st === "reauth" ? `<div class="kv__row"><dt></dt><dd class="kv__wide"><p class="note note--warn">${UI.icon.info}<span>Google Ads 접근 권한을 확인할 수 없습니다. 다시 연결해 주세요. 상품 피드 전송은 계속됩니다.</span></p></dd></div>` : ""}
        <div class="kv__row"><dt>Merchant Center 연결</dt><dd>${s.mc !== "none" ? C().pill("연결됨") : C().pill("미연결", "gray") + ' <span class="muted">쇼핑 광고 성과는 Merchant Center 연결 후 확인할 수 있습니다.</span>'}</dd></div>
      </dl>`;
      actions = '<button type="button" class="btn btn--line btn--sm" data-act="ads-change">계정 변경</button><button type="button" class="btn btn--line btn--sm" data-act="ads-unlink">연결 해제</button>';
    }
    const el = App.section("Google Ads", actions, body);
    C().bindExt(el);
    const on = (k, fn) => { const b = el.querySelector(`[data-act="${k}"]`); if (b) b.addEventListener("click", fn); };
    on("ads-connect", openAdsWizard);
    on("ads-change", openAdsWizard);
    on("ads-unlink", async () => {
      if (!(await UI.confirm("Google Ads 연결만 해제합니다. Merchant Center와 상품 피드는 유지됩니다.\n연결을 해제하시겠습니까?"))) return;
      GStore.disconnectAds();
      App.render();
      UI.toast("Google Ads 연결이 해제되었습니다.", "success");
    });
    return el;
  }
  /** Google Ads 연결: 약관 동의 → 계정 선택 → 연동 설정 확인(10개 항목, 필수 3개) → 완료 */
  function openAdsWizard() {
    const steps = ["약관 동의", "계정 선택", "연동 설정 확인"];
    const CHECKS = [["계정 연결", true], ["광고 성과 조회 권한", true], ["연결 정보 저장", true], ["Google Tag 설치", false], ["향상된 전환 설정", false], ["전환 액션 확인", false], ["Merchant Center 연결 확인", false], ["결제 정보 확인", false], ["계정 상태 확인", false], ["자동 태그 추가", false]];
    let i = 0;
    let picked = G().adsAccounts[0];
    const m = UI.modal({ title: "Google Ads 연결", size: "md", body: '<div id="adw"></div>', footer: '<button type="button" class="btn btn--line btn--lg" data-act="prev">이전</button><button type="button" class="btn btn--dark btn--lg" data-act="next">다음</button>' });
    const box = m.el.querySelector("#adw");
    const next = m.el.querySelector('[data-act="next"]');
    function paint() {
      const stepper = `<ol class="wstep">${steps.map((x, k) => `<li class="${k === i ? "is-on" : k < i ? "is-done" : ""}">${k + 1}. ${x}</li>`).join("")}</ol>`;
      let h = "";
      if (i === 0) h = `<div class="consent-box is-open"><div class="consent-box__text">Google Ads 계정의 캠페인·성과 데이터를 메이크샵에서 조회하고, 쇼핑몰에 Google Tag를 설치합니다.</div></div><label class="chk"><input type="checkbox" id="ad-agree"/><span><em>(필수)</em>위 내용에 동의합니다.</span></label>`;
      if (i === 1) h = `<p class="sec__lead">연결할 Google Ads 계정을 선택하세요.</p>${G().adsAccounts.map((c, k) => `<label class="radio-card"><input type="radio" name="ad" value="${k}" ${c.id === picked.id ? "checked" : ""}/><span><b>${UI.esc(c.name)}</b><br><span class="muted">고객 ID ${c.id}</span></span></label>`).join("")}`;
      if (i === 2) h = `<p class="sec__lead">연동 설정을 확인하고 있습니다. 필수 3개 항목이 모두 완료되어야 연결됩니다.</p><ul class="checklist" id="ad-checks">${CHECKS.map((c) => `<li><span class="spin"></span>${c[0]}${c[1] ? ' <em class="req">필수</em>' : ""}<span class="muted">확인 중</span></li>`).join("")}</ul>`;
      box.innerHTML = stepper + h;
      m.el.querySelector('[data-act="prev"]').disabled = i === 0 || i === 2;
      next.textContent = i === 2 ? "연결 완료" : "다음";
      box.querySelectorAll('input[name="ad"]').forEach((r) => r.addEventListener("change", () => (picked = G().adsAccounts[+r.value])));
      if (i === 2) {
        next.disabled = true;
        box.querySelectorAll("#ad-checks li").forEach((li, k) =>
          setTimeout(() => {
            const opt = !CHECKS[k][1] && k % 3 === 1;
            li.querySelector(".spin").outerHTML = opt ? '<span class="warn">!</span>' : '<span class="ok">✓</span>';
            li.lastElementChild.textContent = opt ? "설정 필요" : "완료";
            if (k === CHECKS.length - 1) next.disabled = false;
          }, 180 * (k + 1))
        );
      }
    }
    m.el.querySelector('[data-act="prev"]').addEventListener("click", () => { if (i > 0) { i--; paint(); } });
    next.addEventListener("click", () => {
      if (i === 0 && !box.querySelector("#ad-agree").checked) return UI.alert("필수 항목에 동의해 주세요.");
      if (i < 2) { i++; paint(); return; }
      GStore.connectAds(picked);
      m.close(true);
      App.render();
      UI.toast("Google Ads가 연결되었습니다. '설정 필요' 항목은 오류가 아니며 구글애즈 탭에서 확인할 수 있습니다.", "success");
    });
    paint();
  }

  return { render, openAdsWizard, openMcWizard };
})();
