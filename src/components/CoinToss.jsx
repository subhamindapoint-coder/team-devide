import React, { useState } from 'react'
import './CoinToss.css'

function CoinToss() {
  const [isSpinning, setIsSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const [flipCount, setFlipCount] = useState(0)

  const tossCoin = () => {
    if (isSpinning) return

    setIsSpinning(true)
    setResult(null)
    setFlipCount(prev => prev + 1)

    // Randomly determine head or tail
    const randomResult = Math.random() < 0.5 ? 'heads' : 'tails'
    
    // Random spin duration between 1.5 and 2.5 seconds for more realistic effect
    const spinDuration = 1500 + Math.random() * 1000

    // Spin for random duration, then show result
    setTimeout(() => {
      setResult(randomResult)
      setIsSpinning(false)
    }, spinDuration)
  }

  return (
    <div className="coin-toss-container">
      <h2>🪙 Coin Toss</h2>
      <p className="coin-toss-description">Click to spin the Indian coin!</p>
      
      <div className="coin-wrapper">
        <div 
          className={`coin ${isSpinning ? 'spinning' : ''} ${result ? `landed-${result}` : ''}`}
          onClick={tossCoin}
        >
          <div className="coin-face coin-heads">
            <div className="coin-content">
              <div className="coin-symbol">₹</div>
              <div className="coin-text">HEAD</div>
            </div>
          </div>
          <div className="coin-face coin-tails">
            <div className="coin-content">
              <div className="coin-symbol">🇮🇳</div>
              <div className="coin-text">TAIL</div>
            </div>
          </div>
        </div>
      </div>

      <button 
        className="btn-toss"
        onClick={tossCoin}
        disabled={isSpinning}
      >
        {isSpinning ? 'Spinning...' : 'Toss Coin'}
      </button>

      {result && !isSpinning && (
        <div className={`result-display result-${result}`}>
          <h3>Result: {result === 'heads' ? 'HEAD' : 'TAIL'}</h3>
          <p>{result === 'heads' ? '₹ Head wins!' : '🇮🇳 Tail wins!'}</p>
        </div>
      )}

      {flipCount > 0 && (
        <div className="flip-count">
          Total tosses: {flipCount}
        </div>
      )}
    </div>
  )
}

export default CoinToss

