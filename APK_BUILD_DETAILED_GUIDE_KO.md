# 출장비용 정산 앱 - APK 빌드 완벽 가이드

이 가이드는 네이티브 앱 빌드 경험이 없는 사용자를 위한 **단계별 상세 설명서**입니다.

---

## 📋 목차
1. [사전 준비](#사전-준비)
2. [방법 1: 가장 쉬운 방법 (Expo EAS Build - 클라우드)](#방법-1-가장-쉬운-방법--expo-eas-build--클라우드)
3. [방법 2: 로컬 빌드 (Android Studio)](#방법-2-로컬-빌드--android-studio)
4. [APK 설치 방법](#apk-설치-방법)
5. [문제 해결](#문제-해결)

---

## 사전 준비

### 필요한 것
- **Windows/Mac/Linux 컴퓨터** (스마트폰 아님)
- **인터넷 연결**
- **약 5GB 여유 저장공간**
- **30분~1시간 시간**

### 프로젝트 파일 다운로드
1. `/home/ubuntu/expense_tracker_expo.zip` 파일을 다운로드
2. 컴퓨터의 편한 위치에 압축 해제
   - 예: `C:\Users\YourName\Desktop\expense_tracker_expo` (Windows)
   - 예: `/Users/YourName/Desktop/expense_tracker_expo` (Mac)
   - 예: `/home/username/Desktop/expense_tracker_expo` (Linux)

---

## 방법 1: 가장 쉬운 방법 (Expo EAS Build - 클라우드)

### 장점
- 컴퓨터에 복잡한 도구 설치 불필요
- 클라우드에서 빌드 (인터넷만 있으면 됨)
- 가장 빠르고 간단

### 단계별 진행

#### 1단계: Node.js 설치
**Windows:**
1. https://nodejs.org/ 방문
2. "LTS" 버튼 클릭하여 다운로드
3. 설치 파일 실행
4. 설치 중 모든 옵션 기본값으로 진행 (Next 계속 클릭)

**Mac:**
```bash
# 터미널 열기 (Command + Space, 'terminal' 입력)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install node
```

**Linux (Ubuntu):**
```bash
sudo apt-get update
sudo apt-get install -y nodejs npm
```

#### 2단계: 설치 확인
모든 OS에서 터미널/명령 프롬프트를 열고 다음 입력:
```bash
node --version
npm --version
```
버전 번호가 나오면 성공입니다.

#### 3단계: EAS CLI 설치
터미널/명령 프롬프트에서:
```bash
npm install -g eas-cli
```

#### 4단계: 프로젝트 폴더로 이동
```bash
# Windows 예시
cd C:\Users\YourName\Desktop\expense_tracker_expo

# Mac/Linux 예시
cd ~/Desktop/expense_tracker_expo
```

#### 5단계: 의존성 설치
```bash
npm install
```
또는
```bash
pnpm install
```
(시간이 걸릴 수 있습니다 - 2~5분)

#### 6단계: APK 빌드
```bash
eas build --platform android --local
```

**실행 후:**
- 몇 가지 질문이 나올 수 있습니다
- 모두 기본값(Enter 또는 Y)으로 진행하면 됩니다

#### 7단계: 빌드 완료 대기
- 빌드 시간: **10~30분**
- 터미널에 진행상황이 표시됩니다
- 완료되면 APK 파일 경로가 표시됩니다

**예시 출력:**
```
✅ Build finished!
📱 APK file: /path/to/app-release.apk
```

---

## 방법 2: 로컬 빌드 (Android Studio)

### 장점
- 완전한 제어 가능
- 오프라인에서도 빌드 가능 (초기 설정 후)

### 단점
- 설치 과정이 복잡
- 저장공간 많이 필요 (10GB+)

### 단계별 진행

#### 1단계: Android Studio 설치

**Windows/Mac:**
1. https://developer.android.com/studio 방문
2. "Download Android Studio" 클릭
3. 설치 파일 다운로드 및 실행
4. 설치 마법사 진행 (모든 옵션 기본값)

**Linux (Ubuntu):**
```bash
sudo apt-get update
sudo apt-get install -y android-studio
```

#### 2단계: Android SDK 설정
Android Studio 실행 후:
1. "Welcome" 화면에서 "More Options" → "SDK Manager" 클릭
2. "SDK Platforms" 탭에서 다음 항목 설치:
   - Android 14 (API 34)
   - Android 7.0 (API 24)
3. "SDK Tools" 탭에서 다음 항목 설치:
   - Android SDK Build-Tools 34.0.0
   - Android Emulator
   - Android SDK Platform-Tools

#### 3단계: Node.js 설치 (위의 방법 1 참조)

#### 4단계: 프로젝트 폴더 준비
```bash
cd /path/to/expense_tracker_expo
npm install
```

#### 5단계: Android 프로젝트 생성
```bash
npx expo prebuild --clean
```
(처음 실행 시 시간이 걸립니다 - 5~10분)

#### 6단계: Android Studio에서 열기
1. Android Studio 실행
2. "Open an existing Android Studio project" 클릭
3. `expense_tracker_expo/android` 폴더 선택

#### 7단계: 빌드
1. 메뉴에서 "Build" → "Build Bundle(s) / APK(s)" → "Build APK(s)" 클릭
2. 빌드 완료 대기 (10~20분)
3. 완료되면 알림이 나옵니다

#### 8단계: APK 파일 찾기
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## APK 설치 방법

### 방법 A: USB 연결 (Windows/Mac/Linux)

#### 준비물
- USB 케이블
- 안드로이드 스마트폰

#### 단계
1. **스마트폰 설정:**
   - 설정 → 개발자 옵션 → USB 디버깅 활성화
   - (개발자 옵션 없으면: 설정 → 정보 → 빌드 번호 7번 탭)

2. **컴퓨터에서:**
```bash
# APK 파일이 있는 폴더로 이동
cd /path/to/apk/folder

# 설치 명령
adb install app-release.apk
```

3. **완료:**
   - 스마트폰에 앱이 설치됩니다
   - 앱 드로어에서 "출장비용정산" 찾아 실행

### 방법 B: 파일 전송 (가장 간단)

1. **APK 파일을 스마트폰으로 전송:**
   - USB 연결 후 파일 탐색기에서 드래그 앤 드롭
   - 또는 클라우드 드라이브(Google Drive, OneDrive 등)로 전송

2. **스마트폰에서:**
   - 파일 관리자 앱 실행
   - APK 파일 찾기
   - 파일 탭 → "설치" 선택
   - 설치 확인

3. **완료:**
   - 앱 드로어에서 "출장비용정산" 실행

---

## 앱 사용 방법

### 1탭: 거리 측정
```
[시작] 버튼 → GPS 위치 기록 시작
    ↓
실제로 이동
    ↓
[도착] 버튼 → 거리 자동 계산
    ↓
항목 길게 누르기 → 메모 추가 (예: "서울→부산")
```

**예시:**
- 시작: 서울 강남역
- 도착: 부산 해운대
- 거리: 약 325km 자동 계산

### 2탭: 유류대 계산
```
[거리 선택] → 1탭에서 기록한 거리 선택 (여러 개 가능)
    ↓
[유류단가] → 현재 휘발유 가격 입력 (예: 1,500원/L)
    ↓
[계산] 버튼 클릭
    ↓
결과:
- 1일차: 325km → 45,000원
- 2일차: 280km → 38,000원
- 총액: 83,000원
```

**공식:**
```
유류비 = (거리 × 유류단가) / 11.4
차량감가 = 거리 × 74
최종금액 = 유류비 + 차량감가
```

### 3탭: 프로필
```
[수정] 버튼 → 정보 입력
- 회사명: OO주식회사
- 부서: 영업팀
- 직급: 대리
- 연락처: 010-1234-5678
- 차량: 쏘나타
- 차량번호: 12가 3456
    ↓
[저장] 버튼
```

---

## 문제 해결

### Q1: "command not found: npm" 오류
**해결:**
- Node.js가 제대로 설치되지 않음
- Node.js 재설치 필요
- 터미널/명령 프롬프트 재시작

### Q2: "JAVA_HOME not set" 오류
**해결:**
```bash
# Mac/Linux
export JAVA_HOME=$(/usr/libexec/java_home)

# Windows (PowerShell)
$env:JAVA_HOME = "C:\Program Files\Java\jdk-11"
```

### Q3: 빌드 중 "out of memory" 오류
**해결:**
```bash
# 메모리 증가
export NODE_OPTIONS=--max-old-space-size=4096
eas build --platform android --local
```

### Q4: APK 설치 안 됨
**확인:**
1. 안드로이드 버전 확인 (7.0 이상 필요)
2. 저장소 권한 확인
3. USB 디버깅 활성화 확인
4. 다른 APK 설치 앱으로 시도

### Q5: GPS가 작동 안 함
**확인:**
1. 위치 권한 확인 (설정 → 앱 권한 → 위치)
2. 위치 서비스 활성화
3. 인터넷 연결 확인 (GPS 보조용)

### Q6: 데이터가 저장되지 않음
**확인:**
1. 저장소 권한 확인
2. 기기 저장공간 확인 (최소 100MB)
3. 앱 재시작

---

## 추가 팁

### 앱 업데이트
새로운 버전을 빌드하면:
1. 기존 앱 제거
2. 새 APK 설치
3. 데이터는 유지됨 (AsyncStorage 사용)

### 여러 기기에 설치
APK 파일 하나로 여러 안드로이드 기기에 설치 가능합니다.

### 백업
중요한 데이터는 정기적으로 내보내기:
1. 2탭 → [내보내기] → CSV 파일 저장
2. 이메일 또는 클라우드에 저장

---

## 기술 정보

**앱 사양:**
- 최소 안드로이드: 7.0 (API 24)
- 대상 안드로이드: 14 (API 34)
- 언어: React Native + TypeScript
- 빌드 도구: Expo + EAS Build

**파일 크기:**
- APK: 약 50~80MB
- 설치 후: 약 150~200MB

**권한:**
- 위치 (GPS)
- 저장소 (파일 내보내기)
- 인터넷 (없어도 작동, 선택사항)

---

## 연락처 및 지원

문제가 발생하면:
1. 위의 "문제 해결" 섹션 참조
2. 공식 문서: https://docs.expo.dev
3. Android 개발자 가이드: https://developer.android.com

---

**축하합니다! 이제 네이티브 앱을 빌드할 준비가 되었습니다! 🎉**
