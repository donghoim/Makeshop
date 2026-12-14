/* ==========================================================================
   Mock 데이터 — 상품 분류·상품, 장바구니 예시, 설정 예시(프리셋)
   - 금액·상품명은 예시값입니다. 정책 번호는 사양 정의서 14장 POL 원장 기준.
   ========================================================================== */
window.MOCK = (function () {
  /* 상품 분류 — 대분류 > 중분류 > 소분류, 가상 분류(테마몰) 포함. [id, 이름, 상위 id] */
  const catRows = [
    ["c1", "냉장·냉동", null], ["c11", "냉장", "c1"], ["c111", "버터·치즈", "c11"], ["c112", "생크림·우유", "c11"], ["c113", "요거트·발효", "c11"], ["c12", "냉동", "c1"], ["c121", "냉동 생지", "c12"], ["c122", "냉동 과일", "c12"], ["c123", "냉동 디저트", "c12"],
    ["c2", "베이킹 재료", null], ["c21", "가루류", "c2"], ["c211", "밀가루", "c21"], ["c212", "견과 가루", "c21"], ["c213", "프리믹스", "c21"], ["c22", "설탕·감미료", "c2"], ["c221", "설탕", "c22"], ["c222", "시럽", "c22"], ["c23", "초콜릿", "c2"], ["c231", "커버춰", "c23"], ["c232", "코팅용", "c23"],
    ["c3", "베이킹 도구", null], ["c31", "틀·팬", "c3"], ["c311", "케이크 틀", "c31"], ["c312", "머핀·타르트 틀", "c31"], ["c32", "주걱·도구", "c3"], ["c321", "주걱", "c32"], ["c322", "계량 도구", "c32"],
    ["c4", "포장 용품", null], ["c41", "상자", "c4"], ["c411", "케이크 상자", "c41"], ["c412", "쿠키 상자", "c41"], ["c42", "보냉재", "c4"], ["c421", "아이스팩", "c42"],
    ["c5", "데코레이션", null], ["c51", "스프링클", "c5"], ["c52", "토퍼", "c5"],
    ["v1", "테마몰", null, true], ["v11", "크리스마스 베이킹", "v1", true], ["v111", "케이크 재료", "v11", true], ["v112", "쿠키 재료", "v11", true], ["v12", "신상품 모음", "v1", true],
  ];
  const cats = catRows.map(([id, name, parent, virtual]) => ({ id, name, parent, virtual: !!virtual }));
  const C = (id) => cats.find((c) => c.id === id);
  const chain = (id) => { const out = []; let c = C(id); while (c) { out.unshift(c); c = c.parent ? C(c.parent) : null; } return out; };
  const catPath = (id) => chain(id).map((c) => c.name).join(" > ");
  // 상품 — cat: 기본 분류(소분류), vcats: 가상 분류, sale: 판매상태, disp: 진열상태
  const prods = [
    { id: 1101, name: "무염버터 1kg", cat: "c111", vcats: ["v111"], price: 18500, sale: "판매중", disp: "진열" },
    { id: 1102, name: "동물성 생크림 1L", cat: "c112", vcats: ["v111"], price: 9800, sale: "판매중", disp: "진열" },
    { id: 1103, name: "휘핑크림 대용량 세트", cat: "c112", vcats: [], price: 63000, sale: "판매중", disp: "진열" },
    { id: 1104, name: "그릭요거트 1kg", cat: "c113", vcats: ["v12"], price: 12000, sale: "품절", disp: "진열" },
    { id: 1201, name: "냉동 크루아상 생지 30개입", cat: "c121", vcats: [], price: 50000, sale: "판매중", disp: "진열" },
    { id: 1202, name: "냉동 블루베리 1kg", cat: "c122", vcats: ["v111"], price: 45000, opt: { name: "대용량 추가", price: 4999 }, sale: "판매중", disp: "진열" },
    { id: 1203, name: "냉동 마카롱 꼬끄 50개", cat: "c123", vcats: ["v12"], price: 32000, sale: "판매중지", disp: "미진열" },
    { id: 1301, name: "박력분 2.5kg", cat: "c211", vcats: ["v112"], price: 6900, sale: "판매중", disp: "진열" },
    { id: 1302, name: "아몬드 파우더 1kg", cat: "c212", vcats: ["v112"], price: 21000, sale: "판매중", disp: "진열" },
    { id: 1303, name: "다크 커버춰 초콜릿 1kg", cat: "c231", vcats: [], price: 28000, sale: "판매중", disp: "진열" },
    { id: 1401, name: "베이킹 틀 세트", cat: "c311", vcats: [], price: 25000, sale: "판매중", disp: "진열" },
    { id: 1402, name: "실리콘 주걱 3종", cat: "c321", vcats: [], price: 30000, sale: "판매중", disp: "진열" },
    { id: 1501, name: "케이크 상자 10매", cat: "c411", vcats: [], price: 8000, sale: "판매중", disp: "미진열" },
  ];
  const P = (id) => prods.find((p) => p.id === id);
  // 장바구니 예시 — [상품번호, 수량, 옵션 선택 여부]
  const carts = {
    A: { label: "냉장 100,000원", lines: [[1101, 2], [1103, 1]] },
    B: { label: "냉동 150,000원 + 일반 30,000원", lines: [[1201, 3], [1402, 1]] },
    C: { label: "냉동 149,999원(옵션가 포함)", lines: [[1201, 2], [1202, 1, true]] },
    D: { label: "일반 상품만 43,800원", lines: [[1301, 2], [1402, 1]] },
    E: { label: "일반 50,000원(할인 후 금액 예시)", lines: [[1401, 2]] },
  };

  /* ---------- 설정 예시 ---------- */
  const ALL = () => ({ type: "all", cats: [], prods: [] });
  const NOAMT = () => ({ use: false, base: "product", ship: false, op: "lte", a: "", b: "" });
  const legacyItems = () => [
    { id: "L1", type: "textarea", name: "배송 요청 메모", desc: "부재 시 요청사항을 적어 주세요.", placeholder: "예: 부재 시 경비실에 맡겨 주세요", required: false, view: true, cols: 60, rows: 3, prod: ALL(), amt: NOAMT(), migrated: true },
    { id: "L2", type: "text", name: "공동현관 비밀번호", desc: "", placeholder: "공동현관 비밀번호를 입력해 주세요", required: false, view: true, fieldLen: 20, maxLen: 20, encrypt: true, mask: true, prod: ALL(), amt: NOAMT(), migrated: true },
  ];
  const demoItems = () => [
    { id: "B1", type: "radio", name: "포장 방식", desc: "냉장·냉동 상품 포장 방식을 골라 주세요.", required: true, view: true, perLine: 2, options: [{ label: "아이스박스", price: "3000" }, { label: "종이박스", price: "0" }], prod: { type: "cat", cats: ["c1"], prods: [] }, amt: { use: true, base: "product", ship: false, op: "lte", a: "149999", b: "" } },
    { id: "B2", type: "checkbox", name: "보냉재 추가", desc: "필요한 보냉재를 모두 골라 주세요.", required: false, view: true, perLine: 2, options: [{ label: "아이스팩", price: "1000" }, { label: "드라이아이스", price: "2000" }], prod: ALL(), amt: { use: true, base: "paid", ship: true, op: "range", a: "30000", b: "50000" } },
    ...legacyItems(),
  ];
  const fullItems = () => {
    const out = demoItems();
    let i = 0;
    while (out.length < 10) { i++; out.push({ id: "F" + i, type: "text", name: "추가 요청 " + i, desc: "", required: false, view: true, fieldLen: 30, maxLen: 30, encrypt: false, mask: false, prod: ALL(), amt: NOAMT() }); }
    return out;
  };
  const presets = {
    migrated: { label: "배포 직후(기존 추가입력폼 항목)", use: true, items: legacyItems },
    demo: { label: "운영 상점 예시(조건 항목 포함)", use: true, items: demoItems },
    empty: { label: "항목 없음", use: true, items: () => [] },
    full: { label: "항목 10개", use: true, items: fullItems },
    off: { label: "사용 안 함", use: false, items: demoItems },
  };

  return {
    cats, C, chain, catPath, prods, P, carts, presets,
    manualUrl: "https://help.makeshop.co.kr/undefined/order/undefined/undefined-1", // 신규 매뉴얼 작성 전 현행 추가입력폼 도움말
    coupons: [
      { id: "", label: "쿠폰 선택 안 함", amt: () => 0 },
      { id: "c10k", label: "10,000원 할인 쿠폰", amt: () => 10000 },
      { id: "p5", label: "5% 할인 쿠폰", amt: (g) => Math.floor(g * 0.05) },
    ],
    regions: [
      { id: "seoul", label: "서울특별시 강남구 (예시)", ship: 3000 },
      { id: "jeju", label: "제주특별자치도 제주시 (예시)", ship: 6000 },
    ],
    buyer: { point: 5000, deposit: 2000 },
  };
})();
