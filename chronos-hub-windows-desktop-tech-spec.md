# ChronosHub — Windows 데스크톱 전환 분석 및 기술 명세서

**문서 목적**: 현재 `web/` 기반 ChronosHub를 Windows 네이티브에 가까운 데스크톱 앱으로 옮길 수 있는지 판단하고, **Windows + Cursor** 환경에서 개발·빌드할 때의 표준 스택·폴더 구조·재사용 전략을 정의한다.  
**대상 코드**: `chronos-hub/web` (React 18, TypeScript, Vite 5, Tailwind, Zustand, 기존 기능·명세는 `chronos-hub-specification.md` 참조)

---

## 1. 전환 가능성 요약

| 항목 | 판단 |
| --- | --- |
| **기술적 가능성** | **가능**. UI는 표준 웹 스택이며, Windows에서는 **웹뷰 셸**로 `dist/`를 그대로 탑재하는 방식이 일반적이다. |
| **코드 재사용** | **거의 전부**. `web/src/**`·`npm run build` 산출물을 유지하고, 데스크톱 전용은 **창·메뉴·자동 실행·트레이·업데이트** 등 얇은 네이티브 레이어만 추가한다. |
| **주의점** | HTTP 시각 동기화·외부 API는 **네트워크·CORS·TLS** 정책이 브라우저와 동일하게 적용된다. **진짜 NTP(UDP)** 는 웹뷰만으로는 불가하고, 셸에서 별도 네이티브 모듈이 필요하다(명세 §4-3과 동일). |

**결론**: “변환”은 **UI를 다시 짜는 것**이 아니라 **`web` 빌드 결과를 로드하는 Windows 패키지**를 추가하는 형태가 가장 비용 대비 효과가 크다.

---

## 2. 기존 리소스 재사용 매트릭스

| 자산 | 재사용 방식 |
| --- | --- |
| **소스** `web/src/**` | 변경 없이 유지. Vite `base`만 셸 로딩 방식에 맞게 조정할 수 있음(`/` vs `./`). |
| **빌드** `web/dist/**` | Electron/Tauri가 `file://` 또는 내장 정적 서버로 로드. |
| **상태·저장소** Zustand `persist` | 브라우저 `localStorage` → 데스크톱 웹뷰에서도 동일하게 동작(도메인/스킴에 따라 경로만 분리). |
| **스타일·컴포넌트** Tailwind, Radix, react-day-picker | 그대로 사용. |
| **명세·계획** `chronos-hub-specification.md`, `chronos-hub-implementation-plan.md` | 제품 요구·Phase 정의로 계속 사용. |

**최소 수정 후보**

- **Vite `base`**: 패키지 앱에서 `index.html`을 파일로 열 때 상대 경로 `./`가 안전한 경우가 많다(`vite.config.ts`의 `base: './'`).
- **외부 fetch**: Windows 방화벽/프록시 환경에서만 이슈 가능 → 동일 코드로 재현·디버깅.

---

## 3. Windows 데스크톱 셸 옵션 비교

| 방식 | 장점 | 단점 | ChronosHub 적합성 |
| --- | --- | --- | --- |
| **Electron** | 문서·예제 풍부, Node API, 자동 업데이트 생태계 | 설치 용량·메모리 상대적 큼 | **빠른 검증·팀 TypeScript 친화**에 유리 |
| **Tauri 2** | 바이너리 작음, 시스템 WebView2 사용 | Rust 툴체인·빌드 학습 | 용량/보안 중시 배포에 유리 |
| **PWA + MSIX (Edge WebView)** | 웹과 동일 코드, 스토어 배포 가능 | “진짜 데스크톱” UX(트레이 등)는 제한 | 명세의 PWA 방향과 잘 맞음 |
| **Neutralino** | 가벼움 | 생태계 상대적 작음 | 소규모 앱용 대안 |

**권장(현재 스택 기준)**

1. **1차**: **Electron** 또는 **Tauri** 중 하나로 `dist` 로드 + 단일 실행 파일/설치형 배포.  
2. **경량·웹 일치 우선**: **PWA / WebView2 래퍼**는 스토어·업데이트 정책에 맞출 때 검토.

---

## 4. Cursor를 쓰는 개발 환경에서의 역할

Cursor는 **IDE**이며, Windows 데스크톱 빌드에 특화된 별도 “모드”는 없다. 다음을 **표준 워크플로**로 두면 된다.

- **동일 리포지토리**에서 `web` 개발(`npm run dev`)과 `desktop` 빌드를 스크립트로 연결.
- Cursor **터미널**: `npm run build`(web) → `desktop` 패키징 명령 순서를 `package.json` 루트 스크립트로 고정.
- **에이전트/채팅**: Electron `main`/`preload` 또는 Tauri `tauri.conf.json` 수정 시, 보안 규칙(CSP, `contextIsolation`)을 규칙 파일(`.cursor/rules`)에 한 줄씩 명시해 두면 회귀 방지에 유리.

