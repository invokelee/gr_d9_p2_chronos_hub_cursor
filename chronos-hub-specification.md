## 🎨 1. 브랜드 네이밍 및 SEO/AEO 전략

글로벌 시장과 AI 검색 엔진(Perplexity, ChatGPT 등)에서 '시간 관리'와 '미니멀 라이프' 키워드를 선점할 수 있는 이름을 제안합니다.

| 제안 명칭 | 특징 및 SEO/AEO 전략 | 추천 태그라인 |
| --- | --- | --- |
| **ChronosHub** | '시간(Chronos)'과 '중심(Hub)'의 합성어. 권위 있는 시간 관리 도구로 인식됨. | Your minimalist command center for time. |
| **VibeTick** | 'Vibe(분위기)'와 'Tick(시계 소리)'의 결합. 감성적인 스킨 변경 기능을 강조함. | Time with a touch of your style. |
| **MonoPlan** | 'Minimalist'와 'Plan'의 결합. 단순함(Mono) 속의 계획성을 강조. | Simple time, Smarter planning. |

* **최종 추천**: **ChronosHub** — 'Chronos'라는 고전적 단어가 AI 기반 답변(AEO)에서 신뢰도를 높이며, 'Hub'가 다기능(시계+달력+할 일)을 잘 표현합니다.

---

## 🔍 2. 유사 앱 Top 5 비교 분석

| 앱 명칭 | 주요 강점 | 한계점 | ChronosHub의 차별점 |
| --- | --- | --- | --- |
| **CleanShot X (Dashboard)** | 미니멀한 UI, 바탕화면 위젯 최적화 | Mac 전용, 달력 기능 부재 | **멀티 플랫폼(웹/모바일) 지원** |
| **Google Calendar** | 강력한 일정 연동, 범용성 | 시각적 감성(시계 스킨) 부족 | **감성적인 스킨 및 아날로그 모드** |
| **Notion (Calendar)** | 할 일 목록과의 완벽한 통합 | 앱이 무겁고 로딩 속도가 느림 | **가볍고 빠른 Zero-touch UI** |
| **MD Clock** | 압도적인 시계 스킨 디자인 | 일정 관리 기능이 매우 빈약함 | **강력한 To-Do 및 일정 마킹** |
| **Tide** | 집중(뽀모도로) 기능 연동 | 시계/달력보다 명상/소리에 집중 | **직관적인 데스크 대시보드 구성** |

---

## 🚀 3. 앱 핵심 기능 및 제안 요건

### 사용자 요청 사항 반영

* **Adaptive Dual Layout**: 좌측 시계(Analog/Digital), 우측 달력의 황금 비율 유지.
* **Responsive Scaling**: 화면 크기에 따라 일정한 $Ratio$를 유지하며 크기 조절.
* **Theme Engine**: 다크/라이트 모드 및 커스텀 스킨 시스템.
* **Smart Calendar**: 오늘 날짜 자동 마킹 및 날짜별 To-Do 입력/마킹.
* **Timezone 설정**: 사용자가 표시·달력·To-Do 기준 **IANA 타임존**을 선택. **기본값은 `Asia/Seoul`**. 설정은 로컬 저장(persist)하며, “오늘” 마킹·날짜 경계·Digital 시계 표기 모두 이 타임존을 따른다.

### 전문가 추가 제안 기능 (Competitive Edge)

1. **AI Schedule Summary**: 당일 등록된 To-Do 리스트를 AI가 분석하여 "오늘의 가장 중요한 업무 3가지"를 요약 브리핑.
2. **Focus Mode Integration**: 시계 영역을 클릭하면 즉시 '뽀모도로 타이머'로 전환되어 집중 시간 기록.
3. **Cross-Device Sync**: Vercel 배포를 통한 웹 버전과 PWA(모바일) 간의 실시간 일정 동기화.
4. **시각 동기화(NTP 연동 검토)**: 로컬 OS 시계 오차를 완화하기 위한 **권장 타임 소스·플랫폼별 구현**은 아래 §4-3)을 따른다. (브라우저 단독에서는 **원시 NTP(UDP 123)** 접근이 불가하므로, 웹/PWA는 **HTTP 기반 시각 보정**을 1차안으로 한다.)

---

## 🛠️ 4. 기술 명세서: ChronosHub (v1.0)

### 1) 기술 스택 (Standard Stack)

* **Frontend**: React 18, TypeScript, Vite 5
* **Styling**: Tailwind CSS (애니메이션 효과용 Framer Motion 포함)
* **State**: Zustand (시계 모드, 스킨, **타임존 IANA ID**, 시각 오프셋 보정값 관리)
* **UI Components**: shadcn/ui (Calendar 및 Popover 컴포넌트 활용)
* **Deployment**: Vercel (CI/CD 자동화)

