import { useEffect, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Coins, Flame, Settings } from 'lucide-react'
import { ProgressBar } from '@/components/ProgressBar'
import type { Task } from '@/lib/store'
import { fmtPts } from '@/lib/store'

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function useNow(intervalMs = 20_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

interface HeaderProps {
  /** 页面大标题：精简模式下展示为超大标题字 */
  title?: string
  /** 日期行的角标（如年份选择器） */
  titleExtra?: ReactNode
  /** 副标题：精简模式下展示在大标题下方 */
  subtitle?: string
  points: number
  streak: number
  tasks: Task[]
  doneIds: string[]
  /** 精简模式：只有日期行（打卡页以外的标签） */
  compact?: boolean
  onOpenSettings: () => void
  /** 点击积分：打开积分明细 */
  onOpenPoints: () => void
}

export function Header({
  titleExtra,
  points,
  streak,
  tasks,
  doneIds,
  compact = false,
  onOpenSettings,
  onOpenPoints,
}: HeaderProps) {
  const now = useNow()
  const [pointsPulse, setPointsPulse] = useState(false)
  const [prevPoints, setPrevPoints] = useState(points)

  useEffect(() => {
    if (points !== prevPoints) {
      setPrevPoints(points)
      setPointsPulse(true)
      const t = setTimeout(() => setPointsPulse(false), 600)
      return () => clearTimeout(t)
    }
  }, [points, prevPoints])

  const minutesLeft = (23 - now.getHours()) * 60 + (59 - now.getMinutes())
  const leftText = `今日剩余 ${Math.floor(minutesLeft / 60)} 小时 ${minutesLeft % 60} 分`
  const dateText = `${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`
  const doneCount = doneIds.length
  const allDone = tasks.length > 0 && doneCount === tasks.length

  // 打卡页以外的标签：顶行只放通栏条（时间切换条或页面标题条，由各页传送/传入）
  if (compact) {
    return (
      <header className="pt-3 pb-1">
        <div id="header-extra" className="flex items-center">
          {titleExtra}
        </div>
      </header>
    )
  }

  return (
    <header className="pt-5 pb-2">
      {/* 打卡页顶行：日期 + 居中插槽（打卡页为空）+ 今日剩余 + 设置 */}
      <div className="relative flex items-center justify-between px-1 text-[15px] font-medium text-[hsl(var(--ink-soft))]">
        <span className="flex min-w-0 items-center gap-2">
          <span className="shrink-0">{dateText}</span>
        </span>
        <div
          id="header-extra"
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center"
        >
          {titleExtra}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-num">{leftText}</span>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="打开设置"
            className="ios-press-sm flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_1px_2px_hsl(var(--ink)/0.06)]"
          >
            <Settings className="h-[18px] w-[18px] text-[hsl(var(--ink))]" aria-hidden />
          </button>
        </div>
      </div>

      {/* 打卡页：紧凑统计行（积分 / 连续 / 今日完成）+ 带标签的日进度条 */}
      {(
        <div className="mt-3 rounded-[24px] bg-white px-4 py-3 shadow-[0_1px_2px_hsl(var(--ink)/0.06)]">
          <div className="flex items-center justify-between text-[14px] font-semibold">
            <button
              type="button"
              onClick={onOpenPoints}
              aria-label={`积分余额 ${points}，点击查看明细`}
              className="ios-press-sm -my-1 flex cursor-pointer items-center gap-1.5 rounded-full bg-[hsl(var(--lime))] px-3 py-1.5 font-bold text-[hsl(var(--lime-ink))]"
            >
              <Coins className="h-4 w-4" aria-hidden />
              <motion.span
                animate={pointsPulse ? { scale: [1, 1.25, 1] } : {}}
                transition={{ duration: 0.5, ease: [0.2, 1, 0.2, 1] }}
                className="font-num origin-left"
              >
                {fmtPts(points)}
              </motion.span>
            </button>
            <span className="flex items-center gap-1.5 text-[hsl(var(--ink))]">
              <Flame className="h-4 w-4 text-[hsl(var(--orange))]" aria-hidden />
              <span className="font-num">{streak}</span>
              <span className="font-normal text-[hsl(var(--ink-faint))]">天连续</span>
            </span>
            <span className="font-num text-[hsl(var(--ink-soft))]">
              今日完成 {doneCount}/{tasks.length}
            </span>
          </div>
          <ProgressBar
            value={tasks.length ? (doneCount / tasks.length) * 100 : 0}
            ariaLabel={`今日完成 ${doneCount}/${tasks.length}`}
            className="mt-2"
          />
        </div>
      )}

      <AnimatePresence>
        {!compact && allDone && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 text-center text-[14px] font-semibold text-[hsl(var(--green))]"
          >
            今日目标全部达成，干得漂亮
          </motion.p>
        )}
      </AnimatePresence>
    </header>
  )
}
