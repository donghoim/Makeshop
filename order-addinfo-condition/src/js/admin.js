/* ==========================================================================
   관리자 화면
   - WF-001 주문/가입창 안내문구 > 주문서 작성 추가입력폼 영역·목록 (FR-001, 기존 메뉴 개선)
   - WF-002 항목 등록·수정 창 + 노출 조건 (FR-002·003·004)
   - WF-005 관리자 주문상세 추가 정보 (FR-010)
   디자인은 Meta·Google 채널 목업의 카드·섹션·표·버튼·팝업을 그대로 쓴다.
   ========================================================================== */
const Admin = (function () {
  const esc = (x) => UI.esc(x);
  const fmt = (n) => Store.fmt(n);
  const MAX = 10; // POL-003

  function head(title, crumbs, manual) {
    const m = manual ? `<a class="chip-manual chip-manual--link" href="${manual}" target="_blank" rel="noopener" title="매뉴얼 새 창으로 열기">매뉴얼</a>` : '<span class="chip-manual">매뉴얼</span>';
    return `<div class="page-head"><h1>${title}${m}</h1><div class="crumbs">${crumbs.map((c) => `<span>${c}</span>`).join("")}</div></div>`;
  }
  /** 버튼형 선택(현행 결제 방식 설정 '노출 여부'와 같은 cmx-radiobox) */
  function seg(name, opts, val, sm) {
    return `<div class="cmx-radiobox ${sm ? "cmx-radiobox--sm" : ""}" data-seg="${name}">${opts.map(([v, l]) => `<label><input type="radio" name="seg-${name}" value="${v}" ${String(val) === String(v) ? "checked" : ""}/><span>${l}</span></label>`).join("")}</div>`;
  }
  /* 칸 이름 옆 (?) 도움말 — 하단 알림을 줄이고 칸별 설명은 여기로 옮김(2026-12-01) */
  const HELP = {
    "항목명": "주문서와 주문 후 화면에 보이는 이름입니다. 같은 이름은 등록할 수 없고 ‘ “ \\ | = 기호는 쓸 수 없습니다.",
    "안내 문구": "입력칸 안에 흐리게 보이는 문구입니다(셀렉트 박스는 첫 줄). 최대 50자입니다.",
    "최대 입력 글자": "최대 250자입니다. 비워 두면 입력칸 길이와 같게 저장됩니다.",
    "입력칸 크기": "가로는 한 줄에 들어가는 글자 수(열), 세로는 줄 수(행)입니다.",
    "암호화": "쇼핑몰·관리자 주문 화면에서는 가려지고 주문 엑셀에서는 풀려서 보입니다. 주민등록번호는 관세법에 따라 ‘해외 구매 대행’ 사업자만 수집할 수 있습니다.",
    "선택지": "한 줄에 하나씩, 최대 10개까지 입력합니다. 추가 금액은 0 이상 숫자이며 비우면 0원입니다. 구매자가 고른 금액은 결제 금액에 더해지고 할인·쿠폰은 적용되지 않습니다. 주문 전체 취소 시 환불되고 반품·교환·일부 취소 시에는 환불되지 않습니다.",
    "한 줄에 보일 개수": "주문서 한 줄에 보이는 선택지 수입니다.",
    "노출여부": "노출 안 함이면 조건과 관계없이 주문서에 보이지 않습니다. 미리 만들어 두고 사용할 때 노출로 바꿔 주세요.",
    "상품 조건": "주문 상품 중 선택한 분류(하위 분류 포함)나 상품이 하나라도 있으면 보입니다.",
    "금액 조건": "상품 조건과 금액 조건을 모두 충족해야 보입니다. 구매자가 쿠폰·배송지를 바꾸면 다시 확인합니다.",
    "금액 기준": "[할인 전 금액]\n- 상품 조건에 맞는 상품의 (판매가+옵션가)×수량을 더한 금액입니다.\n- 상품 조건이 전체 상품이면 주문 상품 전체를 더합니다.\n[할인 후 금액]\n- 주문 상품 금액에서 상품 할인·쿠폰 할인·주문 할인을 뺀 금액입니다.\n- 적립금·예치금 사용액은 빼지 않습니다.\n- 추가 정보 금액은 넣지 않습니다.",
    "배송비": "금액 기준으로 낸 금액에 주문 배송비를 더해서 조건을 판단할지 정합니다.\n예: 상품 48,000원, 배송비 3,000원\n- 포함: 51,000원으로 판단\n- 포함 안 함: 48,000원으로 판단",
  };
  const qtip = (k) => `<span class="tip" tabindex="0" aria-label="${k} 도움말">?<span class="tip__box" role="tooltip"><b>${k}</b>${UI.esc(HELP[k]).replace(/\n/g, "<br>")}</span></span>`;
  const frow = (label, ctl, cls) => { const k = label.replace(/<[^>]+>|\*/g, "").trim(); return `<div class="flex gap-30 frow2 ${cls || ""}"><p class="flab">${label}${HELP[k] ? qtip(k) : ""}</p><div class="fcol">${ctl}</div></div>`; };
  function section(title, actions, body, cls) {
    return `<section class="card sec ${cls || ""}"><div class="sec__head"><h3>${title}</h3><div class="sec__actions">${actions || ""}</div></div><div class="sec__body">${body}</div></section>`;
  }

  /* 하단 알림 — 현행 '주문서 작성 추가입력폼' 알림(dl.cont-dl-txt)을 바뀐 기능에 맞게 정리(2026-12-01) */
  const ALARM = [
    ["입력항목은 최대 10개까지 가능합니다."],
    ["항목을 추가·수정한 뒤 하단의 수정 버튼을 누르셔야 적용됩니다."],
    ["노출로 설정하고 상품 조건과 금액 조건을 모두 충족한 항목만 주문서에 노출됩니다."],
    ["선택지 추가 금액은 결제 금액에 더해지며 할인·쿠폰은 적용되지 않습니다."],
    ["쇼핑몰에 노출하려면 디자인 스킨의 주문서 작성 페이지에 추가입력폼 가상태그가 있어야 합니다(기본 스킨 포함)."],
    ["주민등록번호는 관세법에 따라 ‘해외 구매 대행’ 사업자만 수집할 수 있습니다(정보통신망법 제23조의2)."],
    ["암호화 항목은 주문 엑셀 다운로드 시 복호화되니 엑셀 관리에 주의해 주세요.", true],
  ];
  const alarmHtml = () => `<dl class="asis-alarm" data-mk="alarm"><dt data-act="alarm"><span class="ic">!</span>알림 <span class="tg">⌃</span></dt>${ALARM.map(([t, red]) => `<dd class="${red ? "fc-red" : ""}">- ${esc(t)}</dd>`).join("")}</dl>`;

  /* ===================== WF-001 목록 ===================== */
  function list(app) {
    const s = Store.s;
    const rows = s.items
      .map((it, i) => {
        const isSelT = ["radio", "select", "checkbox"].includes(it.type);
        // 선택지 조건: 선택지명·추가 금액 목록(왼쪽 정렬) / 입력형은 입력 조건 요약
        const optCell = isSelT
          ? `<ul class="clist">${Store.options(it).map((o) => `<li><span>${esc(o.label)}</span><b>${o.price ? "+" + fmt(o.price) + "원" : "0원"}</b></li>`).join("")}</ul>`
          : `<ul class="clist"><li><span>${it.type === "text" ? `최대 ${esc(it.maxLen || it.fieldLen)}자${it.encrypt ? " · 암호화" : ""}${it.mask ? " · 마스킹" : ""}` : "자유 입력(여러 줄)"}</span></li></ul>`;
        // 노출 조건: 상품 조건 종류와 금액 조건 사용 여부만
        // 상품 조건은 종류만 쓰고, (!) 툴팁으로 대상 분류 경로·상품을 보여 준다
        const M = window.MOCK;
        const targets = it.prod.type === "cat" ? it.prod.cats.filter((c) => M.C(c)).map((c) => esc(M.catPath(c))) : it.prod.type === "prod" ? it.prod.prods.map((id) => M.P(id)).filter(Boolean).map((p) => `${esc(p.name)} (${p.id})`) : [];
        const pText = it.prod.type === "all" ? "전체 상품" : it.prod.type === "cat" ? "상품 분류" : "개별 상품";
        const pTip = targets.length ? `<span class="tip tip--warn" tabindex="0" aria-label="${pText} 대상 보기">!<span class="tip__box tip__box--left" role="tooltip"><b>${pText} 대상 ${targets.length}개</b><ul>${targets.map((x) => `<li>${x}</li>`).join("")}</ul></span></span>` : "";
        const condCell = `<ul class="clist"><li><span class="k">상품</span><span>${pText}</span>${pTip}</li><li><span class="k">금액</span><span>${it.amt.use ? "사용" : "사용 안 함"}</span></li></ul>`;
        return `<tr data-id="${it.id}" data-i="${i}">
          <td class="col-chk"><input type="checkbox" aria-label="${esc(it.name)} 선택" /></td>
          <td class="col-move"><span class="drag-btn" title="드래그하여 순서 이동" aria-label="${esc(it.name)} 순서 이동"><svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><path d="M5 1v12M1.5 4.5 5 1l3.5 3.5M1.5 9.5 5 13l3.5-3.5" fill="none" stroke="#2c6fd8" stroke-width="1.6"/></svg></span></td>
          <td class="col-name">${esc(it.name)}</td>
          <td>${it.required ? '<span class="pill pill--blue">필수</span>' : '<span class="pill pill--gray">선택</span>'}</td>
          <td>${it.view ? '<span class="pill pill--blue">노출</span>' : '<span class="pill pill--gray">노출 안 함</span>'}</td>
          <td>${Store.typeLabel[it.type]}</td>
          <td class="td-left col-opt">${optCell}</td>
          <td class="td-left col-cond">${condCell}</td>
          <td><button type="button" class="btn btn--line btn--sm" data-edit="${it.id}">수정</button></td>
        </tr>`;
      })
      .join("");
    app.innerHTML = `
      ${head("주문/가입창 안내문구", ["설정", "주문 설정", "주문/가입창 안내문구"], window.MOCK.manualUrl)}
      <div class="infobox">${UI.icon.info}<div>주문서 작성 추가입력폼으로 구매자에게 추가 정보를 받습니다. 항목마다 상품 조건과 금액 조건을 정하면 조건에 맞는 주문서에만 항목이 보입니다.<br>선택지에 금액을 입력하면 구매자가 고른 선택지 금액이 결제 금액에 더해지며, 할인·쿠폰은 적용되지 않습니다.</div></div>
      ${section("주문서 작성 추가입력폼", "", `<div class="flex gap-30"><p class="flab">추가입력폼 사용여부<span class="tip" tabindex="0" aria-label="사용 여부 도움말">?<span class="tip__box" role="tooltip"><b>추가입력폼 사용 여부</b>사용: 아래 항목 중 조건에 맞는 항목을 주문서에 보여 줍니다.<br>사용 안 함: 항목 설정과 관계없이 주문서에 추가 정보를 보여 주지 않습니다. 등록한 항목은 지워지지 않습니다.<br>쇼핑몰에 보이려면 디자인 스킨 주문서 작성 페이지에 추가 정보 태그가 있어야 합니다.</span></span></p><div class="fcol"><div class="cmx-radiobox">
          <label><input type="radio" name="use" value="N" ${s.use ? "" : "checked"}/><span>추가입력폼 사용안함</span></label>
          <label><input type="radio" name="use" value="Y" ${s.use ? "checked" : ""}/><span>추가입력폼 사용함</span></label></div></div></div>
         ${s.use ? `<div class="sub-items"><div class="sub-items__head"><h4>추가입력폼 항목 <span class="cnt">${s.items.length} / ${MAX}개</span></h4><div class="sec__actions"><button type="button" class="btn btn--line btn--sm" data-act="del">선택 삭제</button><button type="button" class="btn btn--primary btn--sm" data-act="add" ${s.items.length >= MAX ? "disabled" : ""}>항목 추가</button></div></div><div class="table-wrap"><table class="table table--compact table--items"><thead><tr><th class="col-chk"><input type="checkbox" aria-label="전체 선택" data-all /></th><th class="col-move">순서</th><th class="col-name">항목명</th><th class="col-req">필수여부</th><th class="col-view">노출여부</th><th class="col-type">입력형태</th><th class="th-left col-opt">선택지 조건</th><th class="th-left col-cond">노출 조건</th><th class="col-mng">관리</th></tr></thead>
         <tbody>${rows || `<tr><td colspan="9" class="table__empty">등록된 항목이 없습니다. [항목 추가]로 주문서에 받을 추가 정보를 등록해 주세요.</td></tr>`}</tbody></table></div>
         ${s.items.length >= MAX ? '<p class="note note--warn txt-red">항목은 최대 10개까지 등록할 수 있습니다. 새 항목을 추가하려면 기존 항목을 삭제해 주세요.</p>' : ""}</div>` : ""}`, "sec--use")}
      ${alarmHtml()}
      ${section("배송메시지 길이 제한", "", `<div class="keep-kv"><label><input type="radio" name="ml" checked/> 설정하지 않습니다</label><label><input type="radio" name="ml"/> 한글기준 <input type="text" class="input input--sm" value="50" aria-label="배송메시지 길이"/> 자로 설정합니다.</label></div>`, "sec--keep")}
      ${section("주문시 상단 안내문", "", `<textarea class="input w100" rows="4" aria-label="주문시 상단 안내문"></textarea>`, "sec--keep")}
      <div class="page-foot"><button type="button" class="btn btn--primary btn--lg" data-act="save">수정</button></div>`;

    app.querySelectorAll('input[name="use"]').forEach((r) => r.addEventListener("change", () => { s.use = r.value === "Y"; Store.save(); list(app); })); // POL-035: 사용 안 함이면 목록 숨김(항목 유지)
    app.querySelector("[data-all]") && app.querySelector("[data-all]").addEventListener("change", (e) => app.querySelectorAll("tbody .col-chk input").forEach((c) => (c.checked = e.target.checked)));
    // 드래그앤드롭 순서 이동 (현행 분류 검색 필터 리스트의 '이동' 방식과 같음)
    // 마우스 이벤트 기반 정렬(jQuery UI sortable과 같은 방식): 아이콘을 누른 채 끌어 놓은 행 위치로 이동
    const trs = () => [...app.querySelectorAll(".table--items tbody tr[data-i]")];
    app.querySelectorAll(".drag-btn").forEach((h) => {
      h.addEventListener("mousedown", (e) => {
        e.preventDefault();
        const from = Number(h.closest("tr").dataset.i);
        const src = h.closest("tr");
        src.classList.add("is-dragging");
        document.body.style.cursor = "move";
        let to = from;
        const move = (ev) => {
          trs().forEach((r) => r.classList.remove("is-drop"));
          const hit = trs().find((r) => { const b = r.getBoundingClientRect(); return ev.clientY >= b.top && ev.clientY <= b.bottom; });
          if (hit) { to = Number(hit.dataset.i); if (to !== from) hit.classList.add("is-drop"); }
        };
        const up = () => {
          document.removeEventListener("mousemove", move);
          document.removeEventListener("mouseup", up);
          document.body.style.cursor = "";
          if (to !== from) { const [mv] = s.items.splice(from, 1); s.items.splice(to, 0, mv); Store.save(); }
          list(app);
        };
        document.addEventListener("mousemove", move);
        document.addEventListener("mouseup", up);
      });
    });
    app.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => openItem(app, b.dataset.edit)));
    app.querySelector('[data-act="add"]') && app.querySelector('[data-act="add"]').addEventListener("click", async () => {
      if (s.items.length >= MAX) return UI.alert("항목은 최대 10개까지 등록할 수 있습니다.");
      openItem(app, null);
    });
    app.querySelector('[data-act="del"]') && app.querySelector('[data-act="del"]').addEventListener("click", async () => {
      const ids = [...app.querySelectorAll("tbody tr")].filter((tr) => tr.querySelector(".col-chk input").checked).map((tr) => tr.dataset.id);
      if (!ids.length) return UI.alert("삭제할 항목을 선택해 주세요.");
      if (!(await UI.confirm(`선택한 항목 ${ids.length}개를 삭제하시겠습니까?\n저장하면 주문서에서 더 이상 보이지 않습니다. 이미 접수된 주문의 추가 정보는 그대로 남습니다.`))) return;
      s.items = s.items.filter((it) => !ids.includes(it.id));
      Store.save();
      list(app);
    });
    const al = app.querySelector('[data-act="alarm"]'); if (al) al.addEventListener("click", () => al.parentElement.classList.toggle("is-closed"));
    app.querySelector('[data-act="save"]').addEventListener("click", () => { Store.commit(); UI.toast("저장되었습니다.", "success"); });
  }

  /* ===================== WF-002 항목 등록·수정 ===================== */
  // 쉬운 구성: ① 어떤 정보를 받을까요(형태 카드·이름) → ② 입력 설정(형태별) → ③ 언제 보여 줄까요(조건 + 문장 요약)
  const TYPES = [
    ["text", "한 줄 입력", "짧은 글", "예: 공동현관 비밀번호", "M3 8h18M3 12h10"],
    ["textarea", "여러 줄 입력", "긴 글", "예: 배송 요청사항", "M3 6h18M3 10h18M3 14h18M3 18h10"],
    ["radio", "라디오 버튼", "하나만 선택 · 금액 가능", "예: 포장 방식", "M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"],
    ["checkbox", "체크박스", "여러 개 선택 · 금액 가능", "예: 보냉재 추가", "M5 5h14v14H5zM8 12l3 3 5-6"],
    ["select", "셀렉트 박스", "목록에서 하나 선택 · 금액 가능", "예: 사은품 선택", "M4 7h16v10H4zM14 11l2 2 2-2"],
  ];
  const isSel = (t) => ["radio", "select", "checkbox"].includes(t);
  const OPT_MAX = 10; // POL-007 선택지 최대 개수
  const blank = () => ({ id: "N" + Date.now(), type: "radio", name: "", desc: "", required: false, view: true, perLine: 2, options: [{ label: "", price: "" }, { label: "", price: "" }], fieldLen: 30, maxLen: "", cols: 60, rows: 3, encrypt: false, mask: false, prod: { type: "all", cats: [], prods: [] }, amt: { use: false, base: "product", ship: false, op: "lte", a: "", b: "" } });
  /** 예전 쉼표 형식 항목을 선택지 행으로 바꿔 편집 */
  const toRows = (it) => (Array.isArray(it.options) ? it.options : Store.options(it).map((o) => ({ label: o.label, price: String(o.price) })));

  function summary(d) {
    if (!Store.s) return "";
    const who = d.prod.type === "all" ? "모든 주문서에" : d.prod.type === "cat" ? (d.prod.cats.length ? `주문에 [${d.prod.cats.map((c) => window.MOCK.C(c).name).join(", ")}] 분류 상품이 있으면` : "분류를 고르면") : d.prod.prods.length ? `주문에 선택한 상품 ${d.prod.prods.length}개 중 하나라도 있으면` : "상품을 고르면";
    if (!d.amt.use) return `${who} 이 항목을 보여 줍니다.`;
    const base = d.amt.base === "paid" ? "주문 할인 후 금액" : d.prod.type === "all" ? "주문 상품의 할인 전 금액" : "조건 상품의 할인 전 금액";
    const ship = d.amt.ship ? "(배송비 포함)" : "";
    const a = d.amt.a ? fmt(d.amt.a) + "원" : "○원";
    const b = d.amt.b ? fmt(d.amt.b) + "원" : "○원";
    const op = d.amt.op === "gte" ? `${a} 이상` : d.amt.op === "lte" ? `${a} 이하` : `${a} 이상 ${b} 이하`;
    return `${who}, ${base}${ship}이 ${op}일 때 이 항목을 보여 줍니다.`;
  }

  function openItem(app, id) {
    const s = Store.s;
    const src = id ? s.items.find((x) => x.id === id) : null;
    const base = Store.clone(src || blank()); // POL-036 초기화 기준: 추가 창은 기본값, 수정 창은 창을 연 시점 값
    const d = Store.clone(base);
    if (isSel(d.type)) d.options = toRows(d);
    const m = UI.modal({ title: src ? "추가입력폼 항목 수정" : "추가입력폼 항목 추가", size: "lg", cls: "modal--item", body: '<div id="item-form"></div>', footer: '<button type="button" class="btn btn--line btn--lg" data-act="reset">초기화</button><button type="button" class="btn btn--line btn--lg" data-act="cancel">취소</button><button type="button" class="btn btn--primary btn--lg" data-act="ok">확인</button>' });
    const box = m.el.querySelector("#item-form");
    let errs = {};
    const err = (k) => (errs[k] ? `<p class="ferr">${esc(errs[k])}</p>` : "");

    const phRow = () => frow("안내 문구", `<input class="input w100" data-f="placeholder" value="${esc(d.placeholder || "")}" maxlength="50" placeholder="${d.type === "select" ? "비우면 '선택해 주세요'" : "예: 공동현관 비밀번호를 입력해 주세요"}"/><p class="fhelp">${d.type === "select" ? "목록을 고르기 전 첫 줄에 보이는 문구입니다. 비우면 '선택해 주세요'로 보입니다." : "구매자가 입력하기 전 입력칸 안에 흐리게 보이는 문구입니다(최대 50자)."}</p>`);
    function typeBody() {
      if (d.type === "text")
        return phRow() + frow("입력칸 길이", `<div class="row-inline"><input class="input input--sm num" data-f="fieldLen" value="${esc(d.fieldLen)}" aria-label="입력칸 길이"/><span>자</span></div><p class="fhelp">주문서에 보이는 입력칸의 가로 길이입니다.</p>`) +
          frow("최대 입력 글자", `<div class="row-inline"><input class="input input--sm num" data-f="maxLen" value="${esc(d.maxLen)}" placeholder="${esc(d.fieldLen)}" aria-label="최대 입력 글자"/><span>자</span></div><p class="fhelp">최대 250자입니다. 비우면 입력칸 길이와 같습니다.</p>${err("maxLen")}`) +
          frow("암호화", `${seg("encrypt", [["N", "사용 안 함"], ["Y", "사용"]], d.encrypt ? "Y" : "N")}<p class="fhelp">비밀번호처럼 보안이 필요한 정보에 씁니다. 쇼핑몰·관리자 주문 화면에서 가려져 보이고, 주문 엑셀을 내려받으면 원래 값이 보이니 엑셀 관리에 주의해 주세요.</p>`) +
          frow("마스킹 처리", `${seg("mask", [["N", "사용 안 함"], ["Y", "사용"]], d.mask ? "Y" : "N")}<p class="fhelp">구매자가 입력하는 동안 글자를 별표(*)로 가립니다.</p>`);
      if (d.type === "textarea")
        return phRow() + frow("입력칸 크기", `<div class="row-inline"><span class="muted">가로</span><input class="input input--sm num" data-f="cols" value="${esc(d.cols)}" aria-label="가로(열)"/><span>열</span><span class="muted" style="margin-left:12px">세로</span><input class="input input--sm num" data-f="rows" value="${esc(d.rows)}" aria-label="세로(행)"/><span>줄</span></div><p class="fhelp">주문서에 보이는 입력칸 크기입니다. 입력 글자 수 제한은 없습니다.</p>`);
      const rows = d.options
        .map((o, i) => `<tr data-oi="${i}"><td class="oi">${i + 1}</td><td><input class="input w100" data-o="label" value="${esc(o.label)}" placeholder="예: ${i === 0 ? "아이스박스" : "종이박스"}" aria-label="선택지 ${i + 1} 이름"/></td><td><div class="row-inline"><input class="input num" data-o="price" value="${esc(o.price)}" placeholder="0" aria-label="선택지 ${i + 1} 추가 금액"/><span>원</span></div></td><td><button type="button" class="btn btn--line btn--sm" data-odel="${i}" ${d.options.length <= 1 ? "disabled" : ""}>삭제</button></td></tr>`)
        .join("");
      return frow("선택지 <em class=\"req\">*</em>", `<table class="otable"><thead><tr><th>#</th><th>선택지 이름</th><th>추가 금액</th><th></th></tr></thead><tbody>${rows}</tbody></table>
          <div class="row-inline"><button type="button" class="btn btn--line btn--sm" data-act="oadd" ${d.options.length >= OPT_MAX ? "disabled" : ""}>+ 선택지 추가</button><span class="muted small">${d.options.length} / ${OPT_MAX}개</span></div>
          ${err("values")}${err("prices")}`) +
        (d.type === "select" ? phRow() : "") +
        (d.type !== "select" ? frow("한 줄에 보일 개수", seg("perLine", [["1", "1개"], ["2", "2개"], ["3", "3개"], ["4", "4개"]], d.perLine || 2, true)) : "");
    }
    function preview() {
      const opts = (d.options || []).filter((o) => String(o.label).trim());
      const lab = (o) => `${esc(o.label)}${Number(o.price) ? ` <em>+${fmt(o.price)}원</em>` : ""}`;
      let ctl = "";
      const ph = esc(d.placeholder || "");
      if (d.type === "text") ctl = `<span class="pv-in" style="width:${Math.min(36, Number(d.fieldLen) || 30)}ch">${ph || (d.mask ? "••••" : "")}</span>`;
      else if (d.type === "textarea") ctl = `<span class="pv-in pv-ta">${ph}</span>`;
      else if (d.type === "select") ctl = `<span class="pv-in pv-sel">${ph || "선택해 주세요"} ▾</span>`;
      else ctl = `<span class="pv-opts" style="--per:${d.perLine || 2}">${(opts.length ? opts : [{ label: "선택지", price: 0 }]).map((o) => `<span><i class="${d.type === "radio" ? "r" : "c"}"></i>${lab(o)}</span>`).join("")}</span>`;
      return `<div class="pv"><div class="pv__t">주문서 미리보기</div><div class="pv__row"><b>${esc(d.name || "항목명")}${d.required ? '<em class="req">*</em>' : ""}</b><div>${ctl}${d.desc ? `<p>${esc(d.desc)}</p>` : ""}</div></div></div>`;
    }
    /** 선택 대상 담기 영역 — 상품 조건 아래 별도 영역 */
    function basket() {
      const M = window.MOCK, isCat = d.prod.type === "cat";
      const rows = isCat ? d.prod.cats.filter((c) => M.C(c)).map((c) => ({ k: c, t: M.catPath(c), s: M.C(c).virtual ? "가상 분류" : ["대분류", "중분류", "소분류"][M.chain(c).length - 1] })) : d.prod.prods.map((id) => M.P(id)).filter(Boolean).map((p) => ({ k: p.id, t: `${p.name} (${p.id})`, s: M.catPath(p.cat) }));
      const what = isCat ? "분류" : "상품";
      return `<div class="basket" data-mk="basket"><div class="basket__head"><b>선택한 ${what} <em>${rows.length}</em>개</b><div class="basket__btns">${rows.length ? `<button type="button" class="btn btn--line btn--sm" data-act="bclear">전체 삭제</button>` : ""}<button type="button" class="btn btn--primary btn--sm" data-act="${isCat ? "pick-cat" : "pick-prod"}">${what} 선택</button></div></div>
        ${rows.length ? `<ul class="basket__list">${rows.map((r) => `<li><span class="basket__t">${esc(r.t)}</span><span class="basket__s">${esc(r.s)}</span><button type="button" class="basket__x" data-brm="${r.k}" aria-label="${esc(r.t)} 삭제">×</button></li>`).join("")}</ul>` : `<div class="basket__empty">선택한 ${isCat ? "분류가" : "상품이"} 없습니다. [${what} 선택]으로 추가해 주세요.</div>`}
        ${isCat ? `<p class="basket__note">고른 분류의 하위 분류 상품도 모두 포함됩니다.</p>` : ""}</div>`;
    }
    function paint() {
      const cats = d.prod.cats.filter((c) => window.MOCK.C(c));
      const prods = window.MOCK.prods.filter((p) => d.prod.prods.includes(p.id));
      box.innerHTML = `
        <section class="fstep"><h4><span class="fnum">1</span>기본 정보</h4>
          <div class="tcards">${TYPES.map(([k, l, s1, ex, path]) => `<label class="tcard ${d.type === k ? "is-on" : ""}"><input type="radio" name="itype" value="${k}" ${d.type === k ? "checked" : ""}/><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="${path}"/></svg><b>${l}</b><span>${s1}</span><small>${ex}</small></label>`).join("")}</div>
          ${frow("항목명 <em class=\"req\">*</em>", `<input class="input w100" data-f="name" value="${esc(d.name)}" maxlength="50" placeholder="예: 포장 방식"/>${err("name")}`)}
          ${frow("간략설명", `<input class="input w100" data-f="desc" value="${esc(d.desc)}" maxlength="30" placeholder="항목 아래에 보이는 안내 문구(최대 30자)"/>`)}
          ${frow("필수 여부", `${seg("required", [["Y", "필수"], ["N", "선택"]], d.required ? "Y" : "N")}<p class="fhelp">필수면 주문서에 보일 때 입력·선택해야 결제할 수 있습니다.</p>`)}
          ${frow("노출여부", `${seg("view", [["Y", "노출"], ["N", "노출 안 함"]], d.view ? "Y" : "N")}`)}
          ${err("ban")}
        </section>
        <section class="fstep"><h4><span class="fnum">2</span>${Store.typeLabel[d.type]} 설정</h4>${typeBody()}${preview()}</section>
        <section class="fstep fstep--cond"><h4><span class="fnum">3</span>노출 조건</h4>
          ${frow("상품 조건", `${seg("ptype", [["all", "전체 상품"], ["cat", "상품 분류"], ["prod", "개별 상품"]], d.prod.type)}
            ${d.prod.type !== "all" ? basket() : ""}
            ${err("prod")}`)}
          ${frow("금액 조건", seg("amtuse", [["N", "사용 안 함"], ["Y", "사용"]], d.amt.use ? "Y" : "N"))}
          ${d.amt.use ? `
            ${frow("금액 기준", `${seg("base", [["product", "할인 전 금액"], ["paid", "할인 후 금액"]], d.amt.base)}<p class="fhelp">${d.amt.base === "product" ? (d.prod.type === "all" ? "주문 상품의 (판매가+옵션가)×수량 합계" : "상품 조건에 맞는 상품의 (판매가+옵션가)×수량 합계") : "주문 상품 금액에서 상품 할인·쿠폰 할인·주문 할인을 뺀 금액(적립금·예치금은 빼지 않음, 추가 정보 금액 제외)"}</p>`)}
            ${frow("배송비", seg("ship", [["N", "포함 안 함"], ["Y", "포함"]], d.amt.ship ? "Y" : "N"))}
            ${frow("비교 방식", `${seg("op", [["gte", "이상"], ["lte", "이하"], ["range", "구간"]], d.amt.op, true)}
              <div class="row-inline amt-in"><input class="input num" data-f="amt.a" value="${esc(d.amt.a)}" placeholder="0" aria-label="${d.amt.op === "range" ? "시작 금액" : "기준 금액"}"/><span>원 ${d.amt.op === "lte" ? "이하" : "이상"}</span>${d.amt.op === "range" ? `<span class="muted">~</span><input class="input num" data-f="amt.b" value="${esc(d.amt.b)}" placeholder="0" aria-label="끝 금액"/><span>원 이하</span>` : ""}</div>${err("amt")}`)}` : ""}
          <div class="csum">${UI.icon.info}<span>${esc(summary(d))}</span></div>
        </section>`;
      bind();
    }
    function setPath(path, val) { const [a, b] = path.split("."); if (b) d[a][b] = val; else d[a] = val; }
    function bind() {
      box.querySelectorAll('input[name="itype"]').forEach((r) => r.addEventListener("change", () => { d.type = r.value; if (isSel(d.type) && !Array.isArray(d.options)) d.options = [{ label: "", price: "" }, { label: "", price: "" }]; paint(); }));
      box.querySelectorAll("[data-f]").forEach((el) => el.addEventListener("input", () => { setPath(el.dataset.f, el.value); if (["name", "desc", "placeholder", "fieldLen", "amt.a", "amt.b"].includes(el.dataset.f)) refreshLive(); }));
      box.querySelectorAll("[data-seg]").forEach((g) => g.querySelectorAll("input").forEach((r) => r.addEventListener("change", () => {
        const k = g.dataset.seg, v = r.value;
        if (k === "required") d.required = v === "Y";
        if (k === "view") d.view = v === "Y";
        if (k === "encrypt") d.encrypt = v === "Y";
        if (k === "mask") d.mask = v === "Y";
        if (k === "perLine") d.perLine = Number(v);
        if (k === "ptype") d.prod.type = v;
        if (k === "amtuse") d.amt.use = v === "Y";
        if (k === "base") d.amt.base = v;
        if (k === "ship") d.amt.ship = v === "Y";
        if (k === "op") d.amt.op = v;
        paint();
      })));
      box.querySelectorAll("[data-oi]").forEach((tr) => tr.querySelectorAll("[data-o]").forEach((el) => el.addEventListener("input", () => { d.options[Number(tr.dataset.oi)][el.dataset.o] = el.value; refreshLive(); })));
      box.querySelectorAll("[data-odel]").forEach((b) => b.addEventListener("click", () => { d.options.splice(Number(b.dataset.odel), 1); paint(); }));
      const oa = box.querySelector('[data-act="oadd"]'); if (oa) oa.addEventListener("click", () => { if (d.options.length >= OPT_MAX) return; d.options.push({ label: "", price: "" }); paint(); });
      const pc = box.querySelector('[data-act="pick-cat"]'); if (pc) pc.addEventListener("click", () => pickCats(d, paint));
      const pp = box.querySelector('[data-act="pick-prod"]'); if (pp) pp.addEventListener("click", () => pickProds(d, paint));
      box.querySelectorAll("[data-brm]").forEach((b) => b.addEventListener("click", () => { if (d.prod.type === "cat") d.prod.cats = d.prod.cats.filter((c) => c !== b.dataset.brm); else d.prod.prods = d.prod.prods.filter((c) => c !== Number(b.dataset.brm)); paint(); }));
      const bc = box.querySelector('[data-act="bclear"]'); if (bc) bc.addEventListener("click", async () => { if (!(await UI.confirm("선택한 대상을 모두 삭제하시겠습니까?"))) return; if (d.prod.type === "cat") d.prod.cats = []; else d.prod.prods = []; paint(); });
    }
    function refreshLive() {
      const pv = box.querySelector(".pv"); if (pv) pv.outerHTML = preview();
      const cs = box.querySelector(".csum span"); if (cs) cs.textContent = summary(d);
    }
    m.el.querySelector('[data-act="cancel"]').addEventListener("click", () => m.close(true));
    m.el.querySelector('[data-act="reset"]').addEventListener("click", async () => {
      if (!(await UI.confirm(src ? "입력한 내용을 창을 열었을 때 값으로 되돌리시겠습니까?" : "입력한 내용을 초기화하시겠습니까?"))) return;
      Object.keys(d).forEach((k) => delete d[k]);
      Object.assign(d, Store.clone(base));
      if (isSel(d.type)) d.options = toRows(d);
      errs = {};
      paint();
    });
    m.el.querySelector('[data-act="ok"]').addEventListener("click", () => {
      d.amt.a = String(d.amt.a || "").replace(/,/g, "");
      d.amt.b = String(d.amt.b || "").replace(/,/g, "");
      if (d.type === "text" && !String(d.maxLen || "").trim()) d.maxLen = d.fieldLen; // 현행: 비우면 필드길이
      if (isSel(d.type)) { d.options = d.options.map((o) => ({ label: String(o.label || "").trim(), price: String(o.price || "").replace(/,/g, "").trim() })); delete d.values; delete d.prices; }
      errs = Store.validate(d);
      if (Object.keys(errs).length) { paint(); const e1 = box.querySelector(".ferr"); if (e1) e1.scrollIntoView({ block: "center" }); return; }
      if (src) Object.assign(src, d); else s.items.push(d);
      Store.save();
      m.close(true);
      list(app);
      UI.toast("항목을 반영했습니다. 페이지 하단 [저장]을 눌러야 주문서에 적용됩니다.", "info");
    });
    paint();
    Admin._form = { d, paint, setErrs: (e) => { errs = e; paint(); } }; // 화면정의서용
    return m;
  }

  /* 상품 분류 선택 — 대분류 > 중분류 > 소분류 트리(가상 분류 포함), 스크롤 */
  function pickCats(d, done) {
    const M = window.MOCK;
    const picked = new Set(d.prod.cats);
    const kids = (pid) => M.cats.filter((c) => c.parent === pid);
    const node = (c, depth) => {
      const ch = kids(c.id);
      return `<li class="tnode d${depth}"><div class="trow">${ch.length ? `<button type="button" class="ttog" data-tog="${c.id}" aria-label="펼치기/접기">▾</button>` : '<span class="ttog-sp"></span>'}<label class="chk-inline"><input type="checkbox" value="${c.id}" ${picked.has(c.id) ? "checked" : ""}/> ${esc(c.name)}</label><span class="tdep">${["대분류", "중분류", "소분류"][depth]}</span></div>${ch.length ? `<ul>${ch.map((x) => node(x, depth + 1)).join("")}</ul>` : ""}</li>`;
    };
    const roots = (v) => M.cats.filter((c) => !c.parent && c.virtual === v);
    const body = `<div class="search search--sm cat-search"><input type="text" placeholder="분류명 검색" aria-label="분류명 검색" data-q />${UI.icon.search}</div>
      <div class="ctree"><h5>기본 분류</h5><ul>${roots(false).map((c) => node(c, 0)).join("")}</ul><h5>가상 분류</h5><ul>${roots(true).map((c) => node(c, 0)).join("")}</ul></div>
      <p class="fhelp">상위 분류를 고르면 하위 분류 상품도 모두 포함됩니다. 선택 <b data-cnt>${picked.size}</b>개</p>`;
    const m = UI.modal({ title: "상품 분류 선택", size: "md", cls: "modal--cat", body, footer: '<button type="button" class="btn btn--line btn--lg" data-act="x">취소</button><button type="button" class="btn btn--primary btn--lg" data-act="ok">선택 완료</button>' });
    const cnt = () => (m.el.querySelector("[data-cnt]").textContent = picked.size);
    m.el.querySelectorAll(".ctree input").forEach((i) => i.addEventListener("change", () => { i.checked ? picked.add(i.value) : picked.delete(i.value); cnt(); }));
    m.el.querySelectorAll("[data-tog]").forEach((b) => b.addEventListener("click", () => { const li = b.closest("li"); li.classList.toggle("is-fold"); b.textContent = li.classList.contains("is-fold") ? "▸" : "▾"; }));
    m.el.querySelector("[data-q]").addEventListener("input", (e) => {
      const q = e.target.value.trim();
      m.el.querySelectorAll(".tnode").forEach((li) => { li.classList.toggle("is-hit", !!q && li.querySelector(":scope > .trow label").textContent.includes(q)); });
      if (q) { const hit = m.el.querySelector(".tnode.is-hit"); if (hit) hit.scrollIntoView({ block: "nearest" }); }
    });
    m.el.querySelector('[data-act="x"]').addEventListener("click", () => m.close(true));
    m.el.querySelector('[data-act="ok"]').addEventListener("click", () => { d.prod.cats = [...picked]; m.close(true); done(); });
  }
  /* 개별 상품 선택 — 상품명(상품번호), 분류 경로, 판매가, 판매상태, 진열상태 */
  function pickProds(d, done) {
    const M = window.MOCK;
    const picked = new Set(d.prod.prods);
    const st = (v, ok) => `<span class="pill ${v === ok ? "pill--blue" : "pill--gray"}">${v}</span>`;
    const rows = (q) => M.prods.filter((p) => !q || p.name.includes(q) || String(p.id).includes(q)).map((p) => `<tr><td class="col-chk"><input type="checkbox" value="${p.id}" ${picked.has(p.id) ? "checked" : ""} aria-label="${esc(p.name)}"/></td><td class="td-left">${esc(p.name)} <span class="muted">(${p.id})</span></td><td class="td-left small">${esc(M.catPath(p.cat))}</td><td>${fmt(p.price)}원</td><td>${st(p.sale, "판매중")}</td><td>${st(p.disp, "진열")}</td></tr>`).join("") || '<tr><td colspan="6" class="table__empty">검색 결과가 없습니다.</td></tr>';
    const body = `<div class="psearch"><div class="search search--sm"><input type="text" placeholder="상품명 또는 상품번호 검색" aria-label="상품 검색" data-q />${UI.icon.search}</div><span class="muted small">선택 <b data-cnt>${picked.size}</b>개</span></div>
      <div class="mtable-wrap ptable-wrap"><table class="mtable ptable"><thead><tr><th class="col-chk"></th><th>상품명(상품번호)</th><th>분류</th><th>판매가</th><th>판매상태</th><th>진열상태</th></tr></thead><tbody>${rows("")}</tbody></table></div>`;
    const m = UI.modal({ title: "개별 상품 선택", size: "xl", cls: "modal--prod", body, footer: '<button type="button" class="btn btn--line btn--lg" data-act="x">취소</button><button type="button" class="btn btn--primary btn--lg" data-act="ok">선택 완료</button>' });
    const tb = m.el.querySelector("tbody");
    const sync = () => { tb.querySelectorAll("input").forEach((i) => i.addEventListener("change", () => { i.checked ? picked.add(Number(i.value)) : picked.delete(Number(i.value)); m.el.querySelector("[data-cnt]").textContent = picked.size; })); };
    sync();
    m.el.querySelector("[data-q]").addEventListener("input", (e) => { tb.innerHTML = rows(e.target.value.trim()); sync(); });
    m.el.querySelector('[data-act="x"]').addEventListener("click", () => m.close(true));
    m.el.querySelector('[data-act="ok"]').addEventListener("click", () => { d.prod.prods = [...picked]; m.close(true); done(); });
  }


  /* ===================== WF-005 관리자 주문상세 (현행 주문상세 화면 구성, 2026-11-26 demoshop01 확인) =====================
     - 합계·결제정보의 '추가금액' = 부가세 별도 금액 + 추가 정보 금액(현행 합산 표시)
     - 추가 금액 내역: VAT 별도(부가세 별도 상점만) / 가격 추가(추가 정보 금액) 행 분리
     - 추가 금액 상품(고객 선택 추가 금액): 주문 시점 항목명·입력값(POL-028) */
  let odMore = false; // 합계 [상세보기] 펼침 상태
  function orderDetail(app, expand) {
    if (expand !== undefined) odMore = !!expand;
    const o = Store.s.lastOrder;
    if (!o) {
      app.innerHTML = `${head("주문 상세", ["주문", "주문 조회", "주문 상세"])}<div class="card empty-hero"><h2>주문 내역이 없습니다</h2><p>쇼핑몰 주문서에서 결제를 먼저 진행해 주세요(시나리오 패널 > 화면 이동).</p></div>`;
      return;
    }
    const t = o.t;
    const vat = t.vat || 0;
    const extra = vat + o.add; // 현행 '추가금액' 합산
    const disc = t.coupon + t.point + t.deposit;
    const status = Store.s.orderStatus === "완료" ? "배송완료" : "결제대기";
    // 상품별 할인 배분(목업 단순화: 금액 비례, 마지막 상품이 나머지)
    let left = disc;
    const rows = o.lines.map((l, i) => {
      const d = i === o.lines.length - 1 ? left : Math.round((disc * l.amount) / (t.goods || 1));
      left -= d;
      return `<tr><td>${o.no}_[${i + 1}]</td><td class="od-l">${esc(l.name)}</td><td>${l.qty}</td><td class="od-r">${fmt(l.amount)}</td><td class="od-r">${fmt(d)}</td><td class="od-r"><b>${fmt(l.amount - d)}</b></td><td>${status}</td></tr>`;
    }).join("");
    const discSub = [["쿠폰할인", t.coupon], ["적립금 사용", t.point], ["예치금 사용", t.deposit]].filter((x) => x[1]).map((x) => `<div class="od-subtxt">${x[0]} : ${fmt(x[1])}</div>`).join("");
    // 합계: 기본은 계산식 한 줄, [상세보기]를 누르면 배송비·추가금액·할인금액 줄이 계산식 위에 펼쳐짐(현행)
    const formula = `${fmt(t.goods)} (상품 총 금액) + ${fmt(t.ship)} (배송비)${extra ? ` + ${fmt(extra)} (추가금액)` : ""}${disc ? ` - ${fmt(disc)} (할인금액)` : ""} = <b>${fmt(o.pay)}</b> <a href="#none" class="od-link" data-act="od-more">[${odMore ? "닫기" : "상세보기"}]</a>`;
    const more = odMore ? [
      `<td class="od-l">배송비</td><td class="od-l" colspan="5">+ ${fmt(t.ship)} (배송비)</td>`,
      extra ? `<td class="od-l">추가금액</td><td class="od-l" colspan="5" data-mk="od-sum-extra">+ ${fmt(extra)}</td>` : "",
      disc ? `<td class="od-l">할인금액</td><td class="od-l" colspan="5">- ${fmt(disc)}${discSub}</td>` : "",
    ].filter(Boolean) : [];
    const sumRows = more.map((r, i) => `<tr class="od-sum">${i === 0 ? `<th rowspan="${more.length + 1}">합계</th>` : ""}${r}</tr>`).join("")
      + `<tr class="od-sum">${more.length ? "" : "<th>합계</th>"}<td class="od-l" colspan="6" data-mk="od-formula">${formula}</td></tr>`;
    const addHist = [
      vat ? `<tr><th>VAT 별도</th><td class="od-l">총 추가금액 <b class="od-blue">${fmt(vat)}</b>원<div class="od-subtxt">VAT 별도 (${fmt(vat)}원 추가)</div></td></tr>` : "",
      o.add ? `<tr><th>가격 추가</th><td class="od-l">총 추가금액 <b class="od-blue">${fmt(o.add)}</b>원</td></tr>` : "",
    ].join("");
    const addProd = o.addinfo.length
      ? `<table class="od-tbl"><colgroup><col style="width:110px"/><col/></colgroup><tbody>${o.addinfo.map((a) => `<tr><th>${esc(a.name)}</th><td class="od-l">${a.encrypt ? '<span class="muted">●●●●●● (암호화)</span>' : esc(a.value || "")}${a.price ? ` (<span class="od-blue">+${a.price}</span>원 추가)` : ""}</td></tr>`).join("")}</tbody></table><p class="od-note">* 실제 추가액은 추가 금액 내역에 별도로 표기</p>`
      : '<p class="od-note">주문서에 보인 추가 정보 항목이 없습니다.</p>';
    app.innerHTML = `
      <div class="od">
        <h2 class="od-title">주문상세</h2>
        <div class="od-no">· 주문번호 : ${o.no} &nbsp;|&nbsp; 주문일자 : ${o.date}</div>
        <div class="od-tabs"><span class="on">주문내역(${o.lines.length}건)</span><span>주문취소(0건)</span><span>상품교환(0건)</span><span>상품반품(0건)</span><span>환불관련(0건)</span></div>
        <table class="od-tbl od-list"><thead><tr><th>품목별 주문번호</th><th>주문상품명/옵션</th><th>수량</th><th>판매가</th><th>할인금액</th><th>실결제금액</th><th>처리상태</th></tr></thead><tbody>${rows}${sumRows}</tbody></table>
        <h3 class="od-h">결제정보(최초정보)</h3>
        <table class="od-tbl" data-mk="od-pay"><colgroup><col style="width:110px"/><col style="width:260px"/><col style="width:110px"/><col/></colgroup><tbody>
          <tr><th>주문금액</th><td class="od-r">${fmt(t.goods)}</td><th>결제자</th><td class="od-l">홍길동 (예시)</td></tr>
          <tr><th>실제판매액</th><td><div class="od-kv"><span>배송비:</span><span class="od-blue">${fmt(t.ship)}</span></div><div class="od-kv"><span>실제 판매액:</span><span>${fmt(t.goods + t.ship)}</span></div></td><th>입금확인일</th><td class="od-l"><button type="button" class="od-btn">입금확인</button></td></tr>
          <tr><th>실제 결제 총액</th><td><div class="od-kv"><span>할인 혜택금액:</span><span class="od-red">${disc ? "-" + fmt(disc) : "0"}</span></div>${extra ? `<div class="od-kv" data-mk="od-pay-extra"><span>추가 금액:</span><span class="od-blue">${fmt(extra)}</span></div>` : ""}<div class="od-kv"><b>실제 결제총액:</b><b>${fmt(o.pay)}</b></div></td><th>결제수단</th><td class="od-l">무통장 (예시)</td></tr>
        </tbody></table>
        ${addHist ? `<h3 class="od-h">추가 금액 내역 ▲</h3><table class="od-tbl" data-mk="od-addhist"><colgroup><col style="width:110px"/><col/></colgroup><tbody>${addHist}</tbody></table>` : ""}
        <h3 class="od-h">추가 금액 상품 (고객 선택 추가 금액)</h3>
        <div class="sec--addinfo-admin">${addProd}</div>
      </div>`;
    app.querySelector('[data-act="od-more"]').addEventListener("click", (e) => { e.preventDefault(); odMore = !odMore; orderDetail(app); });
  }
  function payTable(o) {
    const r = (k, v, cls) => `<div class="kv__row ${cls || ""}"><dt>${k}</dt><dd>${v}</dd></div>`;
    return `<dl class="kv paykv">${r("상품 금액", fmt(o.t.goods) + "원")}${r("배송비", fmt(o.t.ship) + "원")}${r("할인(쿠폰)", "-" + fmt(o.t.coupon) + "원")}${r("적립금·예치금", "-" + fmt(o.t.point + o.t.deposit) + "원")}${r("추가 정보 금액", "+" + fmt(o.add) + "원", "is-add")}${r("결제 금액", "<b>" + fmt(o.pay) + "원</b>")}</dl>`;
  }

  return { list, openItem, orderDetail, payTable, pickCats, pickProds, head, section };
})();
