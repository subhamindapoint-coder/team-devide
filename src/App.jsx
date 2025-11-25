import React, { useState, useEffect } from 'react'
import './App.css'
import PlayerInput from './components/PlayerInput'
import PlayerAvailability from './components/PlayerAvailability'
import TeamDisplay from './components/TeamDisplay'
import TournamentBracket from './components/TournamentBracket'
import CoinToss from './components/CoinToss'
import { saveTeams, loadTeams, saveTournamentState, loadTournamentState, loadPlayers } from './utils/storage'
import { divideIntoBalancedTeams, getSkillPoints, selectRandomCaptain } from './utils/teamUtils'
import { DEFAULT_PLAYERS } from './utils/constants'

function calculateTeamPoints(team) {
  return team.reduce((sum, player) => {
    const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
    return sum + getSkillPoints(skillLevel)
  }, 0)
}

function App() {
  const [allPlayers, setAllPlayers] = useState([])
  const [players, setPlayers] = useState([])
  const [team1, setTeam1] = useState([])
  const [team2, setTeam2] = useState([])
  const [captain1, setCaptain1] = useState(null)
  const [captain2, setCaptain2] = useState(null)
  const [team1ShirtColor, setTeam1ShirtColor] = useState(null)
  const [team2ShirtColor, setTeam2ShirtColor] = useState(null)
  const [showCreateTeam, setShowCreateTeam] = useState(false)
  const [showAvailability, setShowAvailability] = useState(false)
  const [playersConfirmed, setPlayersConfirmed] = useState(false) // New state to track if players are confirmed
  const [showCaptainSelection, setShowCaptainSelection] = useState(false) // Show captain selection after confirm
  const [showTeams, setShowTeams] = useState(false)
  const [showCaptains, setShowCaptains] = useState(false)
  const [showCoinToss, setShowCoinToss] = useState(false)
  const [showCaptainSelector, setShowCaptainSelector] = useState(false)
  const [selectingTeam, setSelectingTeam] = useState(null) // 'team1' or 'team2'
  const [preSelectedCaptain1, setPreSelectedCaptain1] = useState(null)
  const [preSelectedCaptain2, setPreSelectedCaptain2] = useState(null)
  const [showAddPlayerSection, setShowAddPlayerSection] = useState(false)
  const [isCreatingTeams, setIsCreatingTeams] = useState(false)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectingTeam && !event.target.closest('.captain-select-wrapper')) {
        setSelectingTeam(null)
      }
    }
    if (selectingTeam) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [selectingTeam])
  const [tournamentStarted, setTournamentStarted] = useState(false)
  const [matches, setMatches] = useState([])
  const [currentRound, setCurrentRound] = useState(0)

  // Load saved data on component mount
  useEffect(() => {
    // Load all players (default or saved)
    const savedPlayers = loadPlayers()
    if (savedPlayers.length === 0) {
      setAllPlayers([...DEFAULT_PLAYERS])
    } else {
      const convertedPlayers = savedPlayers.map(p => 
        typeof p === 'string' ? { name: p, skillLevel: 'medium' } : p
      )
      setAllPlayers(convertedPlayers)
    }

    // Don't auto-load teams - user must click "Create Team" first
    // But if teams exist, load them (for continuity)
    const savedTeams = loadTeams()
    if (savedTeams.team1.length > 0 || savedTeams.team2.length > 0) {
      setTeam1(savedTeams.team1)
      setTeam2(savedTeams.team2)
      setTeam1ShirtColor(savedTeams.team1ShirtColor)
      setTeam2ShirtColor(savedTeams.team2ShirtColor)
      setShowTeams(true)
      setShowCaptains(true)
      const loadedCaptain1 = selectRandomCaptain(savedTeams.team1)
      const loadedCaptain2 = selectRandomCaptain(savedTeams.team2)
      setCaptain1(loadedCaptain1)
      setCaptain2(loadedCaptain2)
    }

    // Only load tournament state if tournament is already started
    const savedState = loadTournamentState()
    if (savedState && savedState.tournamentStarted) {
      setTournamentStarted(savedState.tournamentStarted)
      setMatches(savedState.matches || [])
      setCurrentRound(savedState.currentRound || 0)
    }

    // Show coin toss by default
    setShowCoinToss(true)
  }, [])

  // Save teams whenever they change
  useEffect(() => {
    if (team1.length > 0 || team2.length > 0) {
      saveTeams(team1, team2, team1ShirtColor, team2ShirtColor)
    }
  }, [team1, team2, team1ShirtColor, team2ShirtColor])

  // Save tournament state whenever it changes
  useEffect(() => {
    if (tournamentStarted || matches.length > 0) {
      saveTournamentState({
        tournamentStarted,
        matches,
        currentRound
      })
    }
  }, [tournamentStarted, matches, currentRound])

  const [selectedPlayers, setSelectedPlayers] = useState([])

  const handleCreateTeamClick = () => {
    // Initialize all players as confirmed by default
    setSelectedPlayers(allPlayers.map((_, index) => index))
    setShowAvailability(true)
    setPlayersConfirmed(false)
    setShowCaptainSelection(false)
    setShowAddPlayerSection(false)
  }

  const handleTogglePlayerSelection = (index) => {
    setSelectedPlayers(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index)
      } else {
        return [...prev, index]
      }
    })
  }

  const handleSelectAll = () => {
    if (selectedPlayers.length === allPlayers.length) {
      setSelectedPlayers([])
    } else {
      setSelectedPlayers(allPlayers.map((_, index) => index))
    }
  }

  const handleRemovePlayer = (indexToRemove) => {
    const playerName = typeof allPlayers[indexToRemove] === 'string' 
      ? allPlayers[indexToRemove] 
      : allPlayers[indexToRemove].name
    
    if (window.confirm(`Remove ${playerName} from the list?`)) {
      const updatedPlayers = allPlayers.filter((_, index) => index !== indexToRemove)
      setAllPlayers(updatedPlayers)
      // Update selected players indices
      setSelectedPlayers(prev => 
        prev
          .filter(index => index !== indexToRemove)
          .map(index => index > indexToRemove ? index - 1 : index)
      )
    }
  }

  const handleAvailabilityConfirm = (availablePlayers, preSelectedCap1 = null, preSelectedCap2 = null) => {
    // Convert to player objects if needed
    const playersWithSkill = availablePlayers.map(p => 
      typeof p === 'string' ? { name: p, skillLevel: 'medium' } : p
    )

    // Divide into balanced teams based on skill levels
    // Pass captains to ensure they're in different teams
    const { team1: newTeam1, team2: newTeam2 } = divideIntoBalancedTeams(
      playersWithSkill, 
      preSelectedCap1, 
      preSelectedCap2
    )

    // Assign captains - use preselected if available, otherwise random
    let newCaptain1, newCaptain2
    
    if (preSelectedCap1 && preSelectedCap2) {
      // Both captains preselected - they're already in different teams
      const cap1Name = typeof preSelectedCap1 === 'string' ? preSelectedCap1 : preSelectedCap1.name
      const cap2Name = typeof preSelectedCap2 === 'string' ? preSelectedCap2 : preSelectedCap2.name
      
      // Find which team each captain is in
      const cap1InTeam1 = newTeam1.some(p => {
        const pName = typeof p === 'string' ? p : p.name
        return pName === cap1Name
      })
      
      if (cap1InTeam1) {
        newCaptain1 = preSelectedCap1
        newCaptain2 = preSelectedCap2
      } else {
        // cap1 is in team2, cap2 is in team1
        newCaptain1 = preSelectedCap2
        newCaptain2 = preSelectedCap1
      }
    } else if (preSelectedCap1) {
      // Only captain 1 preselected
      const cap1Name = typeof preSelectedCap1 === 'string' ? preSelectedCap1 : preSelectedCap1.name
      const cap1InTeam1 = newTeam1.some(p => {
        const pName = typeof p === 'string' ? p : p.name
        return pName === cap1Name
      })
      
      if (cap1InTeam1) {
        newCaptain1 = preSelectedCap1
        newCaptain2 = selectRandomCaptain(newTeam2)
      } else {
        newCaptain2 = preSelectedCap1
        newCaptain1 = selectRandomCaptain(newTeam1)
      }
    } else if (preSelectedCap2) {
      // Only captain 2 preselected
      const cap2Name = typeof preSelectedCap2 === 'string' ? preSelectedCap2 : preSelectedCap2.name
      const cap2InTeam2 = newTeam2.some(p => {
        const pName = typeof p === 'string' ? p : p.name
        return pName === cap2Name
      })
      
      if (cap2InTeam2) {
        newCaptain2 = preSelectedCap2
        newCaptain1 = selectRandomCaptain(newTeam1)
      } else {
        newCaptain1 = preSelectedCap2
        newCaptain2 = selectRandomCaptain(newTeam2)
      }
    } else {
      // No preselected captains, use random
      newCaptain1 = selectRandomCaptain(newTeam1)
      newCaptain2 = selectRandomCaptain(newTeam2)
    }

    // Randomly assign shirt colors (Grey and White)
    const colors = ['grey', 'white']
    const shuffledColors = [...colors].sort(() => Math.random() - 0.5)
    const newTeam1Shirt = shuffledColors[0]
    const newTeam2Shirt = shuffledColors[1]

    setPlayers(playersWithSkill)
    setTeam1(newTeam1)
    setTeam2(newTeam2)
    setCaptain1(newCaptain1)
    setCaptain2(newCaptain2)
    setTeam1ShirtColor(newTeam1Shirt)
    setTeam2ShirtColor(newTeam2Shirt)
    setShowAvailability(false)
    setPlayersConfirmed(false)
    setShowCaptainSelection(false)
    setShowTeams(true)
    setShowCaptains(true)
    setShowCoinToss(true) // Show coin toss after teams and captains are set
    setPreSelectedCaptain1(null)
    setPreSelectedCaptain2(null)
    
    // Clear saved tournament state when new teams are created
    saveTournamentState({
      tournamentStarted: false,
      matches: [],
      currentRound: 0
    })
  }

  const startTournament = () => {
    if (team1.length === 0 || team2.length === 0) {
      alert('Please divide players into teams first')
      return
    }

    // Create initial matches for the tournament
    const initialMatches = [
      {
        id: 1,
        round: 1,
        team1: { name: 'Team 1', players: team1, score: 0 },
        team2: { name: 'Team 2', players: team2, score: 0 },
        winner: null,
        completed: false
      }
    ]

    setMatches(initialMatches)
    setCurrentRound(1)
    setTournamentStarted(true)
  }

  const handleMatchResult = (matchId, winner) => {
    setMatches(prevMatches =>
      prevMatches.map(match =>
        match.id === matchId
          ? { ...match, winner, completed: true }
          : match
      )
    )
  }

  const resetTournament = () => {
    setTournamentStarted(false)
    setMatches([])
    setCurrentRound(0)
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🏆 Team Tournament</h1>
          <p>Divide players into teams and start your campaign!</p>
        </header>

        {!tournamentStarted ? (
          <>
            {/* Coin Toss - Show only after teams are created */}
            {showTeams && showCoinToss && (
              <CoinToss />
            )}

            {/* Step 1: Create Team Button - Only show when no teams created */}
            {!showTeams && !showAvailability && (
              <div className="create-team-section">
                <button className="btn btn-create-team" onClick={handleCreateTeamClick}>
                  🏆 Create Teams
                </button>
                <p className="create-team-info">Click to view all players and create balanced teams</p>
              </div>
            )}

            {/* Step 2: Show All Players List with Toggle Buttons and Confirm Button */}
            {showAvailability && !playersConfirmed && (
              <div className="players-confirm-section">
                <div className="players-confirm-header">
                  <h2>Confirm Players ({selectedPlayers.length} of {allPlayers.length} confirmed)</h2>
                  <div className="header-buttons">
                    <button 
                      className="btn-select-all"
                      onClick={handleSelectAll}
                    >
                      {selectedPlayers.length === allPlayers.length ? 'Deselect All' : 'Select All'}
                    </button>
                    {selectedPlayers.length < allPlayers.length && (
                      <button 
                        className="btn-reset-selection"
                        onClick={() => {
                          // Reset to default: select all players
                          setSelectedPlayers(allPlayers.map((_, index) => index))
                        }}
                        title="Reset to default selection (all players)"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
                <div className="players-confirm-list">
                  {allPlayers.map((player, index) => {
                    const playerName = typeof player === 'string' ? player : player.name
                    const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
                    const isConfirmed = selectedPlayers.includes(index)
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
                      <div 
                        key={index} 
                        className={`player-confirm-item ${isConfirmed ? 'confirmed' : 'not-confirmed'}`}
                      >
                        <span className="player-number">{index + 1}</span>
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
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            checked={isConfirmed}
                            onChange={() => handleTogglePlayerSelection(index)}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    )
                  })}
                </div>

                <div className="add-player-button-section">
                  <button 
                    className="btn btn-add-player-toggle"
                    onClick={() => setShowAddPlayerSection(!showAddPlayerSection)}
                    title={showAddPlayerSection ? 'Hide Add Player' : 'Add Player'}
                  >
                    {showAddPlayerSection ? '▼ Hide' : '+ Add Player'}
                  </button>
                </div>

                {showAddPlayerSection && (
                  <div className="add-player-section">
                    <h3>Add New Player</h3>
                    <PlayerInput 
                      onSubmit={(playerList) => {
                        // Get only the newly added players
                        const currentPlayerNames = allPlayers.map(p => 
                          typeof p === 'string' ? p : p.name
                        )
                        const newPlayers = playerList.filter(p => {
                          const playerName = typeof p === 'string' ? p : p.name
                          return !currentPlayerNames.includes(playerName)
                        })
                        
                        if (newPlayers.length > 0) {
                          const convertedNewPlayers = newPlayers.map(p => 
                            typeof p === 'string' ? { name: p, skillLevel: 'medium' } : p
                          )
                          const updatedPlayers = [...allPlayers, ...convertedNewPlayers]
                          setAllPlayers(updatedPlayers)
                          // Auto-confirm newly added players
                          const newIndices = convertedNewPlayers.map((_, idx) => 
                            allPlayers.length + idx
                          )
                          setSelectedPlayers(prev => [...prev, ...newIndices])
                        }
                        setShowAddPlayerSection(false)
                      }}
                      showOnlyAddButton={true}
                    />
                  </div>
                )}

                <div className="confirm-actions">
                  <button 
                    className="btn btn-back"
                    onClick={() => {
                      setShowAvailability(false)
                      setSelectedPlayers([])
                      setPlayersConfirmed(false)
                      setShowCaptainSelection(false)
                      setPreSelectedCaptain1(null)
                      setPreSelectedCaptain2(null)
                      setShowAddPlayerSection(false)
                    }}
                  >
                    ← Back
                  </button>
                  <button 
                    className="btn btn-confirm-players"
                    onClick={() => {
                      if (selectedPlayers.length < 2) {
                        alert('Please confirm at least 2 players')
                        return
                      }
                      setPlayersConfirmed(true)
                      setShowCaptainSelection(true)
                    }}
                    disabled={selectedPlayers.length < 2}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Captain Selection - Show only after players are confirmed */}
            {showAvailability && playersConfirmed && showCaptainSelection && (
              <div className="captain-selection-card">
                <div className="captain-preselection-section">
                  <h3>Select Captains</h3>
                  <p className="captain-preselection-info">Choose captains from confirmed players. They will be assigned to teams after division. If not selected, captains will be randomly chosen.</p>
                  <div className="captain-preselection-buttons">
                    <div className="captain-select-wrapper">
                      <button 
                        className={`btn btn-select-captain-preselect ${preSelectedCaptain1 ? 'selected' : ''}`}
                        onClick={() => {
                          if (preSelectedCaptain1) {
                            setPreSelectedCaptain1(null)
                            setSelectingTeam(null)
                          } else {
                            setSelectingTeam(selectingTeam === 'preselect1' ? null : 'preselect1')
                          }
                        }}
                      >
                        {preSelectedCaptain1 
                          ? `Captain 1: ${typeof preSelectedCaptain1 === 'string' ? preSelectedCaptain1 : preSelectedCaptain1.name}` 
                          : 'Captain 1'}
                        <span className="dropdown-arrow">▼</span>
                      </button>
                      {selectingTeam === 'preselect1' && (
                        <div className="captain-dropdown">
                          {selectedPlayers.map((playerIndex) => {
                            const player = allPlayers[playerIndex]
                            const playerName = typeof player === 'string' ? player : player.name
                            const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
                            const isHighSkill = skillLevel === 'high'
                            const isSelected = preSelectedCaptain1 && 
                              (typeof preSelectedCaptain1 === 'string' 
                                ? preSelectedCaptain1 
                                : preSelectedCaptain1.name) === playerName
                            
                            // Exclude captain 2 if already selected
                            const isCaptain2 = preSelectedCaptain2 && 
                              (typeof preSelectedCaptain2 === 'string' 
                                ? preSelectedCaptain2 
                                : preSelectedCaptain2.name) === playerName
                            
                            if (isCaptain2) return null
                            
                            return (
                              <button
                                key={playerIndex}
                                className={`captain-dropdown-option ${isHighSkill ? 'high-skill' : ''} ${isSelected ? 'selected' : ''}`}
                                onClick={() => {
                                  setPreSelectedCaptain1(player)
                                  setSelectingTeam(null)
                                }}
                              >
                                <span className="captain-option-name">{playerName}</span>
                                {isHighSkill && <span className="captain-option-badge">⭐ High</span>}
                                {isSelected && <span className="current-badge">✓</span>}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                    <div className="captain-select-wrapper">
                      <button 
                        className={`btn btn-select-captain-preselect ${preSelectedCaptain2 ? 'selected' : ''}`}
                        onClick={() => {
                          if (preSelectedCaptain2) {
                            setPreSelectedCaptain2(null)
                            setSelectingTeam(null)
                          } else {
                            setSelectingTeam(selectingTeam === 'preselect2' ? null : 'preselect2')
                          }
                        }}
                      >
                        {preSelectedCaptain2 
                          ? `Captain 2: ${typeof preSelectedCaptain2 === 'string' ? preSelectedCaptain2 : preSelectedCaptain2.name}` 
                          : 'Captain 2'}
                        <span className="dropdown-arrow">▼</span>
                      </button>
                      {selectingTeam === 'preselect2' && (
                        <div className="captain-dropdown">
                          {selectedPlayers.map((playerIndex) => {
                            const player = allPlayers[playerIndex]
                            const playerName = typeof player === 'string' ? player : player.name
                            const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
                            const isHighSkill = skillLevel === 'high'
                            const isSelected = preSelectedCaptain2 && 
                              (typeof preSelectedCaptain2 === 'string' 
                                ? preSelectedCaptain2 
                                : preSelectedCaptain2.name) === playerName
                            
                            // Exclude captain 1 if already selected
                            const isCaptain1 = preSelectedCaptain1 && 
                              (typeof preSelectedCaptain1 === 'string' 
                                ? preSelectedCaptain1 
                                : preSelectedCaptain1.name) === playerName
                            
                            if (isCaptain1) return null
                            
                            return (
                              <button
                                key={playerIndex}
                                className={`captain-dropdown-option ${isHighSkill ? 'high-skill' : ''} ${isSelected ? 'selected' : ''}`}
                                onClick={() => {
                                  setPreSelectedCaptain2(player)
                                  setSelectingTeam(null)
                                }}
                              >
                                <span className="captain-option-name">{playerName}</span>
                                {isHighSkill && <span className="captain-option-badge">⭐ High</span>}
                                {isSelected && <span className="current-badge">✓</span>}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                    <button 
                      className="btn btn-random-captain-preselect"
                      onClick={() => {
                        const availablePlayers = selectedPlayers.map(index => allPlayers[index])
                        const highSkillPlayers = availablePlayers.filter(p => {
                          const skillLevel = typeof p === 'string' ? 'medium' : (p.skillLevel || 'medium')
                          return skillLevel === 'high'
                        })
                        
                        if (highSkillPlayers.length >= 2) {
                          const shuffled = [...highSkillPlayers].sort(() => Math.random() - 0.5)
                          setPreSelectedCaptain1(shuffled[0])
                          setPreSelectedCaptain2(shuffled[1])
                        } else if (availablePlayers.length >= 2) {
                          const shuffled = [...availablePlayers].sort(() => Math.random() - 0.5)
                          setPreSelectedCaptain1(shuffled[0])
                          setPreSelectedCaptain2(shuffled[1])
                        }
                      }}
                      disabled={selectedPlayers.length < 2}
                    >
                      🎲 Random Select Both
                    </button>
                  </div>
                </div>

                {/* Step 4: Confirm Button */}
                <div className="create-team-actions">
                  <button 
                    className="btn btn-back"
                    onClick={() => {
                      setPlayersConfirmed(false)
                      setShowCaptainSelection(false)
                    }}
                  >
                    ← Back
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      setIsCreatingTeams(true)
                      setTimeout(() => {
                        const confirmedPlayers = selectedPlayers.map(index => allPlayers[index])
                        handleAvailabilityConfirm(confirmedPlayers, preSelectedCaptain1, preSelectedCaptain2)
                        setIsCreatingTeams(false)
                      }, 2000)
                    }}
                    disabled={isCreatingTeams || (!preSelectedCaptain1 && !preSelectedCaptain2)}
                  >
                    Confirm
                  </button>
                </div>

                {/* Loading Animation Overlay */}
                {isCreatingTeams && (
                  <div className="loading-overlay">
                    <div className="loading-content">
                      <div className="magic-spinner">✨</div>
                      <h3>Creating Teams...</h3>
                      <p>Waiting for magic ✨</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Teams Display */}
            {showTeams && (
              <>
                {(() => {
                  const team1Points = calculateTeamPoints(team1)
                  const team2Points = calculateTeamPoints(team2)
                  const balanceDiff = Math.abs(team1Points - team2Points)
                  return (
                    <div className="balance-indicator">
                      <div className="balance-info">
                        <span className="balance-label">Team Balance:</span>
                        <span className={`balance-status ${balanceDiff <= 1 ? 'balanced' : 'unbalanced'}`}>
                          {balanceDiff <= 1 ? '✓ Balanced' : `Difference: ${balanceDiff} points`}
                        </span>
                      </div>
                    </div>
                  )
                })()}
                <div className="teams-section">
                  <div className="team-wrapper">
                    {team1ShirtColor && (
                      <div className="shirt-color-display">
                        <span className="shirt-icon-wrapper">
                          <span className={`shirt-icon shirt-${team1ShirtColor}`}>
                            <span className="shirt-emoji">👕</span>
                          </span>
                          <span className="shirt-text">
                            <span className="shirt-label">Shirt:</span>
                            <strong className={`shirt-color-${team1ShirtColor}`}>
                              {team1ShirtColor === 'grey' ? 'Grey' : 'White'}
                            </strong>
                          </span>
                        </span>
                      </div>
                    )}
                    <TeamDisplay 
                      team={team1} 
                      teamName="Team 1" 
                      teamColor="#4CAF50" 
                      captain={showCaptains ? captain1 : null}
                      shirtColor={null}
                    />
                  </div>
                  <div className="team-wrapper">
                    {team2ShirtColor && (
                      <div className="shirt-color-display">
                        <span className="shirt-icon-wrapper">
                          <span className={`shirt-icon shirt-${team2ShirtColor}`}>
                            <span className="shirt-emoji">👕</span>
                          </span>
                          <span className="shirt-text">
                            <span className="shirt-label">Shirt:</span>
                            <strong className={`shirt-color-${team2ShirtColor}`}>
                              {team2ShirtColor === 'grey' ? 'Grey' : 'White'}
                            </strong>
                          </span>
                        </span>
                      </div>
                    )}
                    <TeamDisplay 
                      team={team2} 
                      teamName="Team 2" 
                      teamColor="#2196F3" 
                      captain={showCaptains ? captain2 : null}
                      shirtColor={null}
                    />
                  </div>
                </div>
                
                {/* Step 4 & 5: Captains selection and action buttons */}
                {showCaptains && (
                  <>
                    {!captain1 || !captain2 ? (
                      <div className="captain-selection-prompt">
                        <h3>Select Captains</h3>
                        <p>Choose captains for each team from high skill players</p>
                        <div className="captain-selection-buttons">
                          <button 
                            className="btn btn-select-captain"
                            onClick={() => {
                              setSelectingTeam('team1')
                              setShowCaptainSelector(true)
                            }}
                          >
                            Select Team 1 Captain
                          </button>
                          <button 
                            className="btn btn-select-captain"
                            onClick={() => {
                              setSelectingTeam('team2')
                              setShowCaptainSelector(true)
                            }}
                          >
                            Select Team 2 Captain
                          </button>
                          <button 
                            className="btn btn-random-captain"
                            onClick={() => {
                              const newCaptain1 = selectRandomCaptain(team1)
                              const newCaptain2 = selectRandomCaptain(team2)
                              setCaptain1(newCaptain1)
                              setCaptain2(newCaptain2)
                            }}
                          >
                            🎲 Random Select Both
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="action-buttons">
                        <button className="btn btn-secondary" onClick={() => {
                          setTeam1([])
                          setTeam2([])
                          setCaptain1(null)
                          setCaptain2(null)
                          setTeam1ShirtColor(null)
                          setTeam2ShirtColor(null)
                          setShowTeams(false)
                          setShowCaptains(false)
                          setShowAvailability(false)
                          saveTeams([], [])
                          saveTournamentState({
                            tournamentStarted: false,
                            matches: [],
                            currentRound: 0
                          })
                        }}>
                          Reset Teams
                        </button>
                      </div>
                    )}
                  </>
                )}

                {/* Captain Selector Modal */}
                {showCaptainSelector && (
                  <div className="captain-selector-modal" onClick={() => setShowCaptainSelector(false)}>
                    <div className="captain-selector-content" onClick={(e) => e.stopPropagation()}>
                      <h3>Select Captain {
                        selectingTeam === 'preselect1' ? '1' : 
                        selectingTeam === 'preselect2' ? '2' :
                        selectingTeam === 'team1' ? 'for Team 1' : 'for Team 2'
                      }</h3>
                      <p className="captain-selector-info">
                        {selectingTeam === 'preselect1' || selectingTeam === 'preselect2' 
                          ? 'Choose a captain from selected players. They will be assigned to teams after division.'
                          : 'Choose a captain from high skill players (or any player if no high skill players available)'}
                      </p>
                      <div className="captain-options-list">
                        {(selectingTeam === 'preselect1' || selectingTeam === 'preselect2') 
                          ? selectedPlayers.map((playerIndex) => {
                              const player = allPlayers[playerIndex]
                              const playerName = typeof player === 'string' ? player : player.name
                              const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
                              const isHighSkill = skillLevel === 'high'
                              const isCurrentCaptain = (selectingTeam === 'preselect1' ? preSelectedCaptain1 : preSelectedCaptain2) && 
                                (typeof (selectingTeam === 'preselect1' ? preSelectedCaptain1 : preSelectedCaptain2) === 'string' 
                                  ? (selectingTeam === 'preselect1' ? preSelectedCaptain1 : preSelectedCaptain2) 
                                  : (selectingTeam === 'preselect1' ? preSelectedCaptain1 : preSelectedCaptain2).name) === playerName
                              
                              // Exclude the other captain
                              const otherCaptain = selectingTeam === 'preselect1' ? preSelectedCaptain2 : preSelectedCaptain1
                              const isOtherCaptain = otherCaptain && 
                                (typeof otherCaptain === 'string' 
                                  ? otherCaptain 
                                  : otherCaptain.name) === playerName
                              
                              if (isOtherCaptain) return null
                              
                              return (
                                <button
                                  key={playerIndex}
                                  className={`captain-option ${isHighSkill ? 'high-skill' : ''} ${isCurrentCaptain ? 'current-captain' : ''}`}
                                  onClick={() => {
                                    if (selectingTeam === 'preselect1') {
                                      setPreSelectedCaptain1(player)
                                    } else {
                                      setPreSelectedCaptain2(player)
                                    }
                                    setShowCaptainSelector(false)
                                    setSelectingTeam(null)
                                  }}
                                >
                                  <span className="captain-option-name">{playerName}</span>
                                  {isHighSkill && <span className="captain-option-badge">⭐ High</span>}
                                  {isCurrentCaptain && <span className="current-badge">👑 Current</span>}
                                </button>
                              )
                            })
                          : (selectingTeam === 'team1' ? team1 : team2).map((player, index) => {
                              const playerName = typeof player === 'string' ? player : player.name
                              const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
                              const isHighSkill = skillLevel === 'high'
                              const isCurrentCaptain = (selectingTeam === 'team1' ? captain1 : captain2) && 
                                (typeof (selectingTeam === 'team1' ? captain1 : captain2) === 'string' 
                                  ? (selectingTeam === 'team1' ? captain1 : captain2) 
                                  : (selectingTeam === 'team1' ? captain1 : captain2).name) === playerName
                              
                              // Exclude the other team's captain
                              const otherTeamCaptain = selectingTeam === 'team1' ? captain2 : captain1
                              const isOtherTeamCaptain = otherTeamCaptain && 
                                (typeof otherTeamCaptain === 'string' 
                                  ? otherTeamCaptain 
                                  : otherTeamCaptain.name) === playerName
                              
                              if (isOtherTeamCaptain) return null
                              
                              return (
                                <button
                                  key={index}
                                  className={`captain-option ${isHighSkill ? 'high-skill' : ''} ${isCurrentCaptain ? 'current-captain' : ''}`}
                                  onClick={() => {
                                    if (selectingTeam === 'team1') {
                                      setCaptain1(player)
                                    } else {
                                      setCaptain2(player)
                                    }
                                    setShowCaptainSelector(false)
                                    setSelectingTeam(null)
                                  }}
                                >
                                  <span className="captain-option-name">{playerName}</span>
                                  {isHighSkill && <span className="captain-option-badge">⭐ High</span>}
                                  {isCurrentCaptain && <span className="current-badge">👑 Current</span>}
                                </button>
                              )
                            })}
                      </div>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => {
                          setShowCaptainSelector(false)
                          setSelectingTeam(null)
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Player Management Section - Only show when not in team creation flow */}
            {/* {!showAvailability && !showTeams && (
              <div className="player-management-section">
                <PlayerInput onSubmit={(playerList) => {
                  const convertedPlayers = playerList.map(p => 
                    typeof p === 'string' ? { name: p, skillLevel: 'medium' } : p
                  )
                  setAllPlayers(convertedPlayers)
                }} />
              </div>
            )} */}
          </>
        ) : (
          <>
            <TournamentBracket 
              matches={matches}
              onMatchResult={handleMatchResult}
              currentRound={currentRound}
            />
            <div className="action-buttons">
              <button className="btn btn-secondary" onClick={resetTournament}>
                Back to Team Setup
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App

