import React, { useState, useEffect, useRef } from 'react'
import './PlayerInput.css'
import { savePlayers, loadPlayers } from '../utils/storage'
import SavedPlayerLists from './SavedPlayerLists'
import { DEFAULT_PLAYERS } from '../utils/constants'

function PlayerInput({ onSubmit, showOnlyAddButton = false }) {
  const [inputValue, setInputValue] = useState('')
  const [selectedSkillLevel, setSelectedSkillLevel] = useState('medium')
  const [players, setPlayers] = useState([])
  const savedListsRef = useRef(null)

  // Load default players on component mount
  useEffect(() => {
    const savedPlayers = loadPlayers()
    
    // If no saved players, use default players
    if (savedPlayers.length === 0) {
      setPlayers([...DEFAULT_PLAYERS])
      savePlayers(DEFAULT_PLAYERS)
    } else {
      // Convert old string format to new object format if needed
      const convertedPlayers = savedPlayers.map(p => 
        typeof p === 'string' ? { name: p, skillLevel: 'medium' } : p
      )
      setPlayers(convertedPlayers)
    }
  }, [])

  // Save players whenever the list changes (only if not in compact mode)
  useEffect(() => {
    if (players.length > 0 && !showOnlyAddButton) {
      savePlayers(players)
    }
  }, [players, showOnlyAddButton])

  const handleInputChange = (e) => {
    setInputValue(e.target.value)
  }

  const handleAddPlayer = () => {
    const name = inputValue.trim()
    if (name) {
      // Check if player already exists
      const playerExists = players.some(p => 
        (typeof p === 'string' ? p : p.name).toLowerCase() === name.toLowerCase()
      )
      
      if (!playerExists) {
        const newPlayer = {
          name: name,
          skillLevel: selectedSkillLevel
        }
        setPlayers([...players, newPlayer])
        setInputValue('')
      } else {
        alert('This player is already added!')
      }
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddPlayer()
    }
  }

  const handleRemovePlayer = (playerToRemove) => {
    setPlayers(players.filter(player => {
      const playerName = typeof player === 'string' ? player : player.name
      const removeName = typeof playerToRemove === 'string' ? playerToRemove : playerToRemove.name
      return playerName !== removeName
    }))
  }

  const handleSkillLevelChange = (skillLevel) => {
    setSelectedSkillLevel(skillLevel)
  }

  const handleUpdatePlayerSkill = (playerName, newSkillLevel) => {
    setPlayers(players.map(player => {
      const name = typeof player === 'string' ? player : player.name
      if (name === playerName) {
        return { name, skillLevel: newSkillLevel }
      }
      return typeof player === 'string' ? { name: player, skillLevel: 'medium' } : player
    }))
  }

  const handleSubmit = () => {
    if (players.length < 2) {
      alert('Please add at least 2 players')
      return
    }
    onSubmit(players)
  }

  const handleClearAll = () => {
    setPlayers([])
    setInputValue('')
    savePlayers([])
  }

  const handleLoadDefaults = () => {
    if (window.confirm('Load default players? This will replace your current player list.')) {
      setPlayers([...DEFAULT_PLAYERS])
      savePlayers(DEFAULT_PLAYERS)
    }
  }

  const handleLoadSavedList = (loadedPlayers) => {
    setPlayers(loadedPlayers)
    savePlayers(loadedPlayers)
  }

  const handleSaveList = () => {
    if (savedListsRef.current) {
      savedListsRef.current.handleSaveList(players)
    }
  }

  return (
    <div className={`player-input-container ${showOnlyAddButton ? 'compact-mode' : ''}`}>
      {!showOnlyAddButton && <h2>Add Players</h2>}
      <div className="skill-level-selector">
        <label>Skill Level:</label>
        <div className="skill-buttons">
          <button
            className={`skill-btn ${selectedSkillLevel === 'high' ? 'active' : ''}`}
            onClick={() => handleSkillLevelChange('high')}
          >
            ⭐ High
          </button>
          <button
            className={`skill-btn ${selectedSkillLevel === 'medium' ? 'active' : ''}`}
            onClick={() => handleSkillLevelChange('medium')}
          >
            ⚡ Medium
          </button>
          <button
            className={`skill-btn ${selectedSkillLevel === 'low' ? 'active' : ''}`}
            onClick={() => handleSkillLevelChange('low')}
          >
            🌱 Low
          </button>
        </div>
      </div>
      <div className="input-group">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Enter player name..."
          className="player-input"
        />
        <button onClick={handleAddPlayer} className="btn-add">
          Add Player
        </button>
      </div>

      {players.length > 0 && !showOnlyAddButton && (
        <>
          <div className="players-list">
            <h3>Players ({players.length})</h3>
            <div className="players-grid">
              {players.map((player, index) => {
                const playerName = typeof player === 'string' ? player : player.name
                const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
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
                  <div key={index} className="player-tag" style={{ borderLeft: `4px solid ${skillColors[skillLevel]}` }}>
                    <div className="player-info">
                      <span className="player-name">{playerName}</span>
                      <span className="player-skill" style={{ color: skillColors[skillLevel] }}>
                        {skillLabels[skillLevel]}
                      </span>
                    </div>
                    <div className="player-actions">
                      <select
                        className="skill-select"
                        value={skillLevel}
                        onChange={(e) => handleUpdatePlayerSkill(playerName, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="high">⭐ High</option>
                        <option value="medium">⚡ Medium</option>
                        <option value="low">🌱 Low</option>
                      </select>
                      <button
                        onClick={() => handleRemovePlayer(player)}
                        className="btn-remove"
                        aria-label={`Remove ${playerName}`}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="submit-section">
            <button onClick={handleSubmit} className="btn-submit">
              Divide into Teams
            </button>
            <button onClick={handleSaveList} className="btn-save-list">
              Save List
            </button>
            <button onClick={handleLoadDefaults} className="btn-load-defaults">
              Load Defaults
            </button>
            <button onClick={handleClearAll} className="btn-clear">
              Clear All
            </button>
          </div>
        </>
      )}

      {!showOnlyAddButton && (
        <SavedPlayerLists 
          ref={savedListsRef}
          onLoadList={handleLoadSavedList} 
        />
      )}
    </div>
  )
}

export default PlayerInput

