# SL BLADE 모바일 대응판 – 실행 · 설치 · APK 빌드 안내

이 폴더(`sl-blade-mobile/`)는 원본 `sl-blade-demo.zip`의 PC 버전을 그대로 유지하면서
모바일 터치 조작·세로 화면 안내·PWA 설치를 추가한 버전입니다.

## 이 환경에서 실제로 한 것 / 못 한 것

| 항목 | 상태 |
|---|---|
| 모바일 터치 조작(`mobile.js` + `mobile.css`) | 완료 · 헤드리스 Chromium 터치 에뮬레이션으로 동작 확인 |
| 반응형 HUD · 대화/메뉴/악기/카드 모바일 보정 | 완료 · 모바일 가로/세로 뷰포트 스크린샷·겹침 검사로 확인 |
| PWA `manifest.json`, 아이콘(`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`), `sw.js` (앱 셸 최소 캐시) | 완료 · 서비스 워커 등록·앱 셸 오프라인 로딩 확인 |
| 이미지(`c/`, `art/`, `fx/`, `w/`, `big/`, `heroes/`, `p/`) WebP 최적화 | 완료(해상도 축소 + Pillow WebP 재인코딩, 알파 채널 유지) |
| 모바일 메모리 경량화(디코딩 RGBA 1,598MB → 439MB, 최대 이미지 폭 4,000px 이하) | 완료(스프라이트 시트 0.5× 축소 + `cel()`/`im()` 의 `sc` 배율 상수로 프레임 상수 대응) |
| 음악(`music/*.mp3`) 비트레이트 조정 | 완료(ffmpeg, 192kbps → 96kbps) |
| **APK 직접 컴파일** | **미실시** – 이 작업 환경에는 Java/JDK·Gradle·Android SDK·adb가 없었습니다. `capacitor.config.json`과 이 문서의 빌드 절차만 준비했습니다. |
| 실기기(안드로이드/아이폰)에서의 손가락 터치 테스트 | 미실시 – Chromium 헤드리스 터치 에뮬레이션으로 대체 검증했습니다. |

> Capacitor로 APK를 만들 때는 아래 "2) Android APK 만들기"를 참고하세요.
> 이 저장소 자체에는 빌드된 APK가 들어 있지 않습니다.

---

## 1) 바로 실행하기 (PC · 모바일 브라우저)

### PC에서 파일을 그대로 열기
`index.html`을 Chrome/Edge/Safari에서 열면 바로 실행됩니다.
(`file://`에서는 서비스 워커가 등록되지 않으며, 게임 자체는 정상 동작합니다.)

### 로컬 서버로 열기 (권장 · 모바일에서 같은 Wi-Fi로 접속)
```bash
cd sl-blade-mobile
python3 -m http.server 8080
# PC:      http://localhost:8080/index.html
# 모바일:  http://<PC의 LAN IP>:8080/index.html
```
※ `localhost`가 아닌 LAN `http://` 주소에서는 브라우저 보안 규칙상 서비스 워커(PWA 오프라인 캐시)는 등록되지 않습니다.
모바일에서 PWA로 설치하려면 HTTPS에 올리거나 `adb reverse`/USB 포트포워딩으로 `http://localhost:8080`을 쓰세요.
```bash
# 안드로이드 USB 연결 시 (adb 사용 가능 환경)
adb reverse tcp:8080 tcp:8080
# 휴대폰 Chrome에서 http://localhost:8080/index.html 열기
```

### 모바일에서 조작하기
- **왼쪽 아래 조이스틱**: 이동 (8방향, 멀티터치 지원)
- **오른쪽 아래 버튼**: 공격(누르면 계속 공격) · 회피 · 기술 E/R/T · 필살기 Q · 상호작용 F
- **하단 가운데 퀵 버튼**: 동료 교대 1/2/3 · 체력 물약 4 · 마나 물약 5 · 탈것 V · 모닥불 B · 악기 N · 길들이기 G
- **낚시 중**: 오른쪽에 뜨는 "찌 감기" 버튼을 누르고(또는 길게 눌러) 감기 — "지금! 누르기" → 누르고 있기 → "손 떼기!"로 조절
- 위쪽 HUD 오른쪽의 **게임패드 아이콘 버튼** 또는 `설정(Esc) → 모바일 터치 조작` 체크박스로 터치 컨트롤을 켜고 끌 수 있습니다.
- 터치 기기에서는 자동으로 켜지고, PC에서는 기본 꺼짐입니다(설정은 브라우저에 저장).
- 세로 화면이면 "가로 화면으로 돌려 주세요" 안내가 뜨고 "이대로 계속하기"로 닫을 수 있습니다.

