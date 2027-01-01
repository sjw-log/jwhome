import { useEffect, useState } from 'react'
import { ArchiveModal } from './components/ArchiveModal'
import { BentoCard } from './components/BentoCard'
import { CommandPalette } from './components/CommandPalette'
import { CustomizeDrawer } from './components/CustomizeDrawer'
import { HeaderBar } from './components/HeaderBar'
import { PlannerArea } from './components/planner/PlannerArea'
import { TopNav } from './components/planner/TopNav'
import { SettingsModal } from './components/SettingsModal'
import { WidgetLibraryModal } from './components/WidgetLibraryModal'
import { CalendarWidget } from './components/widgets/CalendarWidget'
import { ClockWidget } from './components/widgets/ClockWidget'
import { DDayWidget } from './components/widgets/DDayWidget'
import { HabitWidget } from './components/widgets/HabitWidget'
import { NotesWidget } from './components/widgets/NotesWidget'
import { ProjectsMiniWidget } from './components/widgets/ProjectsMiniWidget'
import { QuoteWidget } from './components/widgets/QuoteWidget'
import { SearchLauncherWidget } from './components/widgets/SearchLauncherWidget'
import { StickyNoteWidget } from './components/widgets/StickyNoteWidget'
import { TodoWidget } from './components/widgets/TodoWidget'
import { WeatherWidget } from './components/widgets/WeatherWidget'
import { useDeskStore } from './hooks/useDeskStore'
import { useRoute } from './hooks/useRoute'
import { plannerStore } from './planner/store'
import type { WidgetInstance } from './types/desk'

const GRID_GAP_CLASSES = {
  compact: 'gap-3',
  normal: 'gap-4',
  relaxed: 'gap-6',
} as const

