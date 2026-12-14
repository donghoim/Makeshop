# Makeshop

메이크샵 서비스 기획/프로토타입 모음 저장소입니다. 프로젝트별로 하위 폴더에 독립된 정적 프로토타입 또는 기획 문서 세트를 둡니다.

## 프로젝트 목록

| 폴더 | 설명 | GitHub Pages |
|---|---|---|
| [`web-ide/`](./web-ide) | 메이크샵 개별디자인 편집 화면을 VS Code 스타일 Web IDE로 개편한 프로토타입 | [바로가기](https://donghoim.github.io/Makeshop/web-ide/) |
| [`google-channel/`](./google-channel) | Google 채널 연동(연결관리·상품피드·구글애즈) 프로토타입 v0.1 + [`v0.2/`](./google-channel/v0.2) 마케팅 채널 관리 통합 기획(사양·요구사항·정책서·와이어프레임·CS 가이드, HTML 화면정의서 51개 화면, 목업, TC 168건) | [v0.1](https://donghoim.github.io/Makeshop/google-channel/) · [v0.2](https://donghoim.github.io/Makeshop/google-channel/v0.2/) · [화면정의서](https://donghoim.github.io/Makeshop/google-channel/v0.2/screen-spec.html) |
| [`meta-channel/`](./meta-channel) | Meta 비즈니스 연동(홈·연결관리·상품피드·광고관리·Shops 관리) — 목업, HTML 화면정의서 22개 화면, 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, TC 140건(기존 FBE 연동 상점 전환·MBE 권한 없는 연동 포함) | [목업](https://donghoim.github.io/Makeshop/meta-channel/) · [화면정의서](https://donghoim.github.io/Makeshop/meta-channel/screen-spec.html) |
| [`makeshop-mcp/`](./makeshop-mcp) | MakeShop MCP 연동 서비스 기획 — 요구사항/정책/Data-API/QA/개발 킥오프 문서 세트(조회형 MCP 1차 MVP, UI 프로토타입 없음) | — |
| [`category-filter-improvement/`](./category-filter-improvement) | 분류 검색 필터 관리 개선(필터 설정·일괄 관리) 프로토타입 | [바로가기](https://donghoim.github.io/Makeshop/category-filter-improvement/) |
| [`bundle-product-excel-upload/`](./bundle-product-excel-upload) | 묶음상품 엑셀 업로드 등록/수정 개선 기획 — PRD 분석, 사양 정의서·요구사항 정의서·정책서·CS 가이드, TC 39건, 신규 엑셀 양식(UI 프로토타입 없음) | — |
| [`product-option-identification/`](./product-option-identification) | 상품 옵션 식별 체계 개선 기획 — v0.1 품목코드 정책서·와이어프레임 SVG 3장, [`v0.2/`](./product-option-identification/v0.2) 옵션코드(`{상품번호}-{순번}`) 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, HTML 화면정의서 27개 화면(공급자 시스템 포함), 목업, TC 94건 | [v0.2 목업](https://donghoim.github.io/Makeshop/product-option-identification/v0.2/) · [화면정의서](https://donghoim.github.io/Makeshop/product-option-identification/v0.2/screen-spec.html) |
| [`security-compliance/`](./security-compliance) | 보안·컴플라이언스 기능 기획 3건(로그인 보안 강화·휴면회원 정책 전환·사업자 인증 개선) — 설계 원칙·주요 결정·결과, 관리자 화면 3종 정적 재현 | [바로가기](https://donghoim.github.io/Makeshop/security-compliance/) |
| [`cart-discount-area/`](./cart-discount-area) | 장바구니 결제 정보 할인 영역 추가 기획 — 할인 상세·최대 할인 기준 결제 금액 노출, 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, 와이어프레임 SVG 5장, HTML 화면정의서 30개 화면, 목업, TC 127건 | [목업](https://donghoim.github.io/Makeshop/cart-discount-area/) · [화면정의서](https://donghoim.github.io/Makeshop/cart-discount-area/screen-spec.html) |
| [`stock-bulk-multi-search/`](./stock-bulk-multi-search) | 재고 일괄 관리 상품번호 복수(쉼표) 검색 — 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, HTML 화면정의서 8개 화면, 목업, TC 28건 | [목업](https://donghoim.github.io/Makeshop/stock-bulk-multi-search/) · [화면정의서](https://donghoim.github.io/Makeshop/stock-bulk-multi-search/screen-spec.html) |
| [`category-filter-value-edit/`](./category-filter-value-edit) | 분류 검색 필터 상세값 수정 — 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, HTML 화면정의서 18개 화면, 목업, TC 45건 | [목업](https://donghoim.github.io/Makeshop/category-filter-value-edit/) · [화면정의서](https://donghoim.github.io/Makeshop/category-filter-value-edit/screen-spec.html) |
| [`product-detail-max-discount-price/`](./product-detail-max-discount-price) | 상품 상세페이지 최대할인가(적용 가능 할인 목록·예상 최저가) 전체 배포 — 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, HTML 화면정의서 28개 화면, 목업, TC 67건 | [목업](https://donghoim.github.io/Makeshop/product-detail-max-discount-price/) · [화면정의서](https://donghoim.github.io/Makeshop/product-detail-max-discount-price/screen-spec.html) |
| [`bundle-cost-auto-sum/`](./bundle-cost-auto-sum) | 묶음상품 구입원가·구성 상품 금액 합계 자동합계 기본 입력 — 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, HTML 화면정의서 15개 화면, 목업, TC 5건 | [목업](https://donghoim.github.io/Makeshop/bundle-cost-auto-sum/) · [화면정의서](https://donghoim.github.io/Makeshop/bundle-cost-auto-sum/screen-spec.html) |
| [`order-addinfo-condition/`](./order-addinfo-condition) | 주문서 추가입력폼 노출 조건 설정(상점 전용 요청을 기존 추가입력폼의 상품·금액 조건 공통 기능으로 전환) — 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, 와이어프레임 SVG 4장, HTML 화면정의서 30개 화면, 목업, TC 57건 | [목업](https://donghoim.github.io/Makeshop/order-addinfo-condition/) · [화면정의서](https://donghoim.github.io/Makeshop/order-addinfo-condition/screen-spec.html) |
| [`naver-ep-customs-columns/`](./naver-ep-customs-columns) | 네이버쇼핑 EP 해외구매대행 컬럼(관부가세·통관대행료 별도 여부) 추가 — 사양·요구사항·정책서·와이어프레임 초안·CS 가이드, 와이어프레임 SVG 1장(UI 프로토타입 없음) | — |

각 프로젝트 폴더의 README에 상세 실행 방법이 있습니다.
