import { useEffect, useState } from 'react'
import { minuteOfDay } from '../helper/site.js'

/** The minute of the day on the hospital's clock, kept up to date. */
export function useMinute() {
  const [minute, setMinute] = useState(minuteOfDay)
  useEffect(() => {
    const timer = setInterval(() => setMinute(minuteOfDay()), 20 * 1000)
    return () => clearInterval(timer)
  }, [])
  return minute
}
