# artifacts

정적 웹 앱 모음. GitHub Pages로 서빙합니다.

- 사이트 루트: https://akushig.github.io/artifacts/
- 앱은 폴더 하나 = 주소 하나로 붙입니다.

## 앱 목록

| 앱 | 주소 | 폴더 |
| --- | --- | --- |
| 포켓몬 카드 대전 (MEGA 스타터 ex) | https://akushig.github.io/artifacts/pokemon-tcg/ | `pokemon-tcg/` |

## 새 앱 추가하기

1. `앱이름/index.html` 로 파일을 넣는다. (필요하면 `app.js`, `style.css` 등 함께)
2. 루트 `index.html` 목록에 링크 한 줄을 추가한다.
3. `main` 브랜치에 push. 1~2분 뒤 `https://akushig.github.io/artifacts/앱이름/` 로 열린다.

## 배포 구조

- GitHub Pages 소스: `gh-pages` 브랜치 `/` (Jekyll 없이 정적 파일 그대로 서빙, `.nojekyll`)
- `main` 은 작업용 기본 브랜치이고, 내용은 `gh-pages` 와 같게 유지합니다.
  → 앱을 추가할 때는 `main` 에 커밋한 뒤 `gh-pages` 로도 푸시(fast-forward)한다.

## 포켓몬 카드 대전 — PWA(설치형 앱)

`pokemon-tcg/` 는 브라우저에서 앱처럼 설치해 쓸 수 있습니다.
데스크톱 Chrome/Edge: 주소창 오른쪽의 **설치 아이콘**을 누르거나, `⋮` → **앱** → **이 사이트를 앱으로 설치**.
(Windows 시작 메뉴·작업표시줄, macOS Launchpad/Dock 에 아이콘이 생기고 별도 창으로 열립니다.)

- `manifest.webmanifest` — 이름 `포켓몬 카드 배틀` / 짧은 이름 `포켓몬TCG`, `start_url`·`scope` `/artifacts/pokemon-tcg/`, `display: standalone`, 테마·배경 `#0b1020`
- `sw.js` — 서비스워커. `index.html`·`data/*.json` 은 network-first(최신 우선, 오프라인은 캐시), `img/`·`packs/`·`icons/` 는 cache-first, 외부 CDN(pokemoncard.co.kr)·MQTT(shiftr.io)는 가로채지 않고 통과
- 아이콘 — `favicon.svg`(벡터)·`favicon-32.png`·`favicon.ico`, `icons/icon-192.png`·`icons/icon-512.png`(any/maskable 공용)·`icons/apple-touch-icon.png`(180)·`icons/icon-1024.png`
- `.static-manifest.json` — 245px 그림 목록. 지우면 재빌드 때 대전 카드가 140px로 떨어지니 그대로 둔다.
- `assets/` — 홈 무대(`home-stage.webp`)·배너·트레이·패널·카드뒷면·에이스 카드 등 UI 그림 21장(30차 이후). `--page` 빌드 때 원본 `pokemon-tcg-game/assets/` 에서 함께 복사된다.

재빌드(파비콘·아이콘·매니페스트·서비스워커까지 함께 생성됨):

    python3 tools/build_site.py --out ../repo-artifacts/pokemon-tcg --page        # 페이지·PWA·assets
    python3 tools/build_site.py --out ../repo-artifacts/pokemon-tcg --images --data   # 그림·JSON(전체 재빌드 시)


## 참고

- `.nojekyll` 때문에 Jekyll 빌드 없이 파일이 그대로 서빙됩니다.
- 각 앱은 자기 완결형 HTML 한 장으로 만들어도 되고, 폴더 안에 여러 파일을 둬도 됩니다.
- `pokemon-tcg/`는 백엔드 없이 도는 정적 배포본입니다. `index.html` 한 장에 앱이 들어 있고, 데이터·그림은 같은 폴더에서 상대 경로로 불러옵니다.
  - `data/` — 팩 65종·카드 4,938장 색인, 팩별 카드 목록, 카드 상세, 전체 카드 정의 8조각
  - `img/` — 140px 썸네일 4,954장, 245px 대전용 171장(구축 덱 카드)
  - `packs/` — 실제 팩 패키지 그림 65장
  - `assets/` — 홈·모달·모드 선택의 UI 그림과 카드 뒷면(정적 파일)
  - 600px 확대용 원본 그림만 포켓몬코리아 공식 이미지를 직접 부릅니다.
  - 두 기기 온라인 대전은 공용 MQTT 릴레이(shiftr.io 등)로 붙습니다.
