# 출장비용 정산 앱 - APK 빌드 가이드

## 시스템 요구사항
- Node.js 18 이상
- Android SDK (API 24 이상)
- Java Development Kit (JDK) 11 이상
- 최소 8GB RAM

## 빌드 방법

### 방법 1: Expo EAS Build (클라우드 빌드 - 권장)

#### 1단계: Expo 계정 생성
```bash
npm install -g eas-cli
eas login
```

#### 2단계: 프로젝트 초기화
```bash
cd expense_tracker_expo
eas build --platform android
```

#### 3단계: APK 다운로드
빌드가 완료되면 제공된 링크에서 APK를 다운로드할 수 있습니다.

---

### 방법 2: 로컬 빌드 (고급)

#### 1단계: 필수 도구 설치

**macOS:**
```bash
brew install openjdk@11
brew install android-sdk
```

**Windows:**
- Android Studio 설치: https://developer.android.com/studio
- JDK 11 설치: https://adoptopenjdk.net/

**Linux (Ubuntu):**
```bash
sudo apt-get install openjdk-11-jdk
sudo apt-get install android-sdk
```

#### 2단계: 환경 변수 설정

**macOS/Linux:**
```bash
export JAVA_HOME=/usr/libexec/java_home -v 11
export ANDROID_SDK_ROOT=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_SDK_ROOT/emulator
export PATH=$PATH:$ANDROID_SDK_ROOT/tools
export PATH=$PATH:$ANDROID_SDK_ROOT/tools/bin
export PATH=$PATH:$ANDROID_SDK_ROOT/platform-tools
```

**Windows (PowerShell):**
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-11"
$env:ANDROID_SDK_ROOT = "$env:USERPROFILE\AppData\Local\Android\Sdk"
$env:PATH += ";$env:ANDROID_SDK_ROOT\emulator"
$env:PATH += ";$env:ANDROID_SDK_ROOT\tools"
$env:PATH += ";$env:ANDROID_SDK_ROOT\tools\bin"
$env:PATH += ";$env:ANDROID_SDK_ROOT\platform-tools"
```

#### 3단계: 프로젝트 설정
```bash
cd expense_tracker_expo
pnpm install
```

#### 4단계: APK 빌드
```bash
# 디버그 APK 빌드
pnpm run android

# 또는 Expo로 빌드
eas build --platform android --local
```

#### 5단계: APK 찾기
빌드 완료 후 APK 파일 위치:
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## 앱 설치

### 안드로이드 기기에 설치

#### USB를 통한 설치:
```bash
adb install app-release.apk
```

#### 파일 전송 후 설치:
1. APK 파일을 안드로이드 기기로 전송
2. 파일 관리자에서 APK 파일 탭
3. "설치" 선택

---

## 앱 기능

### 1탭: 거리 측정
- **시작 버튼**: GPS 위치 기록 시작
- **도착 버튼**: GPS 위치 기록 종료, 거리 자동 계산
- **메모**: 항목 길게 누르기로 메모 추가/편집
- **통계**: 오늘 하루 및 이번 주 총 거리 표시

### 2탭: 유류대 계산
- **거리 입력**: 직접 입력 또는 1탭 기록에서 선택
- **유류단가**: 원/L 단위로 입력
- **계산**: 공식 = (거리 × 유류단가) / 11.4 + 거리 × 74
- **내보내기**: CSV 파일로 내보내기
- **날짜별 계산**: 여러 날짜의 기록을 선택하면 날짜별로 계산

### 3탭: 프로필
- 회사명, 부서, 직급, 연락처 등록
- 차량 모델, 차량 번호 등록
- 정보 수정 및 저장

---

## 문제 해결

### 빌드 실패
```bash
# 캐시 정리
pnpm store prune

# 다시 설치
pnpm install

# 빌드 재시도
eas build --platform android
```

### APK 설치 실패
- 안드로이드 버전 확인 (API 24 이상 필요)
- 저장소 권한 확인
- USB 디버깅 활성화 (개발자 옵션)

### GPS 작동 안 함
- 위치 권한 확인
- 기기의 위치 서비스 활성화
- 인터넷 연결 확인

---

## 기술 스택
- React Native 0.81.5
- Expo 54.0.33
- TypeScript
- AsyncStorage (로컬 데이터 저장)
- expo-location (GPS)
- react-native-share (파일 공유)

---

## 라이선스
MIT

---

## 문의
기술 지원이 필요하면 프로젝트 README.md를 참조하세요.
