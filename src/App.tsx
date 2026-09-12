import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

type Mode = 'countdown' | 'stopwatch'

function App() {
  const [mode, setMode] = useState<Mode>('countdown')
  const [running, setRunning] = useState(false)

  // Countdown state
  const [setMinutes, setSetMinutes] = useState(5)
  const [setSeconds, setSetSeconds] = useState(0)
  const [remaining, setRemaining] = useState(300) // seconds

  // Stopwatch state
  const [elapsed, setElapsed] = useState(0) // centiseconds

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const targetRef = useRef<number>(0) // target end time (ms) for countdown

  const totalSetSeconds = setMinutes * 60 + setSeconds

  // Format helpers
  const formatCountdown = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const formatStopwatch = (cs: number) => {
    const totalSec = Math.floor(cs / 100)
    const m = Math.floor(totalSec / 60)
    const s = totalSec % 60
    const c = cs % 100
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`
  }

  // Countdown tick
  useEffect(() => {
    if (mode !== 'countdown' || !running) return

    intervalRef.current = setInterval(() => {
      const left = Math.round((targetRef.current - Date.now()) / 1000)
      if (left <= 0) {
        setRemaining(0)
        setRunning(false)
      } else {
        setRemaining(left)
      }
    }, 100)

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [mode, running])

  // Stopwatch tick
  useEffect(() => {
    if (mode !== 'stopwatch' || !running) return

    const start = Date.now() - elapsed * 10
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 10))
    }, 10)

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [mode, running])

  const handleStartPause = useCallback(() => {
    if (mode === 'countdown') {
      if (remaining <= 0) return
      if (!running) {
        targetRef.current = Date.now() + remaining * 1000
      }
    }
    setRunning(r => !r)
  }, [mode, remaining, running])

  const handleReset = useCallback(() => {
    setRunning(false)
    if (mode === 'countdown') {
      setRemaining(totalSetSeconds)
    } else {
      setElapsed(0)
    }
  }, [mode, totalSetSeconds])

  const switchMode = (m: Mode) => {
    setMode(m)
    setRunning(false)
    if (m === 'countdown') {
      setRemaining(totalSetSeconds)
    } else {
      setElapsed(0)
    }
  }

  const adjustTime = (delta: number) => {
    if (running) return
    const newTotal = Math.max(0, Math.min(5999, totalSetSeconds + delta))
    setSetMinutes(Math.floor(newTotal / 60))
    setSetSeconds(newTotal % 60)
    setRemaining(newTotal)
  }

  const display = mode === 'countdown' ? formatCountdown(remaining) : formatStopwatch(elapsed)
  const isFinished = mode === 'countdown' && remaining === 0 && !running

  return (
    <div className="app">
      <h1 className="title">EIS Timer</h1>

      <div className="mode-tabs">
        <button
          className={mode === 'countdown' ? 'tab active' : 'tab'}
          onClick={() => switchMode('countdown')}
        >
          Countdown
        </button>
        <button
          className={mode === 'stopwatch' ? 'tab active' : 'tab'}
          onClick={() => switchMode('stopwatch')}
        >
          Stopwatch
        </button>
      </div>

      <div className={`timer-display ${isFinished ? 'finished' : ''} ${running ? 'running' : ''}`}>
        {display}
      </div>

      {mode === 'countdown' && !running && remaining === totalSetSeconds && (
        <div className="adjust-row">
          <button className="adj-btn" onClick={() => adjustTime(-60)}>−1 min</button>
          <button className="adj-btn" onClick={() => adjustTime(-15)}>−15s</button>
          <button className="adj-btn" onClick={() => adjustTime(15)}>+15s</button>
          <button className="adj-btn" onClick={() => adjustTime(60)}>+1 min</button>
        </div>
      )}

      <div className="controls">
        <button
          className="ctrl-btn primary"
          onClick={handleStartPause}
          disabled={mode === 'countdown' && remaining === 0}
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button className="ctrl-btn" onClick={handleReset}>
          Reset
        </button>
      </div>
    </div>
  )
}

export default App
