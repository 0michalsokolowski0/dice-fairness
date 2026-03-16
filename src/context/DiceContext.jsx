import { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react'
import { generateBias } from '../utils/generateBias'

const DiceContext = createContext(null)

export function DiceProvider({ children }) {
  const diceProbsRef = useRef([1/6, 1/6, 1/6, 1/6, 1/6, 1/6])
  const [diceProbs, setDiceProbsState] = useState([1/6, 1/6, 1/6, 1/6, 1/6, 1/6])
  const [resetSignal, setResetSignal] = useState(0)

  const setDiceProbs = useCallback((probs) => {
    diceProbsRef.current = probs
    setDiceProbsState(probs)
    setResetSignal(s => s + 1)
  }, [])

  const generateNewDie = useCallback(() => {
    const probs = generateBias()
    setDiceProbs(probs)
  }, [setDiceProbs])

  // On mount, generate a random biased die
  useEffect(() => {
    generateNewDie()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const rollDie = useCallback(() => {
    const probs = diceProbsRef.current
    const r = Math.random()
    let cumulative = 0
    for (let i = 0; i < probs.length; i++) {
      cumulative += probs[i]
      if (r < cumulative) return i + 1
    }
    return 6 // fallback
  }, [])

  return (
    <DiceContext.Provider value={{ diceProbs, diceProbsRef, setDiceProbs, rollDie, resetSignal, generateNewDie }}>
      {children}
    </DiceContext.Provider>
  )
}

export function useDice() {
  const ctx = useContext(DiceContext)
  if (!ctx) throw new Error('useDice must be used within DiceProvider')
  return ctx
}
