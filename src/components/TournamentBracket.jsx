import React, { useState } from 'react'
import './TournamentBracket.css'

function TournamentBracket({ matches, onMatchResult, currentRound }) {
  const [selectedWinners, setSelectedWinners] = useState({})

  const handleWinnerSelect = (matchId, winner) => {
    setSelectedWinners({ ...selectedWinners, [matchId]: winner })
  }

  const handleSubmitResult = (matchId) => {
    const winner = selectedWinners[matchId]
    if (winner) {
      onMatchResult(matchId, winner)
      const newSelected = { ...selectedWinners }
      delete newSelected[matchId]
      setSelectedWinners(newSelected)
    } else {
      alert('Please select a winner for this match')
    }
  }

  return (
    <div className="tournament-bracket">
      <h2>Tournament Campaign</h2>
      <div className="round-info">
        <span className="round-badge">Round {currentRound}</span>
      </div>

      <div className="matches-container">
        {matches.map((match) => (
          <div key={match.id} className={`match-card ${match.completed ? 'completed' : ''}`}>
            <div className="match-header">
              <h3>Match {match.id}</h3>
              {match.completed && (
                <span className="match-status">Completed</span>
              )}
            </div>

            <div className="match-teams">
              <div className={`team-match ${match.winner === 'team1' ? 'winner' : ''}`}>
                <div className="team-match-header">
                  <h4>{match.team1.name}</h4>
                  {match.completed && match.winner === 'team1' && (
                    <span className="winner-badge">🏆 Winner</span>
                  )}
                </div>
                <div className="team-match-players">
                  {match.team1.players.map((player, idx) => {
                    const playerName = typeof player === 'string' ? player : player.name
                    return <span key={idx} className="match-player">{playerName}</span>
                  })}
                </div>
                {!match.completed && (
                  <button
                    onClick={() => handleWinnerSelect(match.id, 'team1')}
                    className={`btn-select ${selectedWinners[match.id] === 'team1' ? 'selected' : ''}`}
                  >
                    Select Winner
                  </button>
                )}
              </div>

              <div className="vs-divider">
                <span>VS</span>
              </div>

              <div className={`team-match ${match.winner === 'team2' ? 'winner' : ''}`}>
                <div className="team-match-header">
                  <h4>{match.team2.name}</h4>
                  {match.completed && match.winner === 'team2' && (
                    <span className="winner-badge">🏆 Winner</span>
                  )}
                </div>
                <div className="team-match-players">
                  {match.team2.players.map((player, idx) => {
                    const playerName = typeof player === 'string' ? player : player.name
                    return <span key={idx} className="match-player">{playerName}</span>
                  })}
                </div>
                {!match.completed && (
                  <button
                    onClick={() => handleWinnerSelect(match.id, 'team2')}
                    className={`btn-select ${selectedWinners[match.id] === 'team2' ? 'selected' : ''}`}
                  >
                    Select Winner
                  </button>
                )}
              </div>
            </div>

            {!match.completed && selectedWinners[match.id] && (
              <div className="match-actions">
                <button
                  onClick={() => handleSubmitResult(match.id)}
                  className="btn-confirm"
                >
                  Confirm Result
                </button>
              </div>
            )}

            {match.completed && (
              <div className="match-result">
                <div className="result-banner">
                  🎉 {match[match.winner].name} Wins! 🎉
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {matches.every(m => m.completed) && (
        <div className="tournament-complete">
          <h2>🎊 Tournament Complete! 🎊</h2>
          <p>All matches have been completed. Great campaign!</p>
        </div>
      )}
    </div>
  )
}

export default TournamentBracket

