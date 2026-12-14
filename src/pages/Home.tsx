import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, MinusCircle, Trophy } from 'lucide-react'
import { BottomNav, type TabKey } from '@/components/BottomNav'
import { SettingsSheet } from '@/components/SettingsSheet'
import { PointLogSheet } from '@/components/PointLogSheet'
import { Header } from '@/sections/Header'
import { YearBadge } from '@/components/YearBadge'
import { HeaderTitleBar } from '@/components/HeaderTitleBar'
import { OsPanel } from '@/sections/OsPanel'
import { TaskList } from '@/sections/TaskList'
import { WeeklyVisionList } from '@/sections/WeeklyVisionList'
import { WishList } from '@/sections/WishList'
import { AssetsPanel } from '@/sections/AssetsPanel'
import { DiaryPanel } from '@/sections/DiaryPanel'
import { HistoryCalendar } from '@/sections/HistoryCalendar'
import {
  calcStreak,
  calcTotalEarned,
  isTaskDueOn,
  todayKey,
  todayPointStats,
  useCheckinStore,
} from '@/lib/store'
import { celebrateAll } from '@/lib/confetti'

/** 固定设计宽度：界面不随断点重排，只按屏幕宽度等比缩放 */
const DESIGN_WIDTH = 390

function useFixedStageScale(): number {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const update = () => setScale(Math.min(1, window.innerWidth / DESIGN_WIDTH))
    update()
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
    }
  }, [])
  return scale
}

export default function Home() {
  return <AuthedHome />
}

function AuthedHome() {
  const {
    state,
    replaceState,
    resetAll,
    resetSection,
    setLinkedBudget,
    settlePenalties,
    settleGoals,
    checkin,
    backfillCheckin,
    addTask,
    updateTask,
    removeTask,
    toggleVision,
    failVision,
    unfailVision,
    addVision,
    updateVision,
    removeVision,
    addWish,
    updateWish,
    removeWish,
    reorderWishes,
    setVision,
    setAntiVision,
    setOsYear,
    addDomain,
    addDomainTemplate,
    updateDomain,
    removeDomain,
    moveDomain,
    addSub,
    updateSub,
    removeSub,
    moveSub,
    renameFinanceModule,
    addBudget,
    updateBudget,
    setBudgetAmount,
    removeBudget,
    setTotalBudget,
    addBudgetMoney,
    setBudgetConfirmed,
    addIncome,
    updateIncome,
    removeIncome,
    addExpense,
    updateExpense,
    removeExpense,
    addSaving,
    updateSaving,
    removeSaving,
    addDiary,
    updateDiary,
    removeDiary,
  } = useCheckinStore()

  const [tab, setTab] = useState<TabKey>('os')
  const [showPointLog, setShowPointLog] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showYearBadge, setShowYearBadge] = useState(false)
  const scale = useFixedStageScale()

  const { earned, lost } = todayPointStats(state)
  const totalEarned = calcTotalEarned(state)
  const streak = calcStreak(state)
  const today = todayKey()

  // 结算漏打卡扣分 + 目标奖励（每天首次进入时）
  useEffect(() => {
    settlePenalties()
    settleGoals()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 首次达成周愿景时炸烟花
  const prevVisionsRef = useRef(state.visions)
  useEffect(() => {
    const prev = prevVisionsRef.current
    const nowDone = state.visions.filter((v) => v.doneAt && !prev.find((p) => p.id === v.id && p.doneAt))
    if (nowDone.length > 0) {
      celebrateAll()
    }
    prevVisionsRef.current = state.visions
  }, [state.visions])

  return (
    <div className="min-h-lvh bg-[hsl(var(--paper))] text-[hsl(var(--ink))]">
      <div
        className="relative mx-auto flex min-h-lvh flex-col overflow-hidden"
        style={{ width: DESIGN_WIDTH, maxWidth: '100vw' }}
      >
        {/* 背景层 */}
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden />

        <Header
          points={state.points}
          earned={earned}
          lost={lost}
          streak={streak}
          totalEarned={totalEarned}
          onOpenPointLog={() => setShowPointLog(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenYearBadge={() => setShowYearBadge(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 pb-28 pt-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {tab === 'os' && (
                <OsPanel
                  domains={state.domains}
                  visions={state.visions}
                  points={state.points}
                  onAddDomain={addDomain}
                  onAddDomainTemplate={addDomainTemplate}
                  onUpdateDomain={updateDomain}
                  onRemoveDomain={removeDomain}
                  onMoveDomain={moveDomain}
                  onAddSub={addSub}
                  onUpdateSub={updateSub}
                  onRemoveSub={removeSub}
                  onMoveSub={moveSub}
                />
              )}
              {tab === 'tasks' && (
                <TaskList
                  tasks={state.tasks}
                  checkins={state.checkins}
                  today={today}
                  onCheckin={checkin}
                  onBackfill={backfillCheckin}
                  onAddTask={addTask}
                  onUpdateTask={updateTask}
                  onRemoveTask={removeTask}
                />
              )}
              {tab === 'visions' && (
                <WeeklyVisionList
                  visions={state.visions}
                  onToggle={toggleVision}
                  onFail={failVision}
                  onUnfail={unfailVision}
                  onAdd={addVision}
                  onUpdate={updateVision}
                  onRemove={removeVision}
                />
              )}
              {tab === 'wishes' && (
                <WishList
                  wishes={state.wishes}
                  points={state.points}
                  onRedeem={(wish) => {
                    removeWish(wish.id)
                  }}
                  onAdd={addWish}
                  onUpdate={updateWish}
                  onRemove={removeWish}
                  onReorder={reorderWishes}
                />
              )}
              {tab === 'assets' && (
                <AssetsPanel
                  state={state}
                  onRenameModule={renameFinanceModule}
                  onAddBudget={addBudget}
                  onUpdateBudget={updateBudget}
                  onSetBudgetAmount={setBudgetAmount}
                  onRemoveBudget={removeBudget}
                  onSetTotalBudget={setTotalBudget}
                  onAddBudgetMoney={addBudgetMoney}
                  onSetBudgetConfirmed={setBudgetConfirmed}
                  onAddIncome={addIncome}
                  onUpdateIncome={updateIncome}
                  onRemoveIncome={removeIncome}
                  onAddExpense={addExpense}
                  onUpdateExpense={updateExpense}
                  onRemoveExpense={removeExpense}
                  onAddSaving={addSaving}
                  onUpdateSaving={updateSaving}
                  onRemoveSaving={removeSaving}
                  onSetLinkedBudget={setLinkedBudget}
                />
              )}
              {tab === 'diary' && (
                <DiaryPanel
                  diaries={state.diaries}
                  onAdd={addDiary}
                  onUpdate={updateDiary}
                  onRemove={removeDiary}
                />
              )}
              {tab === 'history' && (
                <HistoryCalendar
                  checkins={state.checkins}
                  tasks={state.tasks}
                  onBackfill={backfillCheckin}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <BottomNav tab={tab} onChange={setTab} />

        {/* 弹层 */}
        {createPortal(
          <>
            <PointLogSheet
              open={showPointLog}
              onClose={() => setShowPointLog(false)}
              logs={state.pointLogs}
            />
            <SettingsSheet
              open={showSettings}
              onClose={() => setShowSettings(false)}
              onResetAll={resetAll}
              onResetSection={resetSection}
              state={state}
              replaceState={replaceState}
            />
            <YearBadge
              open={showYearBadge}
              onClose={() => setShowYearBadge(false)}
              year={state.osYear}
              onChange={setOsYear}
            />
          </>,
          document.body,
        )}
      </div>
    </div>
  )
}
