import type {
  AppearanceSettings,
  ColorPaletteId,
  DeskData,
  FontFamilyId,
  SearchEngineId,
  StickyColorId,
  WidgetInstance,
  WorkspaceProfile,
} from '../types/desk'

export const PALETTE_OPTIONS: {
  id: ColorPaletteId
  label: string
  swatch: string
  accent: string
}[] = [
  { id: 'beige', label: '베이지', swatch: '#f5f1e8', accent: '#55745c' },
  { id: 'sage', label: '세이지 그린', swatch: '#e8efe6', accent: '#3f6a4c' },
  { id: 'bluegray', label: '블루 그레이', swatch: '#eaeff4', accent: '#4e6c87' },
  { id: 'brown', label: '웜 브라운', swatch: '#efe7de', accent: '#8c5a3c' },
  { id: 'charcoal', label: '차콜', swatch: '#e9eaec', accent: '#4b5563' },
]

export const FONT_OPTIONS: { id: FontFamilyId; label: string; sample: string }[] = [
  { id: 'pretendard', label: 'Pretendard (기본)', sample: '깔끔하고 단정한 현대적 고딕' },
  { id: 'notosans', label: 'Noto Sans KR', sample: '안정적인 표준 웹 고딕' },
  { id: 'batang', label: '고운 바탕', sample: '따뜻하고 차분한 책 느낌 명조' },
  { id: 'mono', label: 'JetBrains Mono', sample: '정갈한 개발자용 고정폭 글꼴' },
]

export const STICKY_COLORS: Record<
  StickyColorId,
  { label: string; bg: string; darkBg: string; border: string; darkBorder: string }
> = {
  butter: {
    label: '버터',
    bg: '#fdf6d8',
    darkBg: '#3c3622',
    border: '#eadca4',
    darkBorder: '#574e31',
  },
  sage: {
    label: '세이지',
    bg: '#e6f0e6',
    darkBg: '#253528',
    border: '#c7dbc7',
    darkBorder: '#39523d',
  },
  peach: {
    label: '피치',
    bg: '#fbe9de',
    darkBg: '#3c2a22',
    border: '#ebc9b5',
    darkBorder: '#573d31',
  },
  lavender: {
    label: '라벤더',
    bg: '#eeeaf8',
    darkBg: '#2e2a3b',
    border: '#d3cbe8',
    darkBorder: '#47405c',
  },
  cloud: {
    label: '클라우드',
    bg: '#e8f0f6',
    darkBg: '#232f39',
    border: '#c6d8e6',
    darkBorder: '#354857',
  },
}

export const SEARCH_ENGINES: Record<
  SearchEngineId,
  { label: string; placeholder: string; buildUrl: (query: string) => string }
> = {
  google: {
    label: 'Google',
    placeholder: 'Google에서 검색하기...',
    buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  },
  naver: {
    label: 'Naver',
    placeholder: 'Naver에서 검색하기...',
    buildUrl: (q) => `https://search.naver.com/search.naver?query=${encodeURIComponent(q)}`,
  },
  youtube: {
    label: 'YouTube',
    placeholder: 'YouTube 영상 검색...',
    buildUrl: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  },
  github: {
    label: 'GitHub',
    placeholder: 'GitHub 저장소/코드 검색...',
    buildUrl: (q) => `https://github.com/search?q=${encodeURIComponent(q)}`,
  },
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  mode: 'light',
  palette: 'beige',
  customAccent: '',
  font: 'pretendard',
  cardOpacity: 96,
  cardStyle: 'solid',
  radiusStyle: 'round',
  gridGap: 'normal',
  backgroundImageId: null,
  backgroundBrightness: 100,
  backgroundBlur: 0,
}

export const DEFAULT_WIDGETS: WidgetInstance[] = [
  { id: 'w-search', type: 'search', title: '빠른 검색 & 런처', visible: true, size: 'M', order: 0, settings: {} },
  { id: 'w-dday', type: 'dday', title: 'D-Day', visible: true, size: 'S', order: 1, settings: {} },
  { id: 'w-weather', type: 'weather', title: '오늘의 날씨', visible: true, size: 'S', order: 2, settings: { weatherCity: '서울' } },
  { id: 'w-notes', type: 'notes', title: '메모장', visible: true, size: 'M', order: 3, settings: {} },
  { id: 'w-todo', type: 'todo', title: '오늘의 할 일', visible: true, size: 'S', order: 4, settings: {} },
  { id: 'w-projects', type: 'projects', title: '작은 기록함', visible: true, size: 'S', order: 5, settings: {} },
]