---

## 2) PWA로 설치하기 (안드로이드 Chrome · iOS Safari)

PWA 설치에는 **HTTPS 주소**가 필요합니다. 폴더를 그대로 정적 호스팅에 올리면 됩니다.
- 예: GitHub Pages, Netlify Drop, Cloudflare Pages, Firebase Hosting 등
- `index.html`·`manifest.json`·`sw.js`·`icon-*.png`가 같은 폴더 루트에 있어야 합니다.

설치 후에는 `manifest.json`의 `display: "fullscreen"`, `orientation: "landscape"`에 따라
가로 전체 화면으로 실행됩니다.

- **안드로이드 Chrome**: 주소창 메뉴 ⋮ → "앱 설치" 또는 "홈 화면에 추가"
- **iOS Safari**: 공유 → "홈 화면에 추가" (iOS는 화면 방향 고정을 지원하지 않아 회전 안내 오버레이가 함께 동작)

### 서비스 워커 동작
- 첫 설치 시 `index.html`, CSS/JS, `manifest.json`, 아이콘 등 **작은 앱 셸만** 미리 캐시합니다.
- 큰 이미지·음악(`music/*.mp3` 포함)은 서비스 워커가 가로채거나 Cache Storage에 복사하지 않고 브라우저 기본 네트워크·Range 스트리밍에 맡깁니다.
  (모바일에서 메모리·저장공간 부담을 줄이고, 오프라인 캐시 재로딩 문제를 피하기 위해서입니다.)
- 그래서 오프라인에서는 타이틀·메뉴 껍데기까지만 열리고, 이미지·음악이 필요한 플레이는 온라인 연결이 필요합니다.
- 게임 파일을 수정해 배포할 때는 `sw.js`의 `SHELL_CACHE` 버전 문자열(`v1` → `v2`)을 올리세요.

---

## 3) Android APK 만들기 (Capacitor 예시)

이 환경에는 Android 빌드 도구가 없어 **APK는 만들지 못했습니다.** 아래는 개발 PC에서 실행하는 절차입니다.
준비물: Node.js 18+, JDK 17, Android Studio(Android SDK 포함).

```bash
# 1. 프로젝트 폴더 준비
mkdir sl-blade-app && cd sl-blade-app
cp -r /path/to/sl-blade-mobile ./www      # 이 폴더 전체를 www 로 복사
cp /path/to/sl-blade-mobile/capacitor.config.json .   # www 밖 프로젝트 루트에 둠

# 2. Capacitor 설치
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/splash-screen @capacitor/status-bar

# 3. 안드로이드 프로젝트 추가 및 동기화
npx cap add android
npx cap sync android

# 4. Android Studio에서 열기 (여기서 실행/서명/APK 추출)
npx cap open android
# 또는 CLI 빌드 (디버그 APK)
cd android && ./gradlew assembleDebug
# 결과물: android/app/build/outputs/apk/debug/app-debug.apk
```

- `capacitor.config.json`의 `webDir`는 `"www"`, `appId`는 `"com.slblade.mobile"`로 되어 있습니다.
- 앱 이름·패키지명·버전은 `android/app/build.gradle`과 `android/app/src/main/AndroidManifest.xml`에서 조정하세요.
- 가로 고정: `AndroidManifest.xml`의 `<activity ... android:screenOrientation="sensorLandscape">`.
- 전체 화면: Capacitor SplashScreen/StatusBar 설정(위 config 포함)과 필요 시 `MainActivity`에서 몰입(전체 화면) 모드 설정.
- 앱 아이콘: Android Studio의 Image Asset Studio에서 `icon-512.png`(또는 `icon-maskable-512.png`)를 사용하세요.
- `www/`에는 이미 `capacitor.config.json`, `MOBILE_BUILD.md`, `읽어보세요.md`도 들어가지만 APK 동작에는 영향 없습니다.
- 웹 에셋 용량이 커서(아래 표 참고) 디버그 APK도 수십 MB가 될 수 있습니다. 배포용으로는
  `bundles` 또는 서버 호스팅(PWA) 방식을 함께 검토하세요.

