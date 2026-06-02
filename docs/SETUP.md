# Copycat 배포 가이드

라즈베리파이도, 서버도, 터널도 필요 없습니다.
AI는 Groq(클라우드), 로그인/저장은 Firebase, 화면은 GitHub Pages가 담당합니다.

```
브라우저 (GitHub Pages)
   ├─► Groq API      (AI 답변 생성)
   └─► Firebase      (로그인 + 대화/페르소나 저장)
```

`.env` 값(Groq 키, Firebase 설정)은 이미 채워서 드렸습니다.
아래 순서대로만 하시면 됩니다.

---

## 0. 준비물

- 내 PC에 Node.js 18 이상  ( https://nodejs.org )
  - 확인: 터미널에서 `node -v`
- 이미 완료된 것: Groq API 키, Firebase 프로젝트(groq-9d93e), Firestore 규칙

---

## 1. Firebase 콘솔에서 확인 (한 번만)

https://console.firebase.google.com 에서 프로젝트 groq-9d93e 선택

### (1) 로그인 방법 켜기
빌드 → Authentication → 시작하기 → 로그인 방법 탭에서:
- 이메일/비밀번호 → 사용 설정 → 저장
- Google → 사용 설정 → 저장

### (2) Firestore 데이터베이스 + 규칙
빌드 → Firestore Database 가 만들어져 있는지 확인.
규칙(Rules) 탭이 아래와 같은지 확인(이미 넣으셨다면 그대로):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null
                         && request.auth.uid == userId;
    }
  }
}
```

### (3) 승인된 도메인 추가 (Google 로그인용) - 중요
Authentication → 설정(Settings) → 승인된 도메인 → 도메인 추가:
- copycat-debug.github.io
- (localhost 는 보통 이미 있음)

이걸 안 하면 배포된 사이트에서 Google 로그인 팝업이 막힙니다.

---

## 2. 로컬에서 먼저 실행해보기

zip을 푼 폴더에서 터미널을 엽니다.

```bash
cd client
npm install
npm run dev
```

브라우저에서 http://localhost:5173 접속 →
회원가입 → 메시지 보내서 답변이 나오는지 확인.

.env 는 이미 채워져 있어서 바로 동작합니다.
(만약 값을 바꾸면 반드시 다시 빌드해야 적용됩니다.)

---

## 3. GitHub에 올리기

저장소: https://github.com/copycat-debug/ai

zip을 푼 최상위 폴더(client 폴더가 들어있는 곳)에서:

```bash
git init
git add .
git commit -m "Copycat chat app"
git branch -M main
git remote add origin https://github.com/copycat-debug/ai.git
git push -u origin main
```

만약 "rejected" 오류가 나면(저장소에 이미 파일이 있는 경우):
git push -u origin main --force

.gitignore 덕분에 .env 와 node_modules 는 올라가지 않습니다(정상).

---

## 4. 빌드 후 GitHub Pages로 배포

client 폴더에서:

```bash
npm run build      # dist 폴더 생성 (.env 값이 여기 반영됨)
npm run deploy     # gh-pages 브랜치로 자동 배포
```

---

## 5. Pages 켜기

1. GitHub 저장소 → Settings → Pages
2. Source: Deploy from a branch
3. Branch: gh-pages / (root) 선택 → Save
4. 1~2분 뒤 접속:

   https://copycat-debug.github.io/ai/

코드를 고친 뒤 다시 배포할 땐 client 폴더에서
npm run build && npm run deploy 만 다시 실행하면 됩니다.

---

## 6. 사용법

1. 회원가입 / 로그인 (이메일 또는 Google)
2. 왼쪽 위 "새 대화" → 메시지 입력 → 답변이 흐르듯 출력됨
3. 왼쪽 페르소나 드롭다운 → "새 페르소나"
   - 이름: 예) 취업 상담사
   - 역할 설명: 예) "당신은 따뜻한 취업 상담사입니다. 한국어로만 답하세요."
   - 참고 자료: 포트폴리오/학교 정보 붙여넣기 → 저장
4. 페르소나를 바꾸면 답변 말투/지식이 달라짐
5. 음성 입력: 입력창 왼쪽 마이크 버튼 (마이크 권한 허용)
6. 음성 출력: 페르소나 설정에서 "음성 읽기 버튼 표시" 켜면 답변 아래 "읽기" 버튼 생김
7. 대화는 자동 저장됨 → 새로고침해도 왼쪽 목록에 남아있고, 클릭하면 다시 열림

음성 기능은 Chrome / Edge 에서 가장 잘 됩니다(https 필요 - GitHub Pages는 https라 OK).

---

## 7. 보안 주의 (꼭 읽어주세요)

이 앱은 서버 없이 브라우저에서 Groq를 직접 호출합니다.
그래서 Groq API 키가 배포된 사이트 코드에 포함되어, 마음먹고 보면 추출될 수 있습니다.

개인 프로젝트/포트폴리오 수준에서는 보통 괜찮습니다. 이유는:
- 무료 등급 키라서 비용이 청구되지 않고, 하루 사용량 한도가 정해져 있음
- 문제가 생기면 Groq 콘솔에서 키를 삭제하고 새로 발급하면 즉시 차단됨

더 안전하게 숨기고 싶다면(선택): Cloudflare Workers 같은 무료 서버리스에 키를 두고
그 주소를 대신 호출하는 방식으로 바꿀 수 있습니다. 필요하면 도와드릴게요.

---

## 8. 문제 해결

답변이 안 나옴 / 401 오류
- Groq 키가 유효한지 (콘솔에서 확인). 키를 새로 발급했다면 .env 수정 후 npm run build && npm run deploy

Google 로그인 팝업이 막힘
- 1-(3)에서 copycat-debug.github.io 를 승인된 도메인에 추가했는지

대화 저장이 안 됨 / 권한 오류
- Firestore 규칙(1-(2))이 적용됐는지, 로그인 상태인지

화면이 빈 페이지
- Pages Source가 gh-pages 브랜치인지
- npm run build 를 .env 가 있는 상태에서 했는지, 그 후 npm run deploy 했는지

답변에 영어가 섞임
- 페르소나 역할 설명에 "항상 한국어로만 답하세요" 추가 (기본 Copycat 페르소나엔 이미 들어있음)

---

## 체크리스트

- [ ] 1. Firebase: 로그인 2종 켜기 / 규칙 확인 / 승인 도메인 추가
- [ ] 2. cd client && npm install && npm run dev 로 로컬 확인
- [ ] 3. GitHub(copycat-debug/ai)에 push
- [ ] 4. npm run build && npm run deploy
- [ ] 5. Settings → Pages 에서 gh-pages 브랜치 켜기
- [ ] 6. https://copycat-debug.github.io/ai/ 접속해서 전체 기능 확인

막히는 단계 번호를 알려주시면 거기부터 같이 보겠습니다.
