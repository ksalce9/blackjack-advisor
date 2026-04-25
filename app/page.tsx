"use client"

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Minus, RotateCcw, Undo2, TrendingUp, TrendingDown, DollarSign, Clock, Hash, Target, X, BarChart, Shuffle, Settings } from 'lucide-react'

type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10'
type Action = 'Hit' | 'Stand' | 'Double' | 'Split' | 'Surrender'
type HandType = 'hard' | 'soft' | 'pair'

interface SessionStats {
  handsPlayed: number
  totalCards: number
  maxCount: number
  minCount: number
  sessionStart: number
  countHistory: number[]
}

interface CardCount {
  [key: string]: number
}

interface GameRules {
  dealerHitsSoft17: boolean
  lateSurrender: boolean
  doubleAfterSplit: boolean
  resplitAces: boolean
  dealerPeeks: boolean
  numberOfDecks: number
}

export default function BlackjackAdvisor() {
  const [runningCount, setRunningCount] = useState(0)
  const [totalDecks, setTotalDecks] = useState(6)
  const [countHistory, setCountHistory] = useState<number[]>([0])
  const [playerHand, setPlayerHand] = useState<CardValue[]>([])
  const [dealerCard, setDealerCard] = useState<CardValue | null>(null)
  const [cardCounts, setCardCounts] = useState<CardCount>(() => {
    const initial: CardCount = {}
    const cards: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10']
    cards.forEach(card => {
      initial[card] = card === '10' ? 16 * 6 : 4 * 6
    })
    return initial
  })
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    handsPlayed: 0,
    totalCards: 0,
    maxCount: 0,
    minCount: 0,
    sessionStart: Date.now(),
    countHistory: [0]
  })
  const [activeTab, setActiveTab] = useState<'counter' | 'strategy' | 'stats' | 'rules'>('counter')
  const [isSimulating, setIsSimulating] = useState(false)
  const [gameRules, setGameRules] = useState<GameRules>({
    dealerHitsSoft17: true,
    lateSurrender: true,
    doubleAfterSplit: true,
    resplitAces: false,
    dealerPeeks: true,
    numberOfDecks: 6
  })

  const cardValues: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10']
  
  const initializeCardCounts = (decks: number): CardCount => {
    const counts: CardCount = {}
    cardValues.forEach(card => {
      counts[card] = card === '10' ? 16 * decks : 4 * decks
    })
    return counts
  }

  const getCardCountValue = (card: CardValue): number => {
    if (['2', '3', '4', '5', '6'].includes(card)) return 1
    if (['10', 'A'].includes(card)) return -1
    return 0
  }

  const getTotalCardsRemaining = (): number => {
    return Object.values(cardCounts).reduce((sum, count) => sum + count, 0)
  }

  const getDecksRemaining = (): number => {
    const totalCards = getTotalCardsRemaining()
    return Math.max(0.5, totalCards / 52)
  }

  const getTrueCount = (): number => {
    const decksRemaining = getDecksRemaining()
    if (decksRemaining === 0) return 0
    return Math.round((runningCount / decksRemaining) * 10) / 10
  }

  const addCard = (card: CardValue) => {
    const countValue = getCardCountValue(card)
    const newCount = runningCount + countValue
    setRunningCount(newCount)
    setCountHistory([...countHistory, newCount])
    
    setCardCounts(prev => ({
      ...prev,
      [card]: Math.max(0, prev[card] - 1)
    }))
    
    setSessionStats(prev => ({
      ...prev,
      totalCards: prev.totalCards + 1,
      maxCount: Math.max(prev.maxCount, newCount),
      minCount: Math.min(prev.minCount, newCount),
      countHistory: [...prev.countHistory, newCount]
    }))
  }

  const removeCard = (card: CardValue) => {
    const countValue = getCardCountValue(card)
    const newCount = runningCount - countValue
    setRunningCount(newCount)
    
    const newHistory = countHistory.slice(0, -1)
    setCountHistory(newHistory.length > 0 ? newHistory : [0])
    
    setCardCounts(prev => ({
      ...prev,
      [card]: prev[card] + 1
    }))
    
    setSessionStats(prev => ({
      ...prev,
      totalCards: Math.max(0, prev.totalCards - 1),
      countHistory: newHistory.length > 0 ? newHistory : [0]
    }))
  }

  const addCardToPlayerHand = (card: CardValue) => {
    setPlayerHand([...playerHand, card])
    addCard(card)
  }

  const setDealerUpCard = (card: CardValue) => {
    if (dealerCard === null) {
      setDealerCard(card)
      addCard(card)
    }
  }

  const removeCardFromHand = (index: number) => {
    const cardToRemove = playerHand[index]
    const newHand = playerHand.filter((_, i) => i !== index)
    setPlayerHand(newHand)
    removeCard(cardToRemove)
  }

  const removeDealerCard = () => {
    if (dealerCard !== null) {
      removeCard(dealerCard)
      setDealerCard(null)
    }
  }

  const clearHand = () => {
    playerHand.forEach(card => removeCard(card))
    if (dealerCard !== null) {
      removeCard(dealerCard)
    }
    setPlayerHand([])
    setDealerCard(null)
  }

  const undoLastCard = () => {
    if (countHistory.length > 1) {
      const newHistory = countHistory.slice(0, -1)
      setCountHistory(newHistory)
      setRunningCount(newHistory[newHistory.length - 1])
      setSessionStats(prev => ({
        ...prev,
        totalCards: Math.max(0, prev.totalCards - 1)
      }))
    }
  }

  const resetCount = () => {
    setRunningCount(0)
    setCountHistory([0])
    setPlayerHand([])
    setDealerCard(null)
    setCardCounts(initializeCardCounts(totalDecks))
    setSessionStats({
      handsPlayed: 0,
      totalCards: 0,
      maxCount: 0,
      minCount: 0,
      sessionStart: Date.now(),
      countHistory: [0]
    })
  }

  const simulateRandomCards = () => {
    setIsSimulating(true)
    
    const cardsToSimulate = Math.floor(Math.random() * 100) + 50
    
    let tempCounts = { ...cardCounts }
    let tempRunningCount = runningCount
    let tempHistory = [...countHistory]
    
    for (let i = 0; i < cardsToSimulate; i++) {
      const availableCards: CardValue[] = []
      cardValues.forEach(card => {
        for (let j = 0; j < tempCounts[card]; j++) {
          availableCards.push(card)
        }
      })
      
      if (availableCards.length === 0) break
      
      const randomCard = availableCards[Math.floor(Math.random() * availableCards.length)]
      
      const countValue = getCardCountValue(randomCard)
      tempRunningCount += countValue
      tempHistory.push(tempRunningCount)
      tempCounts[randomCard] = Math.max(0, tempCounts[randomCard] - 1)
    }
    
    setCardCounts(tempCounts)
    setRunningCount(tempRunningCount)
    setCountHistory(tempHistory)
    setSessionStats(prev => ({
      ...prev,
      totalCards: prev.totalCards + cardsToSimulate,
      maxCount: Math.max(prev.maxCount, tempRunningCount),
      minCount: Math.min(prev.minCount, tempRunningCount),
      countHistory: tempHistory
    }))
    
    setTimeout(() => setIsSimulating(false), 500)
  }

  const getHandValue = (hand: CardValue[]): { value: number, type: HandType, isSoft: boolean } => {
    if (hand.length === 0) {
      return { value: 0, type: 'hard', isSoft: false }
    }

    const getValue = (card: CardValue): number => {
      if (card === 'A') return 11
      return parseInt(card)
    }

    let total = 0
    let aces = 0

    hand.forEach(card => {
      if (card === 'A') {
        aces++
        total += 11
      } else {
        total += getValue(card)
      }
    })

    while (total > 21 && aces > 0) {
      total -= 10
      aces--
    }

    const isSoft = aces > 0 && total <= 21
    const isPair = hand.length === 2 && hand[0] === hand[1]

    return {
      value: total,
      type: isPair ? 'pair' : isSoft ? 'soft' : 'hard',
      isSoft
    }
  }

  const calculateBustProbability = (currentTotal: number): number => {
    const totalRemaining = getTotalCardsRemaining()
    if (totalRemaining === 0) return 0

    let bustCards = 0
    cardValues.forEach(card => {
      const cardValue = card === 'A' ? 1 : parseInt(card)
      if (currentTotal + cardValue > 21) {
        bustCards += cardCounts[card]
      }
    })

    return (bustCards / totalRemaining) * 100
  }

  const calculateDealerBustProbability = (dealerUpCard: CardValue): number => {
    const dealerValue = dealerUpCard === 'A' ? 11 : parseInt(dealerUpCard)
    
    const baseBustProb: { [key: number]: number } = {
      2: 35.30,
      3: 37.56,
      4: 40.28,
      5: 42.89,
      6: 42.08,
      7: 25.99,
      8: 23.86,
      9: 23.34,
      10: 21.43,
      11: 11.65
    }
    
    let bustProb = baseBustProb[dealerValue] || 25
    
    if (gameRules.dealerHitsSoft17) {
      if (dealerValue === 11) {
        bustProb += 0.2
      } else if (dealerValue >= 2 && dealerValue <= 6) {
        bustProb += 0.4
      }
    }
    
    return bustProb
  }

  const shouldSurrender = (playerTotal: number, dealerUpCard: CardValue, isSoft: boolean): boolean => {
    if (!gameRules.lateSurrender) return false
    
    const dealerValue = dealerUpCard === 'A' ? 11 : parseInt(dealerUpCard)
    
    if (isSoft) return false
    
    if (playerTotal === 16) {
      if (dealerValue === 9 || dealerValue === 10 || dealerValue === 11) {
        return true
      }
    }
    
    if (playerTotal === 15) {
      if (dealerValue === 10) {
        return true
      }
      if (dealerValue === 11 && gameRules.dealerHitsSoft17) {
        return true
      }
    }
    
    if (playerTotal === 17 && dealerValue === 11 && gameRules.dealerHitsSoft17) {
      return true
    }
    
    return false
  }

  const getAdvancedStrategy = (): { action: Action, explanation: string, color: string, stats: string } | null => {
    if (playerHand.length < 2 || dealerCard === null) {
      return null
    }

    const hand = getHandValue(playerHand)
    const dealerValue = dealerCard === 'A' ? 11 : parseInt(dealerCard)
    const bustProb = calculateBustProbability(hand.value)
    const dealerBustProb = calculateDealerBustProbability(dealerCard)

    if (gameRules.dealerPeeks && playerHand.length === 2) {
      if (dealerValue === 10 || dealerValue === 11) {
        const blackjackProb = dealerValue === 10 ? 
          (cardCounts['A'] / getTotalCardsRemaining() * 100) :
          ((cardCounts['10']) / getTotalCardsRemaining() * 100)
        
        if (blackjackProb > 0) {
        }
      }
    }

    if (playerHand.length === 2 && shouldSurrender(hand.value, dealerCard, hand.isSoft)) {
      return {
        action: 'Surrender',
        explanation: `Surrender ${hand.value} vs dealer ${dealerCard}`,
        color: 'bg-purple-600',
        stats: `Expected loss reduced by surrendering | Dealer bust: ${dealerBustProb.toFixed(1)}%`
      }
    }

    if (hand.type === 'pair' && playerHand.length === 2) {
      const pairValue = playerHand[0] === 'A' ? 11 : parseInt(playerHand[0])
      
      if (pairValue === 11) {
        return { 
          action: 'Split', 
          explanation: 'Always split Aces', 
          color: 'bg-red-600',
          stats: gameRules.resplitAces ? 'Can resplit if allowed' : 'Usually one card per Ace'
        }
      }
      
      if (pairValue === 8) {
        if (gameRules.lateSurrender && dealerValue === 10) {
          const trueCount = getTrueCount()
          if (trueCount < 0) {
            return {
              action: 'Surrender',
              explanation: 'Surrender pair of 8s vs 10 (negative count)',
              color: 'bg-purple-600',
              stats: `True count: ${trueCount} | Better to surrender`
            }
          }
        }
        return { 
          action: 'Split', 
          explanation: 'Always split 8s', 
          color: 'bg-red-600',
          stats: gameRules.doubleAfterSplit ? 'Can double after split' : 'Standard split'
        }
      }
      
      if (pairValue === 10) {
        return { 
          action: 'Stand', 
          explanation: 'Never split 10s - you have 20', 
          color: 'bg-green-600',
          stats: 'Standing on 20 is always optimal'
        }
      }
      
      if (pairValue === 9) {
        if ([7, 10, 11].includes(dealerValue)) {
          return { 
            action: 'Stand', 
            explanation: 'Stand on pair of 9s vs strong dealer card', 
            color: 'bg-green-600',
            stats: `Dealer bust probability: ${dealerBustProb.toFixed(1)}%`
          }
        }
        return { 
          action: 'Split', 
          explanation: 'Split 9s against weak dealer card', 
          color: 'bg-red-600',
          stats: gameRules.doubleAfterSplit ? 'Can double after split' : 'Standard split'
        }
      }
      
      if (pairValue === 7) {
        if (dealerValue <= 7) {
          return {
            action: 'Split',
            explanation: 'Split 7s vs 2-7',
            color: 'bg-red-600',
            stats: gameRules.doubleAfterSplit ? 'Can double after split' : 'Standard split'
          }
        }
        return {
          action: 'Hit',
          explanation: 'Hit pair of 7s vs 8+',
          color: 'bg-yellow-600',
          stats: `Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (pairValue === 6) {
        if (dealerValue >= 2 && dealerValue <= 6) {
          return {
            action: 'Split',
            explanation: 'Split 6s vs 2-6',
            color: 'bg-red-600',
            stats: gameRules.doubleAfterSplit ? 'Can double after split' : 'Standard split'
          }
        }
        return {
          action: 'Hit',
          explanation: 'Hit pair of 6s vs 7+',
          color: 'bg-yellow-600',
          stats: `Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (pairValue === 5) {
        if (dealerValue <= 9) {
          return {
            action: 'Double',
            explanation: 'Double pair of 5s (treat as 10)',
            color: 'bg-orange-600',
            stats: `Dealer bust: ${dealerBustProb.toFixed(1)}%`
          }
        }
        return {
          action: 'Hit',
          explanation: 'Hit pair of 5s vs 10 or A',
          color: 'bg-yellow-600',
          stats: `Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (pairValue === 4) {
        if (gameRules.doubleAfterSplit && (dealerValue === 5 || dealerValue === 6)) {
          return {
            action: 'Split',
            explanation: 'Split 4s vs 5-6 (with DAS)',
            color: 'bg-red-600',
            stats: 'Double after split allowed'
          }
        }
        return {
          action: 'Hit',
          explanation: 'Hit pair of 4s',
          color: 'bg-yellow-600',
          stats: `Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (pairValue === 3 || pairValue === 2) {
        if (dealerValue >= 2 && dealerValue <= 7) {
          return {
            action: 'Split',
            explanation: `Split ${pairValue}s vs 2-7`,
            color: 'bg-red-600',
            stats: gameRules.doubleAfterSplit ? 'Can double after split' : 'Standard split'
          }
        }
        return {
          action: 'Hit',
          explanation: `Hit pair of ${pairValue}s vs 8+`,
          color: 'bg-yellow-600',
          stats: `Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
    }

    if (hand.type === 'soft') {
      const softValue = hand.value
      
      if (softValue >= 19) {
        return { 
          action: 'Stand', 
          explanation: 'Always stand on soft 19+', 
          color: 'bg-green-600',
          stats: `Your bust probability: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (softValue === 18) {
        if (dealerValue >= 2 && dealerValue <= 6 && playerHand.length === 2) {
          return { 
            action: 'Double', 
            explanation: 'Double soft 18 vs 2-6', 
            color: 'bg-orange-600',
            stats: `Dealer bust probability: ${dealerBustProb.toFixed(1)}%`
          }
        }
        if (dealerValue === 7 || dealerValue === 8) {
          return { 
            action: 'Stand', 
            explanation: 'Stand soft 18 vs 7-8', 
            color: 'bg-green-600',
            stats: `Your bust probability: ${bustProb.toFixed(1)}%`
          }
        }
        return { 
          action: 'Hit', 
          explanation: 'Hit soft 18 vs 9, 10, or A', 
          color: 'bg-yellow-600',
          stats: `Your bust probability: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (softValue === 17 || softValue === 16) {
        if (dealerValue >= 3 && dealerValue <= 6 && playerHand.length === 2) {
          return {
            action: 'Double',
            explanation: `Double soft ${softValue} vs 3-6`,
            color: 'bg-orange-600',
            stats: `Dealer bust: ${dealerBustProb.toFixed(1)}%`
          }
        }
        return {
          action: 'Hit',
          explanation: `Hit soft ${softValue}`,
          color: 'bg-yellow-600',
          stats: `Your bust probability: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (softValue === 15 || softValue === 14) {
        if (dealerValue >= 4 && dealerValue <= 6 && playerHand.length === 2) {
          return {
            action: 'Double',
            explanation: `Double soft ${softValue} vs 4-6`,
            color: 'bg-orange-600',
            stats: `Dealer bust: ${dealerBustProb.toFixed(1)}%`
          }
        }
        return {
          action: 'Hit',
          explanation: `Hit soft ${softValue}`,
          color: 'bg-yellow-600',
          stats: `Your bust probability: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (softValue === 13) {
        if (dealerValue === 5 || dealerValue === 6 && playerHand.length === 2) {
          return {
            action: 'Double',
            explanation: 'Double soft 13 vs 5-6',
            color: 'bg-orange-600',
            stats: `Dealer bust: ${dealerBustProb.toFixed(1)}%`
          }
        }
        return {
          action: 'Hit',
          explanation: 'Hit soft 13',
          color: 'bg-yellow-600',
          stats: `Your bust probability: ${bustProb.toFixed(1)}%`
        }
      }
      
      return {
        action: 'Hit',
        explanation: 'Hit low soft hands',
        color: 'bg-yellow-600',
        stats: `Your bust probability: ${bustProb.toFixed(1)}%`
      }
    }

    const hardValue = hand.value
    
    if (hardValue > 21) {
      return { 
        action: 'Stand', 
        explanation: 'Busted - over 21', 
        color: 'bg-red-600',
        stats: 'Hand is busted'
      }
    }
    
    if (hardValue >= 17) {
      return { 
        action: 'Stand', 
        explanation: 'Always stand on hard 17+', 
        color: 'bg-green-600',
        stats: `Your bust probability if hit: ${bustProb.toFixed(1)}%`
      }
    }

    if (hardValue === 16) {
      if (dealerValue <= 6) {
        return { 
          action: 'Stand', 
          explanation: 'Stand on 16 vs weak dealer', 
          color: 'bg-green-600',
          stats: `Dealer bust prob: ${dealerBustProb.toFixed(1)}% | Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      
      if (bustProb > 60 && dealerBustProb > 25) {
        return { 
          action: 'Stand', 
          explanation: `High bust risk (${bustProb.toFixed(1)}%), dealer may bust`, 
          color: 'bg-green-600',
          stats: `Your bust if hit: ${bustProb.toFixed(1)}% | Dealer bust: ${dealerBustProb.toFixed(1)}%`
        }
      }
      
      return { 
        action: 'Hit', 
        explanation: 'Hit on 16 vs strong dealer', 
        color: 'bg-yellow-600',
        stats: `Your bust if hit: ${bustProb.toFixed(1)}% | Dealer bust: ${dealerBustProb.toFixed(1)}%`
      }
    }

    if (hardValue === 15) {
      if (dealerValue <= 6) {
        return { 
          action: 'Stand', 
          explanation: 'Stand on 15 vs weak dealer', 
          color: 'bg-green-600',
          stats: `Dealer bust prob: ${dealerBustProb.toFixed(1)}% | Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      
      return { 
        action: 'Hit', 
        explanation: 'Hit on 15 vs strong dealer', 
        color: 'bg-yellow-600',
        stats: `Your bust if hit: ${bustProb.toFixed(1)}% | Dealer bust: ${dealerBustProb.toFixed(1)}%`
      }
    }

    if (hardValue === 13 || hardValue === 14) {
      if (dealerValue <= 6) {
        return { 
          action: 'Stand', 
          explanation: `Stand on ${hardValue} vs weak dealer`, 
          color: 'bg-green-600',
          stats: `Dealer bust prob: ${dealerBustProb.toFixed(1)}% | Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      return { 
        action: 'Hit', 
        explanation: `Hit on ${hardValue} vs strong dealer`, 
        color: 'bg-yellow-600',
        stats: `Your bust if hit: ${bustProb.toFixed(1)}% | Dealer bust: ${dealerBustProb.toFixed(1)}%`
      }
    }

    if (hardValue === 12) {
      if (dealerValue >= 4 && dealerValue <= 6) {
        return { 
          action: 'Stand', 
          explanation: 'Stand on 12 vs 4-6', 
          color: 'bg-green-600',
          stats: `Dealer bust prob: ${dealerBustProb.toFixed(1)}% | Your bust if hit: ${bustProb.toFixed(1)}%`
        }
      }
      return { 
        action: 'Hit', 
        explanation: 'Hit on 12 vs 2-3 or 7+', 
        color: 'bg-yellow-600',
        stats: `Your bust if hit: ${bustProb.toFixed(1)}% | Dealer bust: ${dealerBustProb.toFixed(1)}%`
      }
    }

    if (hardValue === 11) {
      if (playerHand.length === 2) {
        if (gameRules.dealerHitsSoft17 && dealerValue === 11) {
          return {
            action: 'Hit',
            explanation: 'Hit 11 vs Ace (dealer hits soft 17)',
            color: 'bg-yellow-600',
            stats: 'Doubling less favorable with H17 rule'
          }
        }
        return { 
          action: 'Double', 
          explanation: 'Double on 11', 
          color: 'bg-orange-600',
          stats: `Your bust probability: ${bustProb.toFixed(1)}%`
        }
      }
      return { 
        action: 'Hit', 
        explanation: 'Hit on 11 (cannot double)', 
        color: 'bg-yellow-600',
        stats: `Your bust probability: ${bustProb.toFixed(1)}%`
      }
    }

    if (hardValue === 10) {
      if (dealerValue <= 9 && playerHand.length === 2) {
        return { 
          action: 'Double', 
          explanation: 'Double on 10 vs 2-9', 
          color: 'bg-orange-600',
          stats: `Your bust probability: ${bustProb.toFixed(1)}%`
        }
      }
      return { 
        action: 'Hit', 
        explanation: 'Hit on 10 vs 10 or A', 
        color: 'bg-yellow-600',
        stats: `Your bust probability: ${bustProb.toFixed(1)}%`
      }
    }

    if (hardValue === 9) {
      if (dealerValue >= 3 && dealerValue <= 6 && playerHand.length === 2) {
        return { 
          action: 'Double', 
          explanation: 'Double on 9 vs 3-6', 
          color: 'bg-orange-600',
          stats: `Dealer bust probability: ${dealerBustProb.toFixed(1)}%`
        }
      }
      return { 
        action: 'Hit', 
        explanation: 'Hit on 9', 
        color: 'bg-yellow-600',
        stats: `Your bust probability: ${bustProb.toFixed(1)}%`
      }
    }

    return { 
      action: 'Hit', 
      explanation: 'Hit on low totals', 
      color: 'bg-yellow-600',
      stats: `Your bust probability: ${bustProb.toFixed(1)}%`
    }
  }

  const getBettingAdvice = (): { multiplier: number, advice: string } => {
    const trueCount = getTrueCount()
    if (trueCount >= 3) {
      return { multiplier: 8, advice: 'Strong advantage - Maximum bet' }
    }
    if (trueCount >= 2) {
      return { multiplier: 4, advice: 'Good advantage - Increase bet' }
    }
    if (trueCount >= 1) {
      return { multiplier: 2, advice: 'Slight advantage - Moderate bet' }
    }
    if (trueCount >= 0) {
      return { multiplier: 1, advice: 'Neutral - Minimum bet' }
    }
    return { multiplier: 1, advice: 'House advantage - Minimum bet' }
  }

  const getSessionDuration = (): string => {
    const duration = Date.now() - sessionStats.sessionStart
    const minutes = Math.floor(duration / 60000)
    const seconds = Math.floor((duration % 60000) / 1000)
    return minutes + 'm ' + seconds + 's'
  }

  const strategy = getAdvancedStrategy()
  const betting = getBettingAdvice()
  const trueCount = getTrueCount()
  const handValue = getHandValue(playerHand)
  const decksRemaining = getDecksRemaining()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-green-950 border-4 border-yellow-600 rounded-lg shadow-2xl p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">Blackjack Advisor</h1>
              <p className="text-green-200">Advanced Card Counter & Strategy Guide</p>
            </div>
            <div className="flex flex-col items-center bg-black bg-opacity-50 p-4 rounded-lg border-2 border-yellow-600">
              <div className="text-sm text-green-300 mb-1">True Count</div>
              <div className={`text-5xl font-bold ${trueCount > 0 ? 'text-green-400' : trueCount < 0 ? 'text-red-400' : 'text-yellow-400'}`}>
                {trueCount > 0 ? '+' : ''}{trueCount}
              </div>
              <div className="text-xs text-green-300 mt-1">Running: {runningCount > 0 ? '+' : ''}{runningCount}</div>
            </div>
          </div>
        </div>

        <div className="md:hidden mb-4 flex gap-2">
          <Button
            onClick={() => setActiveTab('counter')}
            variant={activeTab === 'counter' ? 'default' : 'outline'}
            className="flex-1"
          >
            Counter
          </Button>
          <Button
            onClick={() => setActiveTab('strategy')}
            variant={activeTab === 'strategy' ? 'default' : 'outline'}
            className="flex-1"
          >
            Strategy
          </Button>
          <Button
            onClick={() => setActiveTab('stats')}
            variant={activeTab === 'stats' ? 'default' : 'outline'}
            className="flex-1"
          >
            Stats
          </Button>
          <Button
            onClick={() => setActiveTab('rules')}
            variant={activeTab === 'rules' ? 'default' : 'outline'}
            className="flex-1"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`${activeTab !== 'counter' ? 'hidden md:block' : ''}`}>
            <Card className="bg-green-900 border-yellow-600 border-2">
              <CardHeader>
                <CardTitle className="text-yellow-400">Card Counter</CardTitle>
                <CardDescription className="text-green-200">Track the count in real-time</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                  <Label className="text-green-300 text-sm mb-2 block">Low Cards (+1)</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {['2', '3', '4', '5', '6'].map(card => (
                      <Button
                        key={card}
                        onClick={() => addCard(card as CardValue)}
                        className="bg-red-700 hover:bg-red-600 text-white font-bold text-lg h-12"
                      >
                        {card}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                  <Label className="text-green-300 text-sm mb-2 block">Neutral Cards (0)</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {['7', '8', '9'].map(card => (
                      <Button
                        key={card}
                        onClick={() => addCard(card as CardValue)}
                        className="bg-gray-700 hover:bg-gray-600 text-white font-bold text-lg h-12"
                      >
                        {card}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                  <Label className="text-green-300 text-sm mb-2 block">High Cards (-1)</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {['10', 'A'].map(card => (
                      <Button
                        key={card}
                        onClick={() => addCard(card as CardValue)}
                        className="bg-blue-700 hover:bg-blue-600 text-white font-bold text-lg h-12"
                      >
                        {card}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart className="h-4 w-4 text-green-400" />
                    <Label className="text-green-300 text-sm">Cards Remaining</Label>
                  </div>
                  <div className="grid grid-cols-5 gap-2 text-xs">
                    {cardValues.map(card => (
                      <div key={card} className="bg-green-950 p-2 rounded text-center">
                        <div className="text-yellow-400 font-bold">{card}</div>
                        <div className="text-white">{cardCounts[card]}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                  <Label className="text-green-300 text-sm mb-2 block">Shoe Configuration</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-green-200 text-sm">Total Decks:</span>
                      <span className="text-white font-bold">{totalDecks}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          const newDecks = Math.max(1, totalDecks - 1)
                          setTotalDecks(newDecks)
                          setCardCounts(initializeCardCounts(newDecks))
                          setGameRules(prev => ({ ...prev, numberOfDecks: newDecks }))
                        }}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => {
                          const newDecks = Math.min(8, totalDecks + 1)
                          setTotalDecks(newDecks)
                          setCardCounts(initializeCardCounts(newDecks))
                          setGameRules(prev => ({ ...prev, numberOfDecks: newDecks }))
                        }}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-green-200 text-sm">Decks Remaining:</span>
                      <span className="text-yellow-400 font-bold">{decksRemaining.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-green-200 text-sm">Cards Remaining:</span>
                      <span className="text-white font-bold">{getTotalCardsRemaining()} / {totalDecks * 52}</span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={simulateRandomCards}
                  disabled={isSimulating}
                  className="w-full bg-purple-700 hover:bg-purple-600"
                >
                  <Shuffle className="h-4 w-4 mr-2" />
                  {isSimulating ? 'Simulating...' : 'Simulate Random Cards'}
                </Button>

                <div className="flex gap-2">
                  <Button
                    onClick={undoLastCard}
                    variant="outline"
                    className="flex-1"
                  >
                    <Undo2 className="h-4 w-4 mr-2" />
                    Undo
                  </Button>
                  <Button
                    onClick={resetCount}
                    variant="destructive"
                    className="flex-1"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className={`${activeTab !== 'strategy' ? 'hidden md:block' : ''}`}>
            <Card className="bg-green-900 border-yellow-600 border-2">
              <CardHeader>
                <CardTitle className="text-yellow-400">Strategy Advisor</CardTitle>
                <CardDescription className="text-green-200">Advanced probability-based recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-green-300 text-sm">Your Hand</Label>
                    {playerHand.length > 0 && (
                      <Button
                        onClick={clearHand}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300"
                      >
                        Clear Hand
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3 min-h-[3rem]">
                    {playerHand.length === 0 ? (
                      <div className="text-green-400 text-sm italic">Click cards below to add to hand</div>
                    ) : (
                      playerHand.map((card, idx) => (
                        <div
                          key={idx}
                          className="bg-white text-black font-bold text-lg px-4 py-2 rounded border-2 border-gray-300 flex items-center gap-2"
                        >
                          {card}
                          <button
                            onClick={() => removeCardFromHand(idx)}
                            className="text-red-600 hover:text-red-800"
                            title="Remove card and restore to deck"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  <Label className="text-green-200 text-xs mb-2 block">Add Card to Hand</Label>
                  <div className="grid grid-cols-5 gap-1">
                    {cardValues.map(card => (
                      <Button
                        key={card}
                        onClick={() => addCardToPlayerHand(card)}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        disabled={cardCounts[card] === 0}
                      >
                        {card}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                  <Label className="text-green-300 text-sm mb-2 block">Dealer Up Card</Label>
                  {dealerCard === null ? (
                    <>
                      <div className="text-green-400 text-sm italic mb-2">Click a card to set dealer up card</div>
                      <div className="grid grid-cols-5 gap-1">
                        {cardValues.map(card => (
                          <Button
                            key={card}
                            onClick={() => setDealerUpCard(card)}
                            variant="outline"
                            size="sm"
                            className="text-xs"
                            disabled={cardCounts[card] === 0}
                          >
                            {card}
                          </Button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="bg-white text-black font-bold text-2xl px-6 py-3 rounded border-2 border-gray-300">
                        {dealerCard}
                      </div>
                      <Button
                        onClick={removeDealerCard}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300"
                        title="Remove dealer card and restore to deck"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {strategy ? (
                  <>
                    <div className={`${strategy.color} p-6 rounded-lg text-center`}>
                      <div className="text-white text-sm mb-2">Recommended Action</div>
                      <div className="text-white text-4xl font-bold mb-2">{strategy.action}</div>
                      <div className="text-white text-sm mb-3">{strategy.explanation}</div>
                      <div className="text-white text-xs bg-black bg-opacity-30 p-2 rounded">
                        {strategy.stats}
                      </div>
                    </div>

                    <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                      <div className="text-green-300 text-sm mb-2">Hand Value</div>
                      <div className="text-white text-2xl font-bold">
                        {handValue.value}
                        {handValue.isSoft && <span className="text-sm ml-2">(Soft)</span>}
                        {handValue.type === 'pair' && playerHand.length === 2 && <span className="text-sm ml-2">(Pair)</span>}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-yellow-900 bg-opacity-30 p-4 rounded-lg border border-yellow-600">
                    <div className="text-yellow-300 text-sm text-center">
                      Add at least 2 cards to your hand and set dealer up card to get strategy recommendation
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className={`${activeTab !== 'stats' && activeTab !== 'rules' ? 'hidden md:block' : ''}`}>
            {activeTab === 'rules' || (activeTab !== 'counter' && activeTab !== 'strategy' && activeTab !== 'stats') ? (
              <Card className="bg-green-900 border-yellow-600 border-2">
                <CardHeader>
                  <CardTitle className="text-yellow-400 flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Game Rules
                  </CardTitle>
                  <CardDescription className="text-green-200">Configure table rules for accurate strategy</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                    <Label className="text-green-300 text-sm mb-2 block">Dealer Rules</Label>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-green-200 text-sm">Dealer Hits Soft 17</span>
                        <Select
                          value={gameRules.dealerHitsSoft17 ? 'yes' : 'no'}
                          onValueChange={(value) => setGameRules(prev => ({ ...prev, dealerHitsSoft17: value === 'yes' }))}
                        >
                          <SelectTrigger className="w-24 bg-green-800 border-green-600 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes (H17)</SelectItem>
                            <SelectItem value="no">No (S17)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-green-200 text-sm">Dealer Peeks for BJ</span>
                        <Select
                          value={gameRules.dealerPeeks ? 'yes' : 'no'}
                          onValueChange={(value) => setGameRules(prev => ({ ...prev, dealerPeeks: value === 'yes' }))}
                        >
                          <SelectTrigger className="w-24 bg-green-800 border-green-600 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                    <Label className="text-green-300 text-sm mb-2 block">Player Options</Label>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-green-200 text-sm">Late Surrender</span>
                        <Select
                          value={gameRules.lateSurrender ? 'yes' : 'no'}
                          onValueChange={(value) => setGameRules(prev => ({ ...prev, lateSurrender: value === 'yes' }))}
                        >
                          <SelectTrigger className="w-24 bg-green-800 border-green-600 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Allowed</SelectItem>
                            <SelectItem value="no">Not Allowed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-green-200 text-sm">Double After Split</span>
                        <Select
                          value={gameRules.doubleAfterSplit ? 'yes' : 'no'}
                          onValueChange={(value) => setGameRules(prev => ({ ...prev, doubleAfterSplit: value === 'yes' }))}
                        >
                          <SelectTrigger className="w-24 bg-green-800 border-green-600 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Allowed</SelectItem>
                            <SelectItem value="no">Not Allowed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-green-200 text-sm">Resplit Aces</span>
                        <Select
                          value={gameRules.resplitAces ? 'yes' : 'no'}
                          onValueChange={(value) => setGameRules(prev => ({ ...prev, resplitAces: value === 'yes' }))}
                        >
                          <SelectTrigger className="w-24 bg-green-800 border-green-600 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Allowed</SelectItem>
                            <SelectItem value="no">Not Allowed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-900 bg-opacity-30 p-3 rounded-lg border border-yellow-600">
                    <div className="text-yellow-300 text-xs font-semibold mb-2">Current Configuration</div>
                    <ul className="text-green-200 text-xs space-y-1">
                      <li>• {gameRules.numberOfDecks} deck shoe</li>
                      <li>• Dealer {gameRules.dealerHitsSoft17 ? 'hits' : 'stands on'} soft 17</li>
                      <li>• {gameRules.dealerPeeks ? 'Dealer peeks' : 'No dealer peek'}</li>
                      <li>• {gameRules.lateSurrender ? 'Late surrender allowed' : 'No surrender'}</li>
                      <li>• {gameRules.doubleAfterSplit ? 'DAS allowed' : 'No DAS'}</li>
                      <li>• {gameRules.resplitAces ? 'Can resplit aces' : 'Cannot resplit aces'}</li>
                    </ul>
                  </div>

                  <div className="bg-blue-900 bg-opacity-30 p-3 rounded-lg border border-blue-600">
                    <div className="text-blue-300 text-xs font-semibold mb-2">Rule Impact on Strategy</div>
                    <ul className="text-green-200 text-xs space-y-1">
                      <li>• H17 increases house edge by ~0.2%</li>
                      <li>• Late surrender reduces edge by ~0.08%</li>
                      <li>• DAS reduces edge by ~0.14%</li>
                      <li>• More decks slightly increases edge</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-green-900 border-yellow-600 border-2">
                <CardHeader>
                  <CardTitle className="text-yellow-400">Session Stats</CardTitle>
                  <CardDescription className="text-green-200">Track your performance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-green-400" />
                      <Label className="text-green-300 text-sm">Session Duration</Label>
                    </div>
                    <div className="text-white text-2xl font-bold">{getSessionDuration()}</div>
                  </div>

                  <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Hash className="h-4 w-4 text-green-400" />
                      <Label className="text-green-300 text-sm">Cards Counted</Label>
                    </div>
                    <div className="text-white text-2xl font-bold">{sessionStats.totalCards}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-green-400" />
                        <Label className="text-green-300 text-xs">Max Count</Label>
                      </div>
                      <div className="text-green-400 text-xl font-bold">+{sessionStats.maxCount}</div>
                    </div>
                    <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingDown className="h-4 w-4 text-red-400" />
                        <Label className="text-green-300 text-xs">Min Count</Label>
                      </div>
                      <div className="text-red-400 text-xl font-bold">{sessionStats.minCount}</div>
                    </div>
                  </div>

                  <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <DollarSign className="h-4 w-4 text-yellow-400" />
                      <Label className="text-green-300 text-sm">Betting Guidance</Label>
                    </div>
                    <div className="text-yellow-400 text-3xl font-bold mb-2">{betting.multiplier}x</div>
                    <div className="text-green-200 text-sm">{betting.advice}</div>
                  </div>

                  <div className="bg-black bg-opacity-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Target className="h-4 w-4 text-green-400" />
                      <Label className="text-green-300 text-sm">Count Trend</Label>
                    </div>
                    <div className="h-20 flex items-end gap-1">
                      {sessionStats.countHistory.slice(-20).map((count, idx) => (
                        <div
                          key={idx}
                          className={`flex-1 ${count > 0 ? 'bg-green-500' : count < 0 ? 'bg-red-500' : 'bg-yellow-500'} rounded-t`}
                          style={{ height: `${Math.max(10, Math.abs(count) * 10)}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => setActiveTab('rules')}
                    variant="outline"
                    className="w-full"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Configure Game Rules
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// END OF FILE