export const LAYOUT_PRESETS: {
  id: 'default' | 'minimal' | 'memo'
  label: string
  description: string
  widgets: WidgetInstance[]
}[] = [
  {
    id: 'default',
    label: '기본형',
    description: '검색, D-Day, 날씨, 메모, 할 일, 기록함 균형 배치',
    widgets: DEFAULT_WIDGETS,
  },
  {
    id: 'minimal',
    label: '미니멀형',
    description: '시계, 빠른 검색, 오늘의 할 일만 남긴 깔끔한 화면',
    widgets: [
      { id: 'w-clock', type: 'clock', title: '디지털 시계', visible: true, size: 'S', order: 0, settings: { clock24h: true, clockStyle: 'clean' } },
      { id: 'w-search', type: 'search', title: '빠른 검색 & 런처', visible: true, size: 'M', order: 1, settings: {} },
      { id: 'w-todo', type: 'todo', title: '오늘의 할 일', visible: true, size: 'S', order: 2, settings: {} },
    ],
  },
  {
    id: 'memo',
    label: '메모형',
    description: '메모장, 스티키 노트, 캘린더, 기록함 중심 구성',
    widgets: [
      { id: 'w-search', type: 'search', title: '빠른 검색 & 런처', visible: true, size: 'M', order: 0, settings: {} },
      { id: 'w-calendar', type: 'calendar', title: '미니 캘린더', visible: true, size: 'S', order: 1, settings: {} },
      { id: 'w-sticky', type: 'sticky', title: '스티키 노트', visible: true, size: 'S', order: 2, settings: { stickyColor: 'butter' } },
      { id: 'w-notes', type: 'notes', title: '메모장', visible: true, size: 'M', order: 3, settings: {} },
      { id: 'w-todo', type: 'todo', title: '오늘의 할 일', visible: true, size: 'S', order: 4, settings: {} },
      { id: 'w-projects', type: 'projects', title: '작은 기록함', visible: true, size: 'S', order: 5, settings: {} },
    ],
  },
]

export const BUILT_IN_PROFILES: WorkspaceProfile[] = [
  {
    id: 'profile-morning',
    name: 'Morning',
    description: '따뜻한 베이지 배경 + 기본 작업실 구성',
    builtIn: true,
    appearance: { ...DEFAULT_APPEARANCE, mode: 'light', palette: 'beige' },
    widgets: LAYOUT_PRESETS[0].widgets,
  },
  {
    id: 'profile-forest',
    name: 'Forest',
    description: '세이지 그린 테마 + 미니멀 집중 구성',
    builtIn: true,
    appearance: { ...DEFAULT_APPEARANCE, mode: 'light', palette: 'sage' },
    widgets: LAYOUT_PRESETS[1].widgets,
  },
  {
    id: 'profile-night',
    name: 'Night',
    description: '차분한 다크 모드 + 메모·일정 중심 구성',
    builtIn: true,
    appearance: { ...DEFAULT_APPEARANCE, mode: 'dark', palette: 'brown' },
    widgets: LAYOUT_PRESETS[2].widgets,
  },
]