### 참고: APK 없이 설치형으로 배포하는 다른 방법
- **TWA(Trusted Web Activity)** / PWABuilder: HTTPS에 올린 PWA 주소를 그대로 감싸 Play 스토어용 AAB/APK 생성
- 또는 PWA 그대로 설치(스토어 없이 홈 화면 아이콘·전체 화면 실행)

---

## 4) 파일 구성

| 경로 | 설명 |
|---|---|
| `index.html` | 모바일 메타 태그(`viewport-fit=cover`, `user-scalable=no`, `apple-mobile-web-app-capable` 등), manifest/icon 연결, `mobile.css`·`mobile.js` 추가, 서비스 워커 등록 스크립트 |
| `mobile.css` | 터치 컨트롤 스타일, 모바일 HUD 재배치, 세로 화면 오버레이, 작은 화면 글자/창 보정, `env(safe-area-inset-*)` 반영 |
| `mobile.js` | 조이스틱(포인터 ID 추적·데드존·8방향 히스테리시스), 멀티터치 버튼(키 이벤트 디스패치), HUD 쿨타임/교대/상호작용 표시, 토글·설정 옵션, 세로 안내 |
| `manifest.json` | PWA 매니페스트(fullscreen, landscape, 아이콘) |
| `sw.js` | 앱 셸(HTML/CSS/JS/아이콘) 최소 캐시 · 큰 미디어는 캐시하지 않음 |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | PWA 아이콘 (`big/0.webp` 일러스트 + 게임 로고 합성) |
| `capacitor.config.json` | Capacitor APK 빌드 예시 설정 |
| `MOBILE_BUILD.md` | 이 문서 |

원본 게임 스크립트(`data*.js`, `world.js`, `boss.js`, `five.js`, `fish.js`, `card.js`, `cut.js`, `ult.js`, `pv.js`, `sound.js`, `sfx.js`, `inst.js`, `logo.js`, `grid.js`, `fx3d.js`)는
**한 글자도 수정하지 않았습니다.** PC 키보드·마우스 조작과 게임 로직·에셋 경로가 그대로 유지됩니다.
(모바일 메모리 경량화를 위해 `game.js`의 이미지 로더 `im()`/프레임 그리기 `cel()`에 소스 배율 `sc`(0.5)만 추가했고,
`ui.js`의 펫 아이콘 프레임 상수와 `w/`·`art/`·`c/`·`fx/`·`big/`·`heroes/` 이미지 해상도만 줄였습니다.)

## 5) 알려진 한계

- 이 환경에서 실기기 터치(멀티터치 감도, 손가락 크기, iOS Safari 오디오 잠금 해제 등)는 직접 확인하지 못했습니다.
  Chromium 헤드리스 + CDP 터치 이벤트로 조이스틱·동시 버튼·모드 전환을 검증했습니다.
- 안드로이드 폰 크롬에서 1.6GB 디코딩 메모리 초과(OOM)로 탭이 크래시해, 스프라이트/배경 해상도를 줄였습니다.
  - `c/*.webp` 0.5× (4640×840 → 2320×420, 보스 6720×1920 → 3360×960), `art/sj·mobs*·run·walk·idle·attack` 0.5×,
    `fx/*` 0.5× (600×600), `w/` 배경 0.5× (1440×720) 등 → 전체 디코딩 RGBA 1,598MB → 439MB, 최대 4,000px.
  - 프레임을 원본 픽셀 상수로 잘라 쓰는 코드는 `im()`이 붙여 주는 `a.sc`(0.5)를 `cel()`이 곱해 쓰므로
    호출부 상수(예: 400×340, 560×480, 300×290)는 그대로 두어도 프레임이 정확히 맞습니다.
  - `big/`는 최대 변 512px, `heroes/`는 256px, `art/grove*`는 768px로 줄였고 `p/`(소품)·`art/mini*`는 그대로입니다.
- Google Fonts / jsDelivr Pretendard 외부 링크는 그대로 두었습니다. 오프라인일 때는 로드에 실패하고
  `style.css`에 정의된 시스템 폰트 폴백으로 표시됩니다(게임 동작에는 영향 없음).
- 서비스 워커는 `https://` 또는 `http://localhost`·`127.0.0.1`에서만 등록됩니다.
