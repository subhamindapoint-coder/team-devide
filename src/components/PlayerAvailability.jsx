import React, { useState, useEffect } from 'react'
import './PlayerAvailability.css'

function PlayerAvailability({ players, onConfirm }) {
  const [playerAvailability, setPlayerAvailability] = useState({})

  // Initialize all players as available by default
  useEffect(() => {
    const initialAvailability = {}
    players.forEach(player => {
      const playerName = typeof player === 'string' ? player : player.name
      initialAvailability[playerName] = true // true = available, false = not available
    })
    setPlayerAvailability(initialAvailability)
  }, [players])

  const handleToggleAvailability = (playerName) => {
    setPlayerAvailability(prev => ({
      ...prev,
      [playerName]: !prev[playerName]
    }))
  }

  const handleConfirm = () => {
    const availablePlayers = players.filter(player => {
      const playerName = typeof player === 'string' ? player : player.name
      return playerAvailability[playerName] === true
    })

    if (availablePlayers.length < 2) {
      alert('Please select at least 2 available players to create teams')
      return
    }

    onConfirm(availablePlayers)
  }

  const availableCount = Object.values(playerAvailability).filter(v => v === true).length
  const skillLabels = {
    'high': '⭐ High',
    'medium': '⚡ Medium',
    'low': '🌱 Low'
  }
  
  const skillColors = {
    'high': '#ff6b6b',
    'medium': '#4ecdc4',
    'low': '#95e1d3'
  }

  return (
    <div className="player-availability-container">
      <h2>Select Available Players</h2>
      <p className="availability-info">
        Mark players as Available or Not Available. Only available players will be included in teams.
      </p>
      <div className="availability-summary">
        <span className="summary-text">
          {availableCount} of {players.length} players available
        </span>
      </div>

      <div className="players-availability-list">
        {players.map((player, index) => {
          const playerName = typeof player === 'string' ? player : player.name
          const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
          const isAvailable = playerAvailability[playerName] === true

          return (
            <div 
              key={index} 
              className={`availability-item ${isAvailable ? 'available' : 'not-available'}`}
            >
              <div className="availability-checkbox">
                <input
                  type="checkbox"
                  id={`player-${index}`}
                  checked={isAvailable}
                  onChange={() => handleToggleAvailability(playerName)}
                />
                <label htmlFor={`player-${index}`} className="checkbox-label">
                  <span className="checkmark"></span>
                </label>
              </div>
              <div className="player-details">
                <span className="player-name">{playerName}</span>
                <span 
                  className="player-skill-badge" 
                  style={{ 
                    backgroundColor: skillColors[skillLevel] + '20',
                    color: skillColors[skillLevel],
                    borderColor: skillColors[skillLevel]
                  }}
                >
                  {skillLabels[skillLevel]}
                </span>
              </div>
              <div className="availability-status">
                {isAvailable ? (
                  <span className="status-badge available-badge">✓ Available</span>
                ) : (
                  <span className="status-badge not-available-badge">✗ Not Available</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="availability-actions">
        <button 
          onClick={handleConfirm} 
          className="btn-confirm-availability"
          disabled={availableCount < 2}
        >
          Create Teams ({availableCount} players)
        </button>
      </div>
    </div>
  )
}

export default PlayerAvailability

