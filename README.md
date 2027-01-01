# 포켓 아레나 TCG (Pocket Arena)

포켓몬 TCG에서 영감을 받은 모바일 우선 카드 배틀 미니 게임입니다. 설치 없이 브라우저에서 바로 플레이합니다.

**플레이:** https://chohorn1.github.io/pocket-arena/

## 게임 내용
- **팩 뽑기** — 재화로 카드 팩을 열어 카드 수집
- **배틀** — 덱을 짜서 AI 상대와 턴제 카드 배틀
- **내 덱** — 수집한 카드로 덱 구성
- **도감** — 모은 카드 확인

## 구성
- 순수 정적 웹앱 (`index.html`, `styles.css`, `app.js`) + `art/` WebP 이미지 29장
- 외부 네트워크 요청 없음, 오프라인 동작
- iOS 홈 화면에 추가(Add to Home Screen) 지원 (`viewport-fit=cover`, `apple-mobile-web-app-capable`)
- 모든 진행 데이터는 기기 로컬에 저장
