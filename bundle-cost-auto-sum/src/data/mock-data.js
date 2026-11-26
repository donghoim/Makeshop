/* 예시 데이터 — 사양 정의서 10장 수용 조건 예시와 같은 금액
   A: 판매가 10,000원·구입원가 1,000원 / B: 판매가 20,000원·구입원가 2,000원 / C: 구입원가 미입력(0으로 합산) */
window.MOCK = {
  products: [
    { uid: 10290101, name: "오버핏 코튼 반팔 티셔츠", key: "A", price: 10000, cost: 1000, display: "진열함", sale: "판매함", opts: ["색상: 블랙,화이트,그레이", "사이즈: FREE"] },
    { uid: 10290102, name: "와이드 데님 팬츠", key: "B", price: 20000, cost: 2000, display: "진열함", sale: "판매함", opts: ["사이즈: S,M,L"] },
    { uid: 10290103, name: "베이직 볼캡", key: "C", price: 15000, cost: null, display: "진열함", sale: "판매함", opts: [] },
    { uid: 10290104, name: "스트라이프 양말 3족", key: "D", price: 6000, cost: 2500, display: "진열안함", sale: "판매함", opts: [] },
  ],
  bundle: { uid: 10290201, name: "여름 데일리 세트(티셔츠+팬츠)" },
};
