import { motion } from 'framer-motion'
import { CalendarCheck2, Gift, NotebookPen, Target, Wallet } from 'lucide-react'

export type TabKey = 'os' | 'tasks' | 'assets' | 'diary' | 'wishes'

interface BottomNavProps {
  tab: TabKey
  onChange: (tab: TabKey) => void
  /** 固定画布缩放；传入后导航条按同一比例缩放并居中 */
  scale?: number
  designWidth?: number
}

const TABS: { key: TabKey; label: string; icon: typeof Gift }[] = [
  { key: 'tasks', label: '打卡', icon: CalendarCheck2 },
  { key: 'os', label: 'OS', icon: Target },
  { key: 'assets', label: '财产', icon: Wallet },
  { key: 'diary', label: '日记', icon: NotebookPen },
  { key: 'wishes', label: '心愿', icon: Gift },
]

/** iOS Health-style floating tab bar */
export function BottomNav({ tab, onChange, scale = 1, designWidth }: BottomNavProps) {
  const fixedStyle = designWidth
    ? {
        width: designWidth,
        left: `calc(50vw - ${(designWidth * scale) / 2}px)`,
        transform: `scale(${scale})`,
        transformOrigin: 'bottom left',
      }
    : undefined

  return (
    <nav
      style={fixedStyle}
      className={`fixed bottom-0 z-40 flex justify-center pb-[calc(env(safe-area-inset-bottom)+16px)] ${
        designWidth ? '' : 'inset-x-0'
      }`}
      aria-label="主导航"
    >
      <div className="flex gap-1 rounded-full bg-[hsl(var(--bar))] p-1.5 shadow-[0_8px_28px_hsl(var(--ink)/0.22)]">
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = tab === key
          return (
            <motion.button
              key={key}
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              onClick={() => onChange(key)}
              aria-label={label}
              aria-pressed={active}
              className={`relative flex cursor-pointer items-center rounded-full px-4 py-2.5 text-[16px] font-semibold transition-colors duration-200 ${
                active ? 'text-[hsl(var(--bar-pill-ink))]' : 'text-[hsl(var(--bar-ink)/0.55)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[hsl(var(--bar-pill))]"
                />
              )}
              <Icon className="relative z-10 h-[22px] w-[22px] shrink-0" aria-hidden />
              {/* 未选中收起为纯图标：宽度/透明度/间距随选中状态动画 */}
              <motion.span
                initial={false}
                animate={{
                  width: active ? 'auto' : 0,
                  opacity: active ? 1 : 0,
                  marginLeft: active ? 7 : 0,
                }}
                transition={{ duration: 0.18 }}
                className="relative z-10 overflow-hidden whitespace-nowrap"
              >
                {label}
              </motion.span>
            </motion.button>
          )
        })}
      </div>
    </nav>
  )
}
