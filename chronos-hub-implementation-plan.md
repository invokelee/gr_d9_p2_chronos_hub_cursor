# ChronosHub 구현계획서 (v1.0)

**근거 문서**: [chronos-hub-specification.md](./chronos-hub-specification.md)  
**제품명**: ChronosHub — *Your minimalist command center for time.*  
**저장소 내 앱 경로**: `web/` (Vite + React 18 + TypeScript)

---

## 1. 목표 및 범위

| 구분 | 내용 |
| --- | --- |
| **문제** | 시계·달력·할 일이 한 화면에 미니멀하게 모이지 않거나, 플랫폼이 제한되는 경우가 많음. |
| **해결** | 좌측 시계(Analog/Digital) + 우측 스마트 달력·To-Do를 **황금비에 가까운 비율**로 유지하는 대시보드. |
| **MVP 완료 기준** | 타임존(기본 `Asia/Seoul`)·테마·듀얼 레이아웃·반응형 시계 크기·날짜별 To-Do·선택적 HTTP 시각 보정이 동작. |

---

## 2. 단계별 로드맵

### Phase 0 — 골격

- Vite 5 + React 18 + TypeScript, Tailwind CSS, 경로 별칭 `@/`.
- Zustand + `persist` (middleware), Framer Motion(필요 구간만).
- shadcn/ui: Button, Card, Calendar, Popover, Input, Switch, Select(또는 Combobox) 등 필요 최소 세트.

### Phase 1 — MVP (현재 구현 우선순위)

| 기능 | 구현 요지 |
| --- | --- |
| **Adaptive Dual Layout** | `features/dashboard`: Grid/Flex + `aspect-ratio`로 좌 시계·우 달력. |
| **Responsive Scaling** | `ResizeObserver`로 컨테이너 너비 \(W\) 측정, \(S = W \times \text{ScaleFactor}\), 시계 패널 **16:9** 유지(명세 §4-2). |
| **Theme Engine** | Zustand: `light` / `dark`, `class` on `document.documentElement`. |
| **Smart Calendar** | 월 뷰 + 오늘 하이라이트(선택 타임존), 날짜별 To-Do CRUD, `YYYY-MM-DD`는 해당 타임존 로컬 날짜. |
| **Timezone** | IANA ID 저장, 기본 `Asia/Seoul`, `Intl` / `date-fns-tz`로 표시·경계 일관성. |
| **시각 맞춤 (HTTP)** | 토글 시 HTTPS 시각 소스로 오프셋 산출, `timeOffsetMs` + `performance.now()` 보간(명세 §4-3). |

### Phase 2 이후 (명세 Competitive Edge)

- Focus Mode (뽀모도로), AI Schedule Summary, Cross-Device Sync, PWA/Vercel, (선택) Electron/Tauri.

---

## 3. 기술 스택

명세 §4-1과 동일: React 18, TypeScript, Vite 5, Tailwind, Framer Motion, Zustand, shadcn/ui, Vercel(배포 시).

---

## 4. 디렉터리 구조 (목표)

```
web/src/
├── features/
│   ├── clock/
│   ├── calendar/
│   ├── dashboard/
│   └── settings/
├── stores/
├── components/ui/
├── lib/
└── App.tsx
```

---

## 5. 데이터 모델 (로컬)

- `TodoItem`: `id`, `date` (YYYY-MM-DD in selected IANA zone), `title`, `done`, `createdAt`.
- `timeZoneId`: string, default `Asia/Seoul`.
- `timeSyncEnabled`, `timeOffsetMs`, `lastSyncAt` (HTTP 시각 보정용).

---

## 6. 리스크

- **16:9 vs 달력 세로 공간**: 시계 영역에만 16:9 적용하고 달력은 스크롤 가능하게 분리.
- **브라우저 NTP 불가**: 웹은 HTTP 보정만 명세상 1차안; 한계는 UI에 간단 고지.

---

## 7. 산출물

- 구현 코드: `web/` (Vite 앱)
- 로컬 실행: `cd web && npm install && npm run dev`
- 빌드: `npm run build`

---

*본 문서는 명세 변경 시 함께 갱신한다.*
