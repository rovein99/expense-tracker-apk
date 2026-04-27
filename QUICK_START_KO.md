# 🚀 빠른 시작 가이드 (5분 안에 시작하기)

## 가장 쉬운 방법: Expo EAS Build

### 1️⃣ Node.js 설치 (5분)
https://nodejs.org/ → LTS 다운로드 → 설치

### 2️⃣ 터미널/명령 프롬프트 열기
- **Windows**: `Win + R` → `cmd` 입력
- **Mac**: `Command + Space` → `terminal` 입력
- **Linux**: `Ctrl + Alt + T`

### 3️⃣ 다음 명령 실행 (순서대로)

```bash
# 1. EAS CLI 설치
npm install -g eas-cli

# 2. 프로젝트 폴더로 이동 (경로 수정 필요)
cd C:\Users\YourName\Desktop\expense_tracker_expo

# 3. 의존성 설치
npm install

# 4. APK 빌드 시작
eas build --platform android --local
```

### 4️⃣ 빌드 완료 대기 (10~30분)
- 진행상황이 터미널에 표시됩니다
- 완료되면 APK 파일 경로가 나옵니다

### 5️⃣ APK 설치
```bash
# APK 파일이 있는 폴더로 이동
cd /path/to/apk

# 스마트폰 연결 후 설치
adb install app-release.apk
```

---

## 더 자세한 설명이 필요하면?
`APK_BUILD_DETAILED_GUIDE_KO.md` 파일을 읽어주세요!

---

## 앱 기능 요약

| 탭 | 기능 | 사용법 |
|---|---|---|
| **거리 측정** | GPS로 이동거리 자동 계산 | [시작] → 이동 → [도착] |
| **유류대 계산** | 공식 적용하여 비용 계산 | 거리 선택 → 유류단가 입력 → [계산] |
| **프로필** | 개인정보 및 차량정보 저장 | [수정] → 정보 입력 → [저장] |

---

**준비 완료! 이제 시작하세요! 💪**
