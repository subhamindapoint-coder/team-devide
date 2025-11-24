import React from 'react'
import './TeamDisplay.css'
import { getSkillPoints } from '../utils/teamUtils'

function TeamDisplay({ team, teamName, teamColor, captain, shirtColor }) {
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

  // Calculate total team skill points
  const totalPoints = team.reduce((sum, player) => {
    const playerName = typeof player === 'string' ? player : player.name
    const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
    return sum + getSkillPoints(skillLevel)
  }, 0)

  // Get captain name
  const captainName = captain ? (typeof captain === 'string' ? captain : captain.name) : null

  return (
    <div className="team-card" style={{ borderTopColor: teamColor }}>
      <div className="team-header" style={{ background: `linear-gradient(135deg, ${teamColor} 0%, ${teamColor}dd 100%)` }}>
        <div>
          <h3>{teamName}</h3>
          <span className="team-count">{team.length} {team.length === 1 ? 'player' : 'players'}</span>
          {shirtColor && (
            <div className="shirt-color-badge">
              <span className="shirt-icon-wrapper">
                <span className={`shirt-icon shirt-${shirtColor}`}>
                  <span className="shirt-emoji">👕</span>
                </span>
                <span className="shirt-text">
                  <span className="shirt-label">Shirt:</span>
                  <strong className={`shirt-color-${shirtColor}`}>
                    {shirtColor === 'grey' ? 'Grey' : 'White'}
                  </strong>
                </span>
              </span>
            </div>
          )}
          {captainName && (
            <div className="captain-badge">
              👑 Captain: <strong>{captainName}</strong>
            </div>
          )}
        </div>
        {team.length > 0 && (
          <div className="team-points">
            <span className="points-label">Skill Points:</span>
            <span className="points-value">{totalPoints}</span>
          </div>
        )}
      </div>
      <div className="team-players">
        {team.length === 0 ? (
          <p className="empty-team">No players assigned</p>
        ) : (
          team.map((player, index) => {
            const playerName = typeof player === 'string' ? player : player.name
            const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
            const isCaptain = captainName && playerName === captainName
            
            return (
              <div 
                key={index} 
                className={`team-player ${isCaptain ? 'captain-player' : ''}`} 
                style={{ borderLeftColor: teamColor }}
              >
                <span className="player-number">{index + 1}</span>
                <div className="player-info">
                  <span className="player-name">
                    {playerName}
                    {isCaptain && <span className="captain-icon">👑</span>}
                  </span>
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
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default TeamDisplay

