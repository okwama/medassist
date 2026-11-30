"use client"

import { useState, useEffect } from "react"

interface CohortCountdownProps {
  targetDateString?: string
}

export function CohortCountdown({
  targetDateString = "August 15, 2026 09:00:00",
}: CohortCountdownProps) {
  const [days, setDays] = useState("00")
  const [hours, setHours] = useState("00")
  const [minutes, setMinutes] = useState("00")
  const [seconds, setSeconds] = useState("00")
  const [isStarted, setIsStarted] = useState(false)

  useEffect(() => {
    const targetDate = new Date(targetDateString).getTime()

    const updateClock = () => {
      const now = new Date().getTime()
      const difference = targetDate - now

      if (difference <= 0) {
        setIsStarted(true)
        return
      }

      const d = Math.floor(difference / (1000 * 60 * 60 * 24))
      const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const s = Math.floor((difference % (1000 * 60)) / 1000)

      setDays(d.toString().padStart(2, "0"))
      setHours(h.toString().padStart(2, "0"))
      setMinutes(m.toString().padStart(2, "0"))
      setSeconds(s.toString().padStart(2, "0"))
    }

    updateClock()
    const intervalId = setInterval(updateClock, 1000)
    return () => clearInterval(intervalId)
  }, [targetDateString])

  if (isStarted) {
    return (
      <div className="bg-[#008282] text-white text-xs font-bold px-4 py-2 rounded-xl inline-block shadow">
        Cohort is currently starting! Get in touch immediately to join.
      </div>
    )
  }

  return (
    <div className="inline-flex items-center gap-2 md:gap-3 bg-black/40 backdrop-blur-md border border-white/20 p-2.5 md:p-3 rounded-2xl text-white">
      <div className="text-center px-2">
        <span className="block text-xl md:text-2xl font-black font-mono leading-none">{days}</span>
        <span className="text-[10px] text-gray-300 uppercase tracking-wider">Days</span>
      </div>
      <span className="text-gray-400 font-bold">:</span>
      <div className="text-center px-2">
        <span className="block text-xl md:text-2xl font-black font-mono leading-none">{hours}</span>
        <span className="text-[10px] text-gray-300 uppercase tracking-wider">Hours</span>
      </div>
      <span className="text-gray-400 font-bold">:</span>
      <div className="text-center px-2">
        <span className="block text-xl md:text-2xl font-black font-mono leading-none">{minutes}</span>
        <span className="text-[10px] text-gray-300 uppercase tracking-wider">Mins</span>
      </div>
      <span className="text-gray-400 font-bold">:</span>
      <div className="text-center px-2">
        <span className="block text-xl md:text-2xl font-black font-mono leading-none text-[#00e6e6]">{seconds}</span>
        <span className="text-[10px] text-gray-300 uppercase tracking-wider">Secs</span>
      </div>
    </div>
  )
}