---

## 5. 권장 모노레포 구조 (리소스 최대 활용)

리포지토리 루트를 `chronos-hub/`로 두고, **기존 `web/`는 그대로** 둔다.

```
chronos-hub/
├── web/                      # 기존 Vite 앱 (변경 최소)
├── desktop-electron/         # 예: Electron 셸 (신규)
│   ├── package.json
│   ├── electron-main.ts      # BrowserWindow + loadFile(loadURL)
│   └── resources/            # 아이콘 .ico
├── chronos-hub-specification.md
├── chronos-hub-implementation-plan.md
└── chronos-hub-windows-desktop-tech-spec.md  # 본 문서
```

**루트 `package.json` (선택)** 예시 개념:

- `"build:web": "npm run build --prefix web"`
- `"dist:win": "npm run build:web && npm run pack --prefix desktop-electron"`

---

## 6. Electron 기준 기술 명세 (요약 구현 스펙)

### 6.1 런타임

- **Electron**: LTS 채널 또는 최신 안정판(프로젝트 시작 시점 기준 고정).
- **렌더러**: ChronosHub `web/dist/index.html` 로드.
- **Node 통합**: 기본은 **렌더러에서 Node 비활성화**(`nodeIntegration: false`), **`contextIsolation: true`**, 필요 시 **`preload`**로만 제한된 API 노출.

### 6.2 창·UX

- 기본 크기: 대시보드 레이아웃에 맞는 최소 해상도(예: 1280×720) 권장.
- `minWidth` / `minHeight`로 과도한 축소 방지.
- (선택) 시스템 **다크/라이트**와 앱 테마 동기: `nativeTheme` 이벤트 → `web`에는 `postMessage` 또는 커스텀 프로토콜로 전달(Phase 2).

### 6.3 빌드·배포

- **electron-builder** 또는 **electron-forge**: Windows 타깃 `nsis`(설치형), `portable`(단일 폴더) 등.
- **코드 서명**: 배포 시 SmartScreen 완화를 위해 Authenticode 권장(인증서·CI 별도 명세).
- **업데이트**: `electron-updater` + 릴리스 채널(선택).

### 6.4 보안

- `webSecurity: true` 유지.
- 외부 네트워크(시각 동기화 API 등)는 기존 HTTPS URL 유지.
- `Content-Security-Policy`는 필요 시 `index.html` 또는 main에서 설정.

---

## 7. Tauri로 갈 경우 차이점 (한 페이지 요약)

- **프론트**: 동일하게 `web/dist`를 프론트엔드 디렉터리로 지정.
- **백엔드**: Rust로 `commands`만 최소 추가(파일 경로, 자동 실행 등).
- **WebView**: Windows에서는 **WebView2** 런타임 의존(대부분 OS에 포함).
- **빌드**: `tauri build`로 `.msi`/`.exe` 산출.

---

## 8. Windows 개발 사전 요구사항

| 구성요소 | 용도 |
| --- | --- |
| **Node.js LTS** | `web` 및 Electron 도구 |
| **Git** | Cursor와 동일 |
| **Visual Studio Build Tools** (일부 네이티브 모듈 시) | `windows-build-tools` 대체로 문서화 |
| **Rust + MSVC** (Tauri 선택 시) | `rustup`, Visual C++ Build Tools |
| **WebView2** | 런타임(Edge); Electron은 자체 Chromium 포함 |

---

## 9. 한계·비기능 요구

- **물리 mm UI**: 브라우저/WebView는 DPI 스케일링은 반영되나, “정확히 2mm”는 디스플레이마다 다름 → 현재 SVG 비율 설계가 실무적으로 적절함.
- **백그라운드 알림·집중 모드**: OS별 API는 셸에서만 가능 → Phase 2 이후 명세와 연동.
- **Microsoft Store**: MSIX 패키징·스토어 정책은 별도 체크리스트 필요.

---

## 10. 다음 액션 (구현 순서 제안)

1. `web`에 `base: './'` 적용 여부 검토 후 필요 시 반영.  
2. `desktop-electron/` 스캐폴딩 + 개발 모드에서 `localhost:5173` 로드, 프로덕션에서 `dist` 로드.  
3. `electron-builder`로 Windows 설치 패키지 1회 생성.  
4. (선택) 자동 실행·트레이·전역 단축키는 명세 Phase 2와 함께 추가.

---

## 11. 문서 이력

- 초안: Windows 전환 가능성·Cursor 개발 맥락·기존 `web` 리소스 최대 재사용 원칙 정리.
