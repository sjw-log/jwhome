import type { ReactNode } from 'react'
import {
  BookMarked,
  CalendarDays,
  CalendarHeart,
  CheckCircle2,
  CheckSquare,
  Clock,
  CloudSun,
  Compass,
  NotebookPen,
  Quote,
  StickyNote,
} from 'lucide-react'
import type { WidgetSettings, WidgetSize, WidgetType } from '../types/desk'

export interface WidgetMeta {
  type: WidgetType
  name: string
  description: string
  category: '기본' | '생산성' | '라이프'
  icon: ReactNode
  supportedSizes: WidgetSize[]
  defaultSize: WidgetSize
  allowMultiple: boolean
  dataScope: 'shared' | 'instance'
  defaultSettings: WidgetSettings
}

export const WIDGET_REGISTRY: Record<WidgetType, WidgetMeta> = {
  search: {
    type: 'search',
    name: '빠른 검색 & 런처',
    description: '멀티 검색창과 폴더별 북마크 바로가기를 제공합니다.',
    category: '기본',
    icon: <Compass className="h-4 w-4" />,
    supportedSizes: ['M', 'L'],
    defaultSize: 'M',
    allowMultiple: true,
    dataScope: 'shared',
    defaultSettings: {},
  },
  dday: {
    type: 'dday',
    name: 'D-Day',
    description: '중요한 시험·일정·기념일까지 남은 날을 계산합니다.',
    category: '기본',
    icon: <CalendarHeart className="h-4 w-4" />,
    supportedSizes: ['S', 'M'],
    defaultSize: 'S',
    allowMultiple: false,
    dataScope: 'shared',
    defaultSettings: {},
  },
  notes: {
    type: 'notes',
    name: '메모장',
    description: '태그, 검색, 상단 고정 기능을 갖춘 아카이빙 노트입니다.',
    category: '기본',
    icon: <NotebookPen className="h-4 w-4" />,
    supportedSizes: ['M', 'L'],
    defaultSize: 'M',
    allowMultiple: false,
    dataScope: 'shared',
    defaultSettings: {},
  },
  todo: {
    type: 'todo',
    name: '오늘의 할 일',
    description: '날짜·시간·우선순위를 지정해 할 일을 관리합니다.',
    category: '기본',
    icon: <CheckSquare className="h-4 w-4" />,
    supportedSizes: ['S', 'M', 'L'],
    defaultSize: 'S',
    allowMultiple: false,
    dataScope: 'shared',
    defaultSettings: {},
  },
  projects: {
    type: 'projects',
    name: '작은 기록함',
    description: '직접 만든 작업물과 개인 기록을 모아봅니다.',
    category: '기본',
    icon: <BookMarked className="h-4 w-4" />,
    supportedSizes: ['S', 'M'],
    defaultSize: 'S',
    allowMultiple: false,
    dataScope: 'shared',
    defaultSettings: {},
  },
  clock: {
    type: 'clock',
    name: '디지털 시계',
    description: '12/24시간제와 날짜·요일을 깔끔하게 표시합니다.',
    category: '라이프',
    icon: <Clock className="h-4 w-4" />,
    supportedSizes: ['S', 'M'],
    defaultSize: 'S',
    allowMultiple: true,
    dataScope: 'instance',
    defaultSettings: { clock24h: true, clockStyle: 'clean' },
  },
  weather: {
    type: 'weather',
    name: '오늘의 날씨',
    description: '지정한 도시의 현재 기온과 날씨 상태를 보여줍니다.',
    category: '라이프',
    icon: <CloudSun className="h-4 w-4" />,
    supportedSizes: ['S', 'M'],
    defaultSize: 'S',
    allowMultiple: true,
    dataScope: 'instance',
    defaultSettings: { weatherCity: '서울' },
  },
  sticky: {
    type: 'sticky',
    name: '스티키 노트',
    description: '색상별 포스트잇으로 짧은 메모를 대시보드에 바로 붙입니다.',
    category: '생산성',
    icon: <StickyNote className="h-4 w-4" />,
    supportedSizes: ['S', 'M'],
    defaultSize: 'S',
    allowMultiple: true,
    dataScope: 'instance',
    defaultSettings: { stickyColor: 'butter' },
  },
  calendar: {
    type: 'calendar',
    name: '미니 캘린더',
    description: '월간 달력에서 D-Day와 할 일 일정을 한눈에 확인합니다.',
    category: '생산성',
    icon: <CalendarDays className="h-4 w-4" />,
    supportedSizes: ['S', 'M', 'L'],
    defaultSize: 'S',
    allowMultiple: false,
    dataScope: 'shared',
    defaultSettings: {},
  },
  habits: {
    type: 'habits',
    name: '습관 체크',
    description: '매일 반복하는 습관의 연속 달성 일수와 주간 현황을 기록합니다.',
    category: '생산성',
    icon: <CheckCircle2 className="h-4 w-4" />,
    supportedSizes: ['S', 'M'],
    defaultSize: 'S',
    allowMultiple: false,
    dataScope: 'shared',
    defaultSettings: {},
  },
  quote: {
    type: 'quote',
    name: '오늘의 문구',
    description: '마음에 드는 문장이나 나의 다짐을 카드에 띄워줍니다.',
    category: '라이프',
    icon: <Quote className="h-4 w-4" />,
    supportedSizes: ['S', 'M'],
    defaultSize: 'S',
    allowMultiple: true,
    dataScope: 'shared',
    defaultSettings: {},
  },
}

export const WIDGET_LIST = Object.values(WIDGET_REGISTRY)