export function App() {
  const {
    desk,
    storageWarning,
    backgroundImageUrl,
    setSearchEngine,
    updateProfile,
    updateSettings,
    updateAppearance,
    uploadBackground,
    clearBackgroundImage,
    addWidget,
    removeWidget,
    toggleWidgetVisible,
    setWidgetSize,
    updateWidget,
    updateWidgetSettings,
    moveWidget,
    reorderWidgets,
    applyLayoutPreset,
    saveWorkspaceProfile,
    loadWorkspaceProfile,
    deleteWorkspaceProfile,
    addBookmarkFolder,
    upsertBookmark,
    removeBookmark,
    reorderBookmarks,
    addTodo,
    updateTodo,
    toggleTodo,
    removeTodo,
    clearDoneTodos,
    upsertDDay,
    removeDDay,
    addNote,
    updateNote,
    removeNote,
    addSticky,
    updateSticky,
    removeSticky,
    addHabit,
    toggleHabitDate,
    removeHabit,
    addQuote,
    toggleQuoteFavorite,
    removeQuote,
    upsertProject,
    removeProject,
    exportJson,
    inspectImportJson,
    applyImportJson,
    resetToDefault,
  } = useDeskStore()

  const route = useRoute()

  useEffect(() => plannerStore.start(), [])

  const [isCustomizing, setIsCustomizing] = useState(false)
  const [customizeDrawerOpen, setCustomizeDrawerOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const sortedWidgets = [...desk.widgets].sort((a, b) => a.order - b.order)

  const renderWidgetBody = (widget: WidgetInstance) => {
    switch (widget.type) {
      case 'search':
        return (
          <SearchLauncherWidget
            searchEngine={desk.searchEngine}
            bookmarks={desk.content.bookmarks}
            bookmarkFolders={desk.content.bookmarkFolders}
            folderFilter={widget.settings.folderFilter}
            openLinksInNewTab={desk.settings.openLinksInNewTab}
            isCustomizing={isCustomizing}
            onSelectEngine={setSearchEngine}
            onAddFolder={addBookmarkFolder}
            onUpsertBookmark={upsertBookmark}
            onRemoveBookmark={removeBookmark}
            onReorderBookmarks={reorderBookmarks}
          />
        )
      case 'dday':
        return (
          <DDayWidget
            ddays={desk.content.ddays}
            onUpsert={upsertDDay}
            onRemove={removeDDay}
          />
        )
      case 'notes':
        return (
          <NotesWidget
            notes={desk.content.notes}
            onAddNote={addNote}
            onUpdateNote={updateNote}
            onRemoveNote={removeNote}
          />
        )
      case 'todo':
        return (
          <TodoWidget
            todos={desk.content.todos}
            onAdd={addTodo}
            onUpdate={updateTodo}
            onToggle={toggleTodo}
            onRemove={removeTodo}
            onClearDone={clearDoneTodos}
          />
        )
      case 'projects':
        return (
          <ProjectsMiniWidget
            projects={desk.content.projects}
            onOpenArchive={() => setArchiveOpen(true)}
          />
        )
      case 'clock':
        return (
          <ClockWidget
            use24h={widget.settings.clock24h ?? true}
            clockStyle={widget.settings.clockStyle ?? 'clean'}
            onToggle24h={() =>
              updateWidgetSettings(widget.id, { clock24h: !(widget.settings.clock24h ?? true) })
            }
          />
        )
      case 'weather':
        return (
          <WeatherWidget
            city={widget.settings.weatherCity ?? '서울'}
            onChangeCity={(city) => updateWidgetSettings(widget.id, { weatherCity: city })}
          />
        )
      case 'sticky':
        return (
          <StickyNoteWidget
            widgetId={widget.id}
            stickies={desk.content.stickies}
            mode={desk.appearance.mode}
            defaultColor={widget.settings.stickyColor ?? 'butter'}
            onAdd={addSticky}
            onUpdate={updateSticky}
            onRemove={removeSticky}
          />
        )
      case 'calendar':
        return <CalendarWidget ddays={desk.content.ddays} todos={desk.content.todos} />
      case 'habits':
        return (
          <HabitWidget
            habits={desk.content.habits}
            onAdd={addHabit}
            onToggleDate={toggleHabitDate}
            onRemove={removeHabit}
          />
        )
      case 'quote':
        return (
          <QuoteWidget
            quotes={desk.content.quotes}
            onAdd={addQuote}
            onToggleFavorite={toggleQuoteFavorite}
            onRemove={removeQuote}
          />
        )
    }
  }

  const toggleMode = () =>
    updateAppearance({ mode: desk.appearance.mode === 'light' ? 'dark' : 'light' })

  return (
    <div className="desk-backdrop overflow-x-hidden px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      {backgroundImageUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center transition-all duration-300"
          style={{
            backgroundImage: `url(${backgroundImageUrl})`,
            filter: `brightness(${desk.appearance.backgroundBrightness}%) blur(${desk.appearance.backgroundBlur}px)`,
            transform: desk.appearance.backgroundBlur > 0 ? 'scale(1.04)' : undefined,
          }}
        />
      )}

      <div className="relative z-10 mx-auto max-w-7xl">
        <TopNav route={route} mode={desk.appearance.mode} onToggleMode={toggleMode} />

        {route === 'home' ? (
          <>
            <HeaderBar
              profile={desk.profile}
              mode={desk.appearance.mode}
              isCustomizing={isCustomizing}
              onToggleMode={toggleMode}
              onToggleCustomizing={() => setIsCustomizing((prev) => !prev)}
              onOpenCustomizeDrawer={() => setCustomizeDrawerOpen(true)}
              onOpenWidgetLibrary={() => setLibraryOpen(true)}
              onUpdateProfile={updateProfile}
              onOpenCommand={() => setCommandOpen(true)}
              onOpenArchive={() => setArchiveOpen(true)}
              onOpenSettings={() => setSettingsOpen(true)}
            />

            {storageWarning && (
              <div
                className="mb-4 rounded-2xl border px-4 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--warm-soft)',
                  borderColor: 'var(--warm)',
                  color: 'var(--warm)',
                }}
              >
                저장 경고: {storageWarning}
              </div>
            )}

            {isCustomizing && (
              <div
                className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent)',
                }}
              >
                <span>
                  <strong>배치 편집 모드:</strong> 카드를 드래그하거나 ←/→ 버튼으로 위치를 옮기고, S/M/L 크기를 바꿔보세요.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLibraryOpen(true)}
                    className="rounded-lg border px-3 py-1 font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(var(--bg-card-rgb), 0.9)',
                      borderColor: 'var(--border-soft)',
                    }}
                  >
                    + 위젯 추가
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCustomizing(false)}
                    className="rounded-lg px-3 py-1 font-semibold cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                  >
                    편집 완료
                  </button>
                </div>
              </div>
            )}

            <main
              className={`grid grid-flow-row-dense grid-cols-1 md:grid-cols-2 lg:grid-cols-4 ${
                GRID_GAP_CLASSES[desk.appearance.gridGap]
              }`}
            >
              {sortedWidgets.map((widget, index) => (
                <BentoCard
                  key={widget.id}
                  widget={widget}
                  appearance={desk.appearance}
                  bookmarkFolders={desk.content.bookmarkFolders}
                  isCustomizing={isCustomizing}
                  canMovePrev={index > 0}
                  canMoveNext={index < sortedWidgets.length - 1}
                  isDragging={dragId === widget.id}
                  isDragOver={dragOverId === widget.id && dragId !== widget.id}
                  onDragStart={setDragId}
                  onDragOver={setDragOverId}
                  onDrop={(targetId) => {
                    if (dragId) reorderWidgets(dragId, targetId)
                    setDragId(null)
                    setDragOverId(null)
                  }}
                  onDragEnd={() => {
                    setDragId(null)
                    setDragOverId(null)
                  }}
                  onMove={moveWidget}
                  onSetSize={setWidgetSize}
                  onToggleVisible={toggleWidgetVisible}
                  onRemove={removeWidget}
                  onUpdateWidget={updateWidget}
                  onUpdateWidgetSettings={updateWidgetSettings}
                >
                  {renderWidgetBody(widget)}
                </BentoCard>
              ))}
            </main>

            <footer
              className="mt-8 flex flex-wrap items-center justify-between gap-2 text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <span>{desk.profile.deskTitle} · 개인용 브라우저 시작 페이지</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLibraryOpen(true)}
                  className="underline-offset-2 hover:underline cursor-pointer"
                >
                  위젯 라이브러리
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveOpen(true)}
                  className="underline-offset-2 hover:underline cursor-pointer"
                >
                  작은 기록함 보기
                </button>
              </div>
            </footer>
          </>
        ) : (
          <PlannerArea key={route} view={route} />
        )}
      </div>

      <CustomizeDrawer
        open={customizeDrawerOpen}
        appearance={desk.appearance}
        workspaceProfiles={desk.workspaceProfiles}
        onClose={() => setCustomizeDrawerOpen(false)}
        onUpdateAppearance={updateAppearance}
        onUploadBackground={uploadBackground}
        onClearBackground={clearBackgroundImage}
        onApplyPreset={applyLayoutPreset}
        onSaveProfile={saveWorkspaceProfile}
        onLoadProfile={loadWorkspaceProfile}
        onDeleteProfile={deleteWorkspaceProfile}
      />

      <WidgetLibraryModal
        open={libraryOpen}
        widgets={sortedWidgets}
        onClose={() => setLibraryOpen(false)}
        onAddWidget={addWidget}
        onToggleVisible={toggleWidgetVisible}
      />

      {commandOpen && (
        <CommandPalette
          open={commandOpen}
          bookmarks={desk.content.bookmarks}
          notes={desk.content.notes}
          todos={desk.content.todos}
          projects={desk.content.projects}
          profiles={desk.workspaceProfiles}
          openLinksInNewTab={desk.settings.openLinksInNewTab}
          onClose={() => setCommandOpen(false)}
          onLoadProfile={loadWorkspaceProfile}
          onToggleCustomizing={() => setIsCustomizing((prev) => !prev)}
          onOpenCustomizeDrawer={() => setCustomizeDrawerOpen(true)}
          onOpenWidgetLibrary={() => setLibraryOpen(true)}
          onOpenArchive={() => setArchiveOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onAddTodo={(text) => addTodo({ text, priority: 'medium' })}
          onToggleTodo={toggleTodo}
        />
      )}

      <ArchiveModal
        open={archiveOpen}
        profile={desk.profile}
        projects={desk.content.projects}
        onClose={() => setArchiveOpen(false)}
        onUpdateProfile={updateProfile}
        onUpsertProject={upsertProject}
        onRemoveProject={removeProject}
      />

      <SettingsModal
        open={settingsOpen}
        settings={desk.settings}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onExportJson={exportJson}
        onInspectImport={inspectImportJson}
        onApplyImport={applyImportJson}
        onReset={resetToDefault}
      />
    </div>
  )
}

export default App