### 2) 핵심 구현 로직 (Internal Logic)

* **시간 정밀도**: `requestAnimationFrame` 또는 `setInterval`을 이용한 밀리초 단위 동기화.
* **반응형 수식**: 부모 컨테이너 너비($W$)에 따른 시계 크기($S$) 계산:

$$S = W \times \text{ScaleFactor} \quad (\text{단, 가로:세로 비율 } 16:9 \text{ 유지})$$

### 3) 타임존 및 시각 동기화 (Timezone / NTP 검토)

#### 타임존 (Timezone)

* **식별자**: [IANA Time Zone Database](https://www.iana.org/time-zones) 이름(예: `Asia/Seoul`, `America/New_York`). UI는 검색 가능한 콤보/Select; 후보 목록은 `Intl.supportedValuesOf('timeZone')`(지원 브라우저) 또는 큐레이션 목록 + 수동 입력 fallback.
* **기본값**: **`Asia/Seoul`**. 최초 실행·저장값 없을 때 적용.
* **적용 범위**: Digital/Analog 표시, 달력의 “오늘” 및 월 경계, 날짜별 To-Do 키(`YYYY-MM-DD`는 **해당 타임존의 로컬 캘린더 날짜** 기준).
* **구현 권장**: `Intl.DateTimeFormat` + `timeZone` 옵션, 또는 `Temporal`(지원 시) / `@formatjs/intl-datetimeformat` / `date-fns-tz` 등으로 **표시·파싱 일관성** 유지. 서버 연동 시(동기화)에는 UTC 저장 + IANA 표시가 원칙.

#### NTP 및 “정확한 시각” — 플랫폼별 검토

| 방식 | 설명 | ChronosHub 적합성 |
| --- | --- | --- |
| **OS 로컬 시계** | `Date.now()`는 항상 OS가 제공하는 에포크 ms | 별도 동기화 없이도 동작; **BIOS/OS 시각이 틀리면 앱도 틀림**. |
| **브라우저에서 원시 NTP** | UDP 123, SNTP 패킷 직접 송수신 | **일반 웹/PWA에서는 불가**(보안·소켓 제약). |
| **HTTP 시각 보정 (권장: 웹 v1)** | 신뢰 가능한 **HTTPS** 엔드포인트(자체 Vercel Serverless, 공개 World Time API 등)로 `Date` 헤더 또는 JSON의 서버 시각을 받아, 왕복 지연(RTT) 보정 후 **클라이언트 대비 오프셋(ms)** 산출 | 구현 가능; **NTP와 동등한 프로토콜은 아니나** 사용자 체감 오차 완화에 충분한 경우가 많음. |
| **백엔드가 NTP/chrony와 동기화된 시각 반환** | 서버가 OS `chronyd`/`ntpd` 등과 동기화된 상태에서 API로 시각 전달 | 웹 클라이언트가 **사실상 NTP에 준하는 기준**을 간접 이용. |
| **데스크탑 네이티브 쉘 (Electron/Tauri)** | OS API 또는 네이티브 모듈로 SNTP/NTP | **진짜 NTP 연동**이 필요할 때 후보; 웹 단독 명세와는 별 트랙으로 빌드·권한 관리. |

**권장 정책 (v1.0)**

1. **기본**: OS 시각 + 사용자 선택 **타임존**만으로 동작(가볍고 예측 가능).
2. **선택 기능 “시각 맞춤” (토글)**: 앱 시작 시 및 주기적(예: 6~24시간)으로 HTTPS 시각 API 1회 호출 → `offsetMs = serverTime - localReceivedTime`(RTT/2 보정 선택)을 Zustand에 저장 → 시계 표시 시 `performance.now()` 기반 보간 + `offsetMs` 반영.
3. **한계 고지**: 웹은 **네트워크·API 가용성**에 의존; 금융/법적 증빙 수준의 시각은 목표로 하지 않음.
4. **PWA/오프라인**: 마지막 성공 오프셋만 사용하거나, 오프라인 시 OS 시각으로 폴백.

### 4) 파일 및 폴더 구조 (Feature-based)

```
src/
├── features/
│   ├── clock/           # Analog/Digital 모드 및 스킨 로직
│   ├── calendar/        # 일정 마킹 및 To-Do 입출력
│   ├── dashboard/       # 레이아웃 구성 및 비율 조절
│   └── settings/        # 타임존(기본 Asia/Seoul), 시각 맞춤(HTTP 보정) 토글
├── stores/              # useAppStore (Theme, Model, timeZoneId, timeOffsetMs)
└── components/ui/       # shadcn 기반 공통 컴포넌트

```