export const DEFAULT_DESK_DATA: DeskData = {
  schemaVersion: 2,
  searchEngine: 'google',
  profile: {
    deskTitle: "JW's Desk",
    greeting: '오늘도 차분하게, 내 속도대로 한 걸음씩',
    bio: '일상에서 매일 켜두는 나만의 시작 페이지이자, 소소하게 만든 것들을 모아두는 공간입니다.',
  },
  settings: {
    openLinksInNewTab: true,
  },
  appearance: DEFAULT_APPEARANCE,
  widgets: DEFAULT_WIDGETS,
  workspaceProfiles: BUILT_IN_PROFILES,
  content: {
    bookmarkFolders: ['검색', '생활', '개발', '기록', '도구'],
    bookmarks: [
      { id: 'bm-1', label: 'Google', url: 'https://www.google.com', folder: '검색', icon: '🔍', favorite: true, order: 0 },
      { id: 'bm-2', label: 'Naver', url: 'https://www.naver.com', folder: '생활', icon: '🌿', favorite: true, order: 1 },
      { id: 'bm-3', label: 'GitHub', url: 'https://github.com', folder: '개발', icon: '💻', favorite: true, order: 2 },
      { id: 'bm-4', label: 'YouTube', url: 'https://www.youtube.com', folder: '생활', icon: '▶️', favorite: false, order: 3 },
      { id: 'bm-5', label: 'Notion', url: 'https://www.notion.so', folder: '기록', icon: '📝', favorite: false, order: 4 },
      { id: 'bm-6', label: 'ChatGPT', url: 'https://chatgpt.com', folder: '도구', icon: '✨', favorite: false, order: 5 },
    ],
    todos: [
      { id: 'td-1', text: '상단 [꾸미기]로 테마·글꼴·배경 내 취향대로 맞춰보기', done: false, priority: 'medium', createdAt: 1 },
      { id: 'td-2', text: '[위젯 추가]에서 날씨·캘린더·습관 체크 구경하기', done: false, priority: 'low', createdAt: 2 },
      { id: 'td-3', text: 'Ctrl + K 눌러서 통합 검색 써보기', done: true, priority: 'low', createdAt: 3 },
    ],
    ddays: [
      { id: 'dd-1', title: '올해 마무리', date: '2026-12-31', emoji: '🌿', category: '일상' },
      { id: 'dd-2', title: '새해 첫날', date: '2027-01-01', emoji: '☀️', category: '목표' },
    ],
    notes: [
      {
        id: 'nt-1',
        title: '작업실 메모',
        content:
          '여기는 브라우저를 켤 때마다 바로 적어두는 메모장이에요.\n\n• 중요한 메모는 압정(Pin) 버튼으로 상단에 고정할 수 있어요.\n• 태그를 달아두고 제목/내용으로 빠르게 검색해 보세요.\n• 위젯 추가에서 포스트잇용 스티키 노트도 별도로 붙일 수 있어요.',
        tags: ['안내', '작업실'],
        pinned: true,
        updatedAt: Date.now(),
      },
    ],
    stickies: [
      {
        id: 'st-1',
        widgetId: 'w-sticky',
        content: '물 한 잔 마시고 스트레칭하기 ☕',
        color: 'butter',
        updatedAt: Date.now(),
      },
    ],
    habits: [
      { id: 'hb-1', title: '물 1L 마시기', emoji: '💧', completedDates: [], createdAt: 1 },
      { id: 'hb-2', title: '산책 / 스트레칭 20분', emoji: '🌿', completedDates: [], createdAt: 2 },
    ],
    quotes: [
      { id: 'qt-1', text: '작은 꾸준함이 결국 가장 큰 차이를 만든다.', author: 'JW 노트', favorite: true },
      { id: 'qt-2', text: '천천히 가더라도 멈추지 않는 사람이 결국 도착한다.', author: '공자', favorite: false },
      { id: 'qt-3', text: '단순함은 궁극의 정교함이다.', author: '레오나르도 다 빈치', favorite: false },
    ],
    projects: [
      {
        id: 'pj-1',
        title: "JW's Desk",
        year: '2026',
        date: '2026-12-01',
        summary:
          '브라우저 시작 페이지로 매일 사용하기 위해 직접 설계하고 만든 따뜻한 톤의 개인용 벤토 대시보드입니다.',
        tags: ['React', 'TypeScript', 'Tailwind CSS', 'IndexedDB'],
        highlights: [
          '위젯 레지스트리 기반 동적 위젯 추가·삭제·숨김 및 드래그 앤 드롭 배치',
          '5가지 색상 팔레트, 라이트/다크 모드, IndexedDB 배경 이미지, 작업실 프로필 저장',
          'Ctrl+K 통합 검색 및 범위별 JSON 백업/병합 복원 지원',
        ],
      },
    ],
  },
}
