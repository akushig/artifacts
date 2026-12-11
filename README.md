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

## 참고

- `.nojekyll` 때문에 Jekyll 빌드 없이 파일이 그대로 서빙됩니다.
- 각 앱은 자기 완결형 HTML 한 장으로 만들어도 되고, 폴더 안에 여러 파일을 둬도 됩니다.
- `pokemon-tcg/`는 백엔드 없이 도는 정적 배포본입니다. `index.html` 한 장에 앱이 들어 있고, 데이터·그림은 같은 폴더에서 상대 경로로 불러옵니다.
  - `data/` — 팩 65종·카드 4,938장 색인, 팩별 카드 목록, 카드 상세, 전체 카드 정의 8조각
  - `img/` — 140px 썸네일 4,954장, 245px 대전용 171장(구축 덱 카드)
  - `packs/` — 실제 팩 패키지 그림 65장
  - 600px 확대용 원본 그림만 포켓몬코리아 공식 이미지를 직접 부릅니다.
  - 두 기기 온라인 대전은 공용 MQTT 릴레이(shiftr.io 등)로 붙습니다.
