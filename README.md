<div align="center">

# 🚀 Study in Space

**홍익대학교 학생들을 위한 우주 테마 온라인 독서실**

혼자 공부해도 혼자가 아니도록, 같은 우주선에 탄 동료들과 함께 집중하세요.

![version](https://img.shields.io/badge/version-1.0.1-88d3ce)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)

</div>

---

## ✨ 소개

**Study in Space**는 같은 시간에 공부하는 홍익대학교 학생들이 한 공간에 모이는 실시간 온라인 독서실입니다.
접속한 사람은 우주를 떠다니는 아바타로 표시되고, 각자의 집중 상태와 상태 메시지가 실시간으로 공유됩니다.

회원가입 없이 **닉네임과 학과만 고르면 바로 입장**할 수 있습니다.

## 🪐 주요 기능

| 기능 | 설명 |
|---|---|
| 👩‍🚀 **실시간 접속자 표시** | 접속한 사람들이 우주 공간의 아바타로 나타나고, 현재 집중 중인 인원이 표시됩니다. |
| 🔥 **집중 상태 자동 감지** | 마우스·키보드·터치 활동을 감지해 `집중 중` / `자리 비움` 상태를 자동으로 바꿉니다. |
| ⏱️ **집중 타이머** | 집중 상태일 때만 흐르는 공부 시간 타이머입니다. |
| 💬 **말풍선 & 채팅 로그** | 30자 이내의 짧은 외침이 아바타 위에 말풍선으로 5초간 뜨고, 채팅 로그에 최근 20개가 남습니다. |
| 📝 **상태 메시지** | `과제 폭발 중... 🤯`처럼 지금 상황을 20자 이내로 적어 둘 수 있습니다. |
| 🏫 **학과 표시** | 입장할 때 고른 소속 학과가 함께 표시됩니다. |
| 🗂️ **다중 탭 지원** | 같은 사용자가 여러 탭을 열어도 한 명으로 처리합니다. |
| 📢 **전체 공지** | 관리자가 모든 접속자에게 상단 배너로 공지를 띄울 수 있습니다. |
| 🔄 **버전 확인** | 서버와 클라이언트 버전이 다르면 새로고침을 안내합니다. |

## 🛠️ 기술 스택

- **Frontend**: React 19, React Router 7, Vite 8, lucide-react
- **Backend**: Node.js, Express 5, Socket.IO 4
- **통신**: WebSocket 기반 실시간 양방향 통신 (Socket.IO)

## 📁 프로젝트 구조

```
studywithhongik/
├── server/
│   └── index.js            # Express + Socket.IO 서버 (접속자·상태·채팅·공지 관리)
├── src/
│   ├── pages/
│   │   ├── Login.jsx       # 입장 화면 (닉네임·학과·상태 메시지)
│   │   └── SpaceRoom.jsx   # 우주 독서실 메인 화면
│   ├── utils/
│   │   └── focusManager.js # 활동 감지로 집중/자리 비움 상태 관리
│   ├── App.jsx             # 라우팅 및 로그인 상태 관리
│   └── index.css           # 우주 테마 스타일
├── index.html
├── vite.config.js
└── package.json
```

## 🚀 시작하기

### 1. 설치

```bash
git clone https://github.com/gyeheon/studywithhongik.git
cd studywithhongik
npm install
```

### 2. 개발 모드로 실행

터미널 두 개를 열어 각각 실행합니다.

```bash
# 터미널 1: 백엔드 서버 (http://localhost:3000)
npm run dev:server

# 터미널 2: 프론트엔드 개발 서버
npm run dev
```

### 3. 배포용 실행

프론트엔드를 빌드하면 서버가 `dist` 폴더를 함께 제공합니다.

```bash
npm run build
npm start
```

### 환경 변수

| 이름 | 설명 | 기본값 |
|---|---|---|
| `PORT` | 서버 포트 | `3000` |
| `ADMIN_PASSWORD` | 관리자 인증 비밀번호 | 배포 시 반드시 직접 설정하세요 |

## ⚙️ 동작 방식

1. 입장하면 브라우저에 사용자 정보가 저장되고, Socket.IO로 서버에 접속합니다.
2. 서버는 새 아바타가 다른 아바타와 겹치지 않는 위치를 찾아 배치합니다.
3. `focusManager`가 사용자의 활동을 감시하다가 일정 시간 활동이 없으면 `자리 비움`으로 바꿉니다.
4. 상태·메시지·접속자 변화는 서버를 거쳐 모든 접속자에게 실시간으로 전달됩니다.

## 📌 버전 기록

- **v1.0.1**: 버그 수정 (상태 메시지 보존, 공지 로직 개선)
- **v1.0.0**: 상태 메시지, 관리자 공지, 채팅 로그, 말풍선, 다중 접속 처리
