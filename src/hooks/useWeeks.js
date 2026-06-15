import { useMemo } from 'react'
import { startOfWeek, addWeeks, format, isMonday, isBefore, addDays } from 'date-fns'
import { zhTW } from 'date-fns/locale'

// Returns the 4 scheduling weeks relative to today
// Week 0 = current week, 1 = next, 2 = week+2, 3 = week+3
// A week is "locked" if it's week 0 or week 1
// (week 1 locks on Monday — once today >= Monday of that week, it's locked)

export function useWeeks() {
  return useMemo(() => {
    const today = new Date()
    const thisMonday = startOfWeek(today, { weekStartsOn: 1 })

    return [0, 1, 2, 3].map(offset => {
      const weekStart = addWeeks(thisMonday, offset)
      const weekEnd   = addDays(weekStart, 6)
      const locked    = offset <= 1  // current & next week are locked

      return {
        offset,
        weekStart,
        weekEnd,
        locked,
        label:     offset === 0 ? '本週' : offset === 1 ? '下週' : offset === 2 ? '第三週' : '第四週',
        dateRange: `${format(weekStart,'M/d')}–${format(weekEnd,'M/d')}`,
        lockLabel: locked
          ? (offset === 0 ? '執行中' : '週一鎖定')
          : '開放調整',
      }
    })
  }, [])
}
