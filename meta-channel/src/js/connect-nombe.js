/* ==========================================================================
   MBE 권한 없음 — 메이크샵 "Meta 계정 연결" 위저드 (buildStepsNoMbe)
   흐름: 안내 동의 → [Meta 창] Facebook 로그인 → 권한 동의
         → [메이크샵 위저드] 페이지 → 비즈니스 → Instagram → 카탈로그 → 광고 계정 → 픽셀 → 연결 요청 검토 [저장] (라디오, 1개씩)
   - 디자인·구조는 MBE 없이 열리는 실제 Meta 비즈니스 로그인 화면(체크박스)과 같게, 선택만 라디오로 바꾼다
   - 메이크샵 위저드는 기존 MBE 위저드와 같은 카드·목록·하단 버튼으로 그린다.
     단, Meta 화면이 아니므로 창 제목("Facebook - Chrome")·facebook.com 주소창·Facebook 로고는 쓰지 않는다.
   - 단계는 STEP_DEFS 배열(키·제목·필수·건너뛰기·없을 때 처리)로 정의한다.
   - 기존 MBE 위저드(FbeOAuth.buildSteps)는 수정하지 않는다.
   ========================================================================== */
const ConnectNoMbe = (function () {
  /* ---------------- 더미 자산 (비즈니스 > 페이지 > 인스타그램, 비즈니스 > 카탈로그·광고 계정·픽셀) ---------------- */
  const FULL = {
    biz: [{ id: "biz_001", name: "샘플 스토어", desc: "비즈니스 포트폴리오 · ID DUMMY_BIZ_001" }, { id: "biz_002", name: "샘플 스토어 2호점", desc: "비즈니스 포트폴리오 · ID DUMMY_BIZ_002" }],
    page: [
      { id: "page_001", parent: "biz_001", name: "샘플 스토어", desc: "페이지 ID DUMMY_PAGE_001" },
      { id: "page_002", parent: "biz_001", name: "샘플 스토어 이벤트", desc: "페이지 ID DUMMY_PAGE_002" },
      { id: "page_003", parent: "biz_002", name: "샘플 스토어 2호점", desc: "페이지 ID DUMMY_PAGE_003" },
    ],
    ig: [
      { id: "ig_001", parent: "page_001", name: "@sample.store", desc: "샘플 스토어 페이지에 연결됨" },
      { id: "ig_002", parent: "page_002", name: "@sample.store.event", desc: "샘플 스토어 이벤트 페이지에 연결됨" },
      { id: "ig_003", parent: "page_003", name: "@sample.store2", desc: "샘플 스토어 2호점 페이지에 연결됨" },
    ],
    catalog: [
      { id: "cat_001", parent: "biz_001", name: "샘플 스토어 카탈로그", desc: "카탈로그 ID DUMMY_CATALOG_001" },
      { id: "cat_002", parent: "biz_001", name: "샘플 스토어 시즌 카탈로그", desc: "카탈로그 ID DUMMY_CATALOG_002" },
      { id: "cat_003", parent: "biz_002", name: "샘플 스토어 2호점 카탈로그", desc: "카탈로그 ID DUMMY_CATALOG_003" },
    ],
    ad: [
      { id: "ad_001", parent: "biz_001", name: "샘플 스토어 광고계정", desc: "계정 번호 act_DUMMY_001" },
      { id: "ad_002", parent: "biz_001", name: "샘플 스토어 리타겟팅", desc: "계정 번호 act_DUMMY_002" },
      { id: "ad_003", parent: "biz_002", name: "샘플 스토어 2호점 광고계정", desc: "계정 번호 act_DUMMY_003" },
    ],
    pixel: [
      { id: "px_001", parent: "biz_001", name: "샘플 스토어 픽셀", desc: "픽셀 ID DUMMY_PIXEL_001" },
      { id: "px_002", parent: "biz_002", name: "샘플 스토어 2호점 픽셀", desc: "픽셀 ID DUMMY_PIXEL_002" },
    ],
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  /** 시나리오 패널 "Meta 로그인 결과" → 로그인한 Facebook 계정이 가진 자산 */
  const SCENARIO = {
    one: () => { const d = clone(FULL); Object.keys(d).forEach((k) => (d[k] = [d[k][0]])); return d; },
    multi: () => clone(FULL),
    noPage: () => Object.assign(clone(FULL), { page: [], ig: [] }),
    noIg: () => Object.assign(clone(FULL), { ig: [] }),
    noCatalog: () => Object.assign(clone(FULL), { catalog: [] }),
    noAd: () => Object.assign(clone(FULL), { ad: [] }),
    noPixel: () => Object.assign(clone(FULL), { pixel: [] }),
  };
  function assetsFor(result) { return (SCENARIO[result] || SCENARIO.multi)(); }

  /* ---------------- 단계 정의 ----------------
     empty: block(진행 불가 + 만들기 링크) | skip(건너뛰기) | create(새로 만들기만)
     parentKey: 목록을 거르는 상위 단계, resets: 값이 바뀌면 초기화할 하위 단계 */
  const STEP_DEFS = [
    // 순서·문구 구조는 실제 Meta 비즈니스 로그인 화면(페이지 → 비즈니스 → Instagram → 액세스 요청 검토) 기준, 선택은 라디오 1개
    { key: "page", title: "MakeShop에서 사용할 페이지 선택", label: "Facebook 페이지", required: true, empty: "block",
      desc: "이 쇼핑몰과 연결할 페이지 1개를 선택하세요. 나중에 연결 관리에서 변경할 수 있습니다.",
      createLink: ["Facebook 페이지 만들기", "https://www.facebook.com/pages/create"], resets: ["ig"] },
    { key: "biz", title: "MakeShop에서 사용할 비즈니스 선택", label: "비즈니스 포트폴리오", required: true, empty: "block",
      desc: "이 쇼핑몰과 연결할 비즈니스 1개를 선택하세요. 카탈로그·광고 계정·픽셀은 선택한 비즈니스 기준으로 표시됩니다.",
      createLink: ["Meta 비즈니스 포트폴리오 만들기", "https://business.facebook.com/overview"], resets: ["catalog", "ad", "pixel"] },
    { key: "ig", title: "MakeShop에서 사용할 Instagram 계정 선택", label: "Instagram 계정", required: false, skippable: true, empty: "skip", parentKey: "page",
      desc: "선택한 페이지에 연결된 Instagram 계정 1개를 선택하세요. 연결하지 않으려면 건너뛸 수 있습니다.", resets: [] },
    { key: "catalog", title: "MakeShop에서 사용할 카탈로그 선택", label: "카탈로그", required: true, empty: "create", parentKey: "biz", createName: "새 카탈로그 만들기",
      desc: "쇼핑몰 상품을 동기화할 카탈로그 1개를 선택하세요.", resets: [] },
    { key: "ad", title: "MakeShop에서 사용할 광고 계정 선택", label: "광고 계정", required: true, empty: "block", parentKey: "biz",
      desc: "광고 성과를 조회할 광고 계정 1개를 선택하세요.",
      createLink: ["Meta 광고 계정 만들기", "https://business.facebook.com/settings/ad-accounts"], resets: [] },
    { key: "pixel", title: "MakeShop에서 사용할 픽셀 선택", label: "픽셀", required: true, empty: "create", parentKey: "biz", createName: "새 픽셀 만들기",
      desc: "쇼핑몰에 연결할 픽셀 1개를 선택하세요.",
      note: "선택한 픽셀로 쇼핑몰 방문·구매 이벤트가 전송됩니다. 기존에 직접 설치한 픽셀이 있다면 중복 집계 여부를 확인해 주세요.", resets: [] },
  ];
  function buildStepsNoMbe(only) {
    if (only) return STEP_DEFS.filter((d) => d.key === only);
    return STEP_DEFS.concat([{ key: "confirm", title: "연결 요청 검토" }]);
  }
  const DENIED = [
    ["제품 카탈로그 관리", "상품 피드(카탈로그 상품 동기화)를 사용할 수 없습니다."],
    ["광고 계정 조회", "광고 관리(광고 성과 조회)를 사용할 수 없습니다."],
  ];

  function rootEl() {
    let el = document.getElementById("fbwin-root");
    if (!el) { el = document.createElement("div"); el.id = "fbwin-root"; document.body.appendChild(el); }
    return el;
  }

  /**
   * data: 로그인한 Facebook 계정의 전체 자산 {biz:[],page:[],...}
   * only: "ig" → 연결 관리 [연결하기]용 단독(인스타그램 단계만)
   * result: 시나리오 값(partial 은 권한 일부 거부 안내부터)
   */
  function open({ data, result, only, base, onComplete, onCancel, reauth }) {
    const steps = buildStepsNoMbe(only);
    const sel = only ? clone(base || {}) : {};
    const auto = {};
    const drafts = {};
    let idx = 0;
    const root = rootEl();

    const close = () => { root.innerHTML = ""; if (typeof SidePanel !== "undefined") SidePanel.clearOverride(); };
    const cancel = () => { close(); onCancel && onCancel(); };
    const listFor = (def) => {
      const all = data[def.key] || [];
      if (!def.parentKey) return all;
      const p = sel[def.parentKey];
      return p && p !== "skip" ? all.filter((x) => x.parent === p.id) : [];
    };

    /** 기존 위저드와 같은 카드. 창 제목·주소창 대신 메이크샵 헤더 */
    function chrome(sideTitle, sideDesc) {
      if (typeof SidePanel !== "undefined") SidePanel.setOverride(sideTitle, sideDesc);
      const pct = only ? 100 : Math.round((idx / (steps.length - 1)) * 100);
      root.innerHTML = `
        <div class="fbwin-overlay">
          <div class="fbwin" role="dialog" aria-modal="true" aria-label="Meta 계정 연결">
            <div class="nmw__head"><span>Meta 계정 연결</span><span class="x" data-act="close" aria-label="닫기">&#10005;</span></div>
            <div class="fbwin__progress"><i style="width:${pct}%"></i></div>
            <div class="fbwin__body" id="fbwin-body"></div>
            <div id="fbwin-footzone"></div>
          </div>
        </div>`;
      root.querySelector('[data-act="close"]').onclick = cancel;
      return { body: root.querySelector("#fbwin-body"), foot: root.querySelector("#fbwin-footzone") };
    }
    function navFoot(foot, { back, next, nextLabel, skip }) {
      foot.innerHTML = `
        <div class="fbwin__navfoot">
          <div></div>
          <div class="fbwin__navfoot-right">
            ${back ? '<button class="fb-mini-btn" data-nav="back">뒤로</button>' : ""}
            ${skip ? '<button class="fb-mini-btn" data-nav="skip">건너뛰기</button>' : ""}
            ${next ? `<button class="fb-mini-btn fb-mini-btn--primary" data-nav="next">${nextLabel || "다음"}</button>` : ""}
          </div>
        </div>`;
            if (back) foot.querySelector('[data-nav="back"]').onclick = back;
      if (skip) foot.querySelector('[data-nav="skip"]').onclick = skip;
      if (next) foot.querySelector('[data-nav="next"]').onclick = next;
    }
    const goReauth = () => { close(); reauth && reauth(); };

    /* ---------- 권한 일부 거부 ---------- */
    function paintPartial() {
      const { body, foot } = chrome("권한 일부 거부", "<p>Meta 창에서 일부 권한을 허용하지 않은 경우입니다. 사용할 수 없는 기능을 안내하고 권한을 다시 설정하도록 합니다.</p>");
      body.innerHTML = `
        <h2 class="fbstep-head">일부 권한이 허용되지 않았습니다</h2>
        <p class="fbstep-desc">허용하지 않은 권한에 따라 아래 기능을 사용할 수 없습니다. 모든 기능을 사용하려면 권한을 다시 설정해 주세요.</p>
        ${DENIED.map((d) => `<div class="fbperm-row"><span class="ico">&#9888;</span><div><div style="font-weight:600;">${d[0]} 권한 없음</div><div style="color:#8a8d91;">${d[1]}</div></div></div>`).join("")}`;
      navFoot(foot, { next: goReauth, nextLabel: "권한 다시 설정" });
    }

    /* ---------- 단계 이동 (선택지 1개면 자동 선택 후 건너뜀, 인스타그램 제외) ---------- */
    function enter(i, dir) {
      idx = i;
      const def = steps[idx];
      if (def.key !== "confirm") {
        if (dir > 0 && !def.skippable && !only) {
          const list = listFor(def);
          if (list.length === 1) { sel[def.key] = list[0]; auto[def.key] = true; return enter(idx + 1, 1); }
        }
        if (dir < 0 && auto[def.key] && idx > 0) return enter(idx - 1, -1);
        auto[def.key] = false;
      }
      if (def.key === "confirm") return paintConfirm();
      paintAsset(def);
    }
    const prevIdx = () => { for (let k = idx - 1; k >= 0; k--) if (!auto[steps[k].key]) return k; return -1; };

    function rowHtml(id, name, desc, on) {
      return `<div class="fbrow ${on ? "is-selected" : ""}" data-id="${id}"><div class="fbrow__icon">${UI.esc((name || "").replace(/^@/, "").charAt(0))}</div><div class="fbrow__body"><div class="fbrow__name">${UI.esc(name)}</div>${desc ? `<div class="fbrow__desc">${UI.esc(desc)}</div>` : ""}</div><div class="fbrow__radio"></div></div>`;
    }

    function paintAsset(def) {
      const list = listFor(def);
      const { body, foot } = chrome(def.title, `<p>메이크샵이 제공하는 화면입니다. 로그인한 Facebook 계정의 ${def.label}을(를) 모두 불러와 이 쇼핑몰에서 사용할 1개를 라디오로 선택합니다.</p>${def.required ? "<p>필수 단계입니다.</p>" : "<p>선택 단계로, 건너뛸 수 있습니다.</p>"}`);
      const cur = sel[def.key];
      const curId = cur && cur !== "skip" ? cur.id : cur;
      let inner;
      if (list.length) {
        inner = `<div class="fblist">${list.map((x) => rowHtml(x.id, x.name, x.desc, curId === x.id)).join("")}</div>`;
      } else if (def.empty === "create") {
        inner = `<p class="fbstep-desc">Facebook 계정에 ${def.label}이(가) 없습니다. 새로 만들어 연결할 수 있습니다.</p>
          <div class="fblist">${rowHtml("new", def.createName, "연동 완료 시 Meta에 새로 만듭니다.", curId === "new")}</div>
          <div class="nmw__new"><input type="text" id="nmw-new" maxlength="50" placeholder="${def.label} 이름 입력" value="${UI.esc(drafts[def.key] || "")}"></div>`;
      } else if (def.empty === "block") {
        inner = `<div class="nmw__blocked"><b>Facebook 계정에 ${def.label}이(가) 없어 연동을 진행할 수 없습니다.</b><br>Meta에서 ${def.label}을(를) 만든 뒤 다시 불러와 주세요.
          <div class="btns"><button class="fb-mini-btn" data-ext="${def.createLink[0]}" data-url="${def.createLink[1]}">${def.createLink[0]}</button><button class="fb-mini-btn fb-mini-btn--primary" data-act="reauth">다시 불러오기</button></div></div>`;
      } else {
        inner = `<p class="fbstep-desc">선택한 페이지에 연결된 ${def.label}이(가) 없습니다. [건너뛰기]로 다음 단계를 진행해 주세요.</p>`;
      }
      body.innerHTML = `
        <h2 class="fbstep-head">${def.title}</h2>
        <p class="fbstep-desc">${def.desc}<br>로그인한 Facebook 계정으로 관리할 수 있는 항목이 모두 표시됩니다.</p>
        ${def.note ? `<div class="nmw__note">${def.note}</div>` : ""}
        ${inner}
        <p class="nmw__err" id="nmw-err" role="alert"></p>
        <a class="nmw__relink" data-act="reauth">찾는 계정이 없나요? 다른 Facebook 계정으로 다시 로그인하기</a>`;
      const err = body.querySelector("#nmw-err");
      const nameInp = body.querySelector("#nmw-new");
      const choose = (id) => {
        const prev = sel[def.key] && sel[def.key] !== "skip" ? sel[def.key].id : null;
        sel[def.key] = id === "new" ? { id: "new", name: "", desc: "" } : list.find((x) => x.id === id);
        if (prev && prev !== id) def.resets.forEach((k) => { delete sel[k]; delete auto[k]; }); // 상위 변경 → 하위 초기화
        body.querySelectorAll(".fbrow[data-id]").forEach((r) => r.classList.toggle("is-selected", r.dataset.id === id));
        err.textContent = "";
        if (nameInp && id === "new") nameInp.focus();
      };
      body.querySelectorAll(".fbrow[data-id]").forEach((r) => (r.onclick = () => choose(r.dataset.id)));
      if (nameInp) nameInp.oninput = () => { drafts[def.key] = nameInp.value; if (!sel[def.key]) choose("new"); };
      body.querySelectorAll('[data-act="reauth"]').forEach((x) => (x.onclick = goReauth));
      body.querySelectorAll("[data-ext]").forEach((x) => (x.onclick = () => UI.openExternal(x.dataset.ext, x.dataset.url)));

      const canGo = list.length || def.empty !== "block";
      const p = only ? -1 : prevIdx();
      navFoot(foot, {
        back: p >= 0 ? () => enter(p, -1) : null,
        skip: def.skippable ? () => { sel[def.key] = "skip"; next(); } : null,
        nextLabel: only ? "저장" : "계속",
        next: canGo ? () => {
          const v = sel[def.key];
          if (!v && def.skippable && !list.length) { sel[def.key] = "skip"; return next(); }
          if (!v || v === "skip" && !def.skippable) { err.textContent = def.required ? "연결할 항목을 선택해 주세요" : "연결할 항목을 선택하거나 [건너뛰기]를 눌러 주세요"; return; }
          if (v.id === "new") {
            const name = nameInp ? nameInp.value.trim() : "";
            if (!name) { err.textContent = `${def.label} 이름을 입력해 주세요`; nameInp && nameInp.focus(); return; }
            v.name = name; v.desc = "새로 만듦 · ID DUMMY_NEW_" + def.key.toUpperCase();
            UI.toast(`${def.label} '${UI.esc(name)}'을(를) 만들었습니다. (생성 시뮬레이션)`, "success");
          }
          next();
        } : null,
      });
    }
    function next() {
      if (only) { close(); return onComplete && onComplete(sel); }
      enter(idx + 1, 1);
    }

    /* ---------- 연결 요청 검토 (Meta "액세스 요청 검토" 구조) → [저장] ---------- */
    function paintConfirm() {
      const { body, foot } = chrome("연결 요청 검토", "<p>선택한 6개 항목을 검토하고 [저장]으로 연동을 완료합니다. Instagram을 건너뛰었다면 '연결 안 함'으로 표시됩니다.</p>");
      body.innerHTML = `
        <h2 class="fbstep-head">MakeShop 연결 요청 검토</h2>
        ${STEP_DEFS.map((d) => {
          const v = sel[d.key];
          return `<div class="fbperm-row"><div><div style="font-weight:600;">${d.label}</div><div style="color:#8a8d91;">${!v || v === "skip" ? "연결 안 함" : UI.esc(v.name) + " 1개 선택됨"}</div></div></div>`;
        }).join("")}
        <p class="fbwin__sub" style="text-align:left;margin-top:12px;">저장하면 선택한 항목으로 상품 피드 동기화와 광고 성과 조회가 시작됩니다.</p>`;
      navFoot(foot, { back: () => enter(prevIdx(), -1), next: () => { close(); onComplete && onComplete(sel); }, nextLabel: "저장" });
    }

    if (result === "partial") paintPartial();
    else enter(0, 1);
  }

  return { open, assetsFor, buildStepsNoMbe, STEP_DEFS, FULL };
})();
