/* ==========================================================================
   Store — 설정·주문서 상태와 노출 판정 엔진
   - 노출 판정: POL-002, POL-010, POL-012부터 POL-015, POL-029
   - 금액 반영: POL-019, POL-020
   ========================================================================== */
const Store = (function () {
  const KEY = "addinfoProto.v1";
  const M = () => window.MOCK;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let s = null;

  function fresh(presetKey) {
    const p = M().presets[presetKey || "demo"];
    return {
      preset: presetKey || "demo",
      use: p.use,
      items: clone(p.items()),
      saved: null, // 마지막 저장본(변경 확인용)
      cart: "A",
      skin: "resp", // 쇼핑몰 스킨 예시: resp(반응형) | basic(베이직심플) | mobile(모바일 4.0)
      coupon: "",
      point: 0,
      deposit: 0,
      region: "seoul",
      inputs: {}, // 주문서 입력값 {itemId: value | [values]}
      changeBeforePay: false,
      vat: "incl", // 상점 부가세 설정: incl(판매가에 포함, 별도 표시 없음) | excl(부가세 별도 추가)
      mypageScope: "prep", // 스마트 마이페이지 구매자 사용범위: off | prep
      orderStatus: "준비", // 준비(상품 준비) | 완료(배송완료)
      lastOrder: null,
    };
  }
  function load() {
    try { s = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { s = null; }
    if (!s) { s = fresh("demo"); s.saved = clone({ use: s.use, items: s.items }); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 무시 */ } }
  function reset(presetKey) { s = fresh(presetKey); s.saved = clone({ use: s.use, items: s.items }); save(); }

  /* ---------- 장바구니·금액 ---------- */
  function cartLines(key) {
    const c = M().carts[key || s.cart];
    return c.lines.map(([id, qty, opt]) => {
      const p = M().P(id);
      const optPrice = opt && p.opt ? p.opt.price : 0;
      return { id, name: p.name, cat: p.cat, price: p.price, optName: opt && p.opt ? p.opt.name : "", optPrice, qty, amount: (p.price + optPrice) * qty };
    });
  }
  function totals(key) {
    const lines = cartLines(key);
    const goods = lines.reduce((a, l) => a + l.amount, 0);
    const cp = M().coupons.find((c) => c.id === s.coupon) || M().coupons[0];
    const coupon = Math.min(goods, cp.amt(goods));
    // R07: 사용액은 0 이상 보유액·사용 가능액 이내
    const point = Math.max(0, Math.min(Number(s.point) || 0, M().buyer.point, Math.max(0, goods - coupon)));
    const deposit = Math.max(0, Math.min(Number(s.deposit) || 0, M().buyer.deposit, Math.max(0, goods - coupon - point)));
    const ship = (M().regions.find((r) => r.id === s.region) || M().regions[0]).ship;
    const paidGoods = goods - coupon; // POL-013: 할인 후 금액 = 상품 금액 - 상품·쿠폰·주문 할인(목업은 쿠폰만). 적립금·예치금·추가 정보 금액·배송비 제외
    // 부가세 별도 상점만 부가세를 더함(현행). 목업 단순화: 쿠폰 할인 후 상품 금액의 10%
    const vat = s.vat === "excl" ? Math.round((goods - coupon) * 0.1) : 0;
    return { lines, goods, coupon, point, deposit, ship, paidGoods, vat };
  }

  /* ---------- 노출 판정 ---------- */
  // POL-010: 선택한 분류의 하위 분류 상품과 가상 분류 상품 포함 / POL-032: 삭제된 대상은 제외
  const prodCats = (l) => { const p = M().P(l.id); return [p.cat, ...(p.vcats || [])].flatMap((c) => M().chain(c).map((x) => x.id)); };
  const liveCats = (it) => it.prod.cats.filter((c) => M().C(c));
  const inProd = (it, l) => it.prod.type === "all" || (it.prod.type === "cat" && liveCats(it).some((c) => prodCats(l).includes(c))) || (it.prod.type === "prod" && it.prod.prods.includes(l.id));
  function judge(it, key) {
    const t = totals(key);
    const hit = t.lines.filter((l) => inProd(it, l));
    const prodOk = hit.length > 0; // POL-010
    let base = null;
    let amtOk = true;
    if (it.amt && it.amt.use) {
      base = it.amt.base === "paid" ? t.paidGoods : hit.reduce((a, l) => a + l.amount, 0); // POL-012, POL-013
      if (it.amt.ship) base += t.ship; // POL-029
      const a = Number(it.amt.a);
      const b = Number(it.amt.b);
      amtOk = it.amt.op === "gte" ? base >= a : it.amt.op === "lte" ? base <= a : base >= a && base <= b; // POL-014
    }
    return { show: applied().use && prodOk && amtOk, prodOk, amtOk, base }; // POL-002, POL-015
  }
  /** R04: 쇼핑몰은 마지막 [저장] 적용본만 읽는다(관리자 편집 초안과 분리) */
  const applied = () => s.saved || { use: s.use, items: s.items };
  const visible = (key) => applied().items.filter((it) => it.view !== false && judge(it, key).show); // POL-037: 노출 안 함 항목 제외

  /* ---------- 선택지·금액 ---------- */
  const split = (v) => (String(v || "").trim() ? String(v).split(",").map((x) => x.trim()) : []);
  /** POL-007: 선택지마다 이름과 금액(비우면 0원). 예전 쉼표 형식(values·prices)도 읽는다(기존 항목) */
  function options(it) {
    if (Array.isArray(it.options)) return it.options.filter((o) => String(o.label || "").trim()).map((o) => ({ label: String(o.label).trim(), price: Number(o.price) || 0 }));
    const vals = split(it.values).filter(Boolean);
    const prices = split(it.prices);
    return vals.map((v, i) => ({ label: v, price: Number(prices[i]) || 0 }));
  }
  function itemPrice(it) {
    if (!["radio", "select", "checkbox"].includes(it.type)) return 0;
    const v = s.inputs[it.id];
    const opts = options(it);
    if (it.type === "checkbox") return (v || []).reduce((a, x) => a + ((opts.find((o) => o.label === x) || {}).price || 0), 0); // POL-020
    return (opts.find((o) => o.label === v) || {}).price || 0;
  }
  const addinfoTotal = (key) => visible(key).reduce((a, it) => a + itemPrice(it), 0); // POL-016: 미노출 항목 제외
  function missingRequired(key) {
    return visible(key).filter((it) => {
      if (!it.required) return false;
      const v = s.inputs[it.id];
      return it.type === "checkbox" ? !(v && v.length) : !(v && String(v).trim());
    });
  }
  /** POL-016: 미노출 항목 입력값 제거 */
  function dropHidden(key) {
    const vis = visible(key).map((i) => i.id);
    Object.keys(s.inputs).forEach((k) => { if (!vis.includes(k)) delete s.inputs[k]; });
  }

  /* ---------- 설정 검증 (FR-002·003·004) ---------- */
  const BAN = /['"\\|=]/;
  function validate(it) {
    const e = {};
    if (!String(it.name || "").trim()) e.name = "항목명을 입력해 주세요.";
    else if (s && s.items.some((x) => x.id !== it.id && String(x.name).trim() === String(it.name).trim())) e.name = "중복되는 항목이 있습니다."; // POL-038 현행 규칙
    const opts = it.options || [];
    if (BAN.test(it.name || "") || BAN.test(it.desc || "") || opts.some((o) => BAN.test(o.label || ""))) e.ban = "따옴표('), 쌍따옴표(\"), 원 기호(\\), 세로줄(|), 등호(=)는 사용할 수 없습니다.";
    if (["radio", "select", "checkbox"].includes(it.type)) {
      if (!opts.length) e.values = "선택지를 1개 이상 추가해 주세요.";
      else if (opts.length > 10) e.values = "선택지는 최대 10개까지 만들 수 있습니다.";
      else if (opts.some((o) => !String(o.label || "").trim())) e.values = "선택지 이름을 입력해 주세요.";
      else if (opts.some((o) => String(o.price || "").trim() !== "" && !/^\d+$/.test(String(o.price).replace(/,/g, "")))) e.prices = "추가 금액은 0 이상의 정수로 입력해 주세요. 비우면 0원입니다.";
    }
    if (it.type === "text") {
      if (Number(it.maxLen || it.fieldLen || 0) > 250) e.maxLen = "최대길이는 250을 넘을 수 없습니다.";
    }
    if (it.prod.type === "cat" && !it.prod.cats.length) e.prod = "노출할 상품 분류를 선택해 주세요.";
    if (it.prod.type === "prod" && !it.prod.prods.length) e.prod = "노출할 상품을 선택해 주세요.";
    if (it.amt.use) {
      const num = (x) => /^\d+$/.test(String(x || "").replace(/,/g, ""));
      if (!num(it.amt.a) || (it.amt.op === "range" && !num(it.amt.b))) e.amt = "기준 금액을 0 이상의 정수로 입력해 주세요.";
      else if (it.amt.op === "range" && Number(it.amt.a) > Number(it.amt.b)) e.amt = "구간의 시작 금액이 끝 금액보다 클 수 없습니다.";
    }
    return e;
  }

  /* ---------- 조건 요약 문구 ---------- */
  const fmt = (n) => Number(n || 0).toLocaleString("ko-KR");
  function prodText(it) {
    if (it.prod.type === "all") return "전체 상품";
    if (it.prod.type === "cat") return "상품 분류: " + it.prod.cats.filter((c) => M().C(c)).map((c) => M().catPath(c)).join(", ");
    return "개별 상품 " + it.prod.prods.length + "개";
  }
  function amtText(it) {
    if (!it.amt.use) return "금액 조건 없음";
    const base = (it.amt.base === "paid" ? "할인 후 금액" : "할인 전 금액") + (it.amt.ship ? "+배송비" : "");
    const op = it.amt.op === "gte" ? `${fmt(it.amt.a)}원 이상` : it.amt.op === "lte" ? `${fmt(it.amt.a)}원 이하` : `${fmt(it.amt.a)}원 이상 ${fmt(it.amt.b)}원 이하`;
    return base + " " + op;
  }

  load();
  return {
    get s() { return s; }, applied, save, reset, clone, cartLines, totals, judge, visible, options, itemPrice, addinfoTotal, missingRequired, dropHidden, validate, prodText, amtText, fmt,
    typeLabel: { text: "한 줄 입력", textarea: "여러 줄 입력", radio: "라디오 버튼", checkbox: "체크박스", select: "셀렉트 박스" },
    dirty: () => JSON.stringify({ use: s.use, items: s.items }) !== JSON.stringify(s.saved),
    commit() { s.saved = clone({ use: s.use, items: s.items }); save(); },
  };
})();
