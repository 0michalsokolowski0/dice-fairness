import { useState, useCallback } from 'react'
import { useDice } from '../context/DiceContext'

export function useDiceRoller() {
  const { rollDie } = useDice()
  const [lastRoll, setLastRoll] = useState(null)
  const [rollCount, setRollCount] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const roll = useCallback(() => {
    if (isAnimating) return null
    const result = rollDie()
    setLastRoll(result)
    setRollCount(c => c + 1)
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 450)
    return result
  }, [rollDie, isAnimating])

  const reset = useCallback(() => {
    setLastRoll(null)
    setRollCount(0)
    setIsAnimating(false)
  }, [])

  return { lastRoll, rollCount, isAnimating, roll, reset }
}
