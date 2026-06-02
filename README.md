# Copycat - 나만의 AI 페르소나 챗봇

클로드/GPT 스타일의 채팅 UI에, 로그인한 사람마다 자기만의 페르소나(역할 + 참고자료)를
여러 개 만들어 대화할 수 있는 풀스택 웹앱입니다. 서버 없이 동작합니다.

```
브라우저 (GitHub Pages, React)
   ├─► Groq API   (AI 답변 - llama-3.3-70b)
   └─► Firebase   (로그인 + 대화/페르소나 저장)
```

## 주요 기능
- 사용자별 페르소나: 이름, 역할(시스템 프롬프트), 참고자료를 직접 설정하고 여러 개 전환
- 실시간 스트리밍 답변: 토큰이 타이핑되듯 출력
- 대화 자동 저장: Firestore에 사용자별로 보관, 다시 열기 가능 (간단한 대화 내역 조회)
- 자료 참고 응답: 페르소나의 참고자료를 프롬프트에 주입 (간단한 RAG)
- 로그인: 이메일/비밀번호 + Google
- 음성 입력/출력: Web Speech API (한국어)
- 라이트/다크 모드, 모바일 반응형

## 기술 스택
| 구분 | 기술 |
|------|------|
| 프론트엔드 | React 18 + Vite, react-markdown |
| 배포 | GitHub Pages |
| AI | Groq (OpenAI 호환 API) |
| 인증/DB | Firebase Authentication + Firestore |
| 음성 | Web Speech API |

## 폴더 구조
```
copycat/
├── client/                 React 프론트엔드
│   ├── .env                (Firebase + Groq 값 - 이미 채워둠, git에는 안 올라감)
│   └── src/
│       ├── components/      Sidebar, ChatWindow, Composer, Message, PersonaModal ...
│       ├── context/         Auth, Theme
│       ├── hooks/           음성 입력/출력
│       ├── lib/             chatApi(Groq 스트리밍), firestore(CRUD)
│       └── pages/           Login
└── docs/
    └── SETUP.md            배포 가이드 (이것부터 보세요)
```

## 시작하기
배포 방법은 docs/SETUP.md 에 단계별로 정리되어 있습니다.
요약하면: Firebase 설정 확인 → cd client → npm install → GitHub push → npm run build → npm run deploy.

## 진행 단계(과제 기준)
1. 챗봇 기능 + 페르소나 정의 + API 연동 구조 + 화면 설계
2. 대화 내역 저장/조회 (Firestore)
3. 페르소나 강화 + 자료 참고(RAG) 기능
4. 음성 입출력 (Web Speech API)
