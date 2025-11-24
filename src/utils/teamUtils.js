/**
 * Utility functions for team management and tournament operations
 */

/**
 * Shuffles an array randomly using Fisher-Yates algorithm
 * @param {Array} array - The array to shuffle
 * @returns {Array} - A new shuffled array
 */
export const shuffleArray = (array) => {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * Gets skill level points for balancing
 * @param {string} skillLevel - Skill level (high, medium, low)
 * @returns {number} - Points value
 */
export const getSkillPoints = (skillLevel) => {
  const points = {
    'high': 3,
    'medium': 2,
    'low': 1
  }
  return points[skillLevel] || 2 // Default to medium if invalid
}

/**
 * Divides players into two balanced teams based on skill levels
 * @param {Array<Object>} players - Array of player objects with {name, skillLevel}
 * @returns {Object} - Object containing team1 and team2 arrays
 */
export const divideIntoBalancedTeams = (players) => {
  if (players.length < 2) {
    throw new Error('At least 2 players are required')
  }

  // Separate players by skill level
  const highSkill = players.filter(p => p.skillLevel === 'high')
  const mediumSkill = players.filter(p => p.skillLevel === 'medium')
  const lowSkill = players.filter(p => p.skillLevel === 'low')

  // Shuffle each group
  const shuffledHigh = shuffleArray(highSkill)
  const shuffledMedium = shuffleArray(mediumSkill)
  const shuffledLow = shuffleArray(lowSkill)

  const team1 = []
  const team2 = []
  let team1Points = 0
  let team2Points = 0

  // Distribute high skill players first (alternating)
  shuffledHigh.forEach((player, index) => {
    if (index % 2 === 0) {
      team1.push(player)
      team1Points += getSkillPoints(player.skillLevel)
    } else {
      team2.push(player)
      team2Points += getSkillPoints(player.skillLevel)
    }
  })

  // Distribute medium skill players
  shuffledMedium.forEach((player, index) => {
    if (team1Points <= team2Points) {
      team1.push(player)
      team1Points += getSkillPoints(player.skillLevel)
    } else {
      team2.push(player)
      team2Points += getSkillPoints(player.skillLevel)
    }
  })

  // Distribute low skill players
  shuffledLow.forEach((player, index) => {
    if (team1Points <= team2Points) {
      team1.push(player)
      team1Points += getSkillPoints(player.skillLevel)
    } else {
      team2.push(player)
      team2Points += getSkillPoints(player.skillLevel)
    }
  })

  // Shuffle final teams for randomness while maintaining balance
  return {
    team1: shuffleArray(team1),
    team2: shuffleArray(team2),
    team1Points,
    team2Points
  }
}

/**
 * Divides players into two balanced teams (legacy function for backward compatibility)
 * @param {Array<string>} players - Array of player names
 * @returns {Object} - Object containing team1 and team2 arrays
 */
export const divideIntoTeams = (players) => {
  if (players.length < 2) {
    throw new Error('At least 2 players are required')
  }

  const shuffled = shuffleArray(players)
  const mid = Math.ceil(shuffled.length / 2)
  
  return {
    team1: shuffled.slice(0, mid),
    team2: shuffled.slice(mid)
  }
}

/**
 * Validates if a player name is valid
 * @param {string} name - Player name to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidPlayerName = (name) => {
  return name && name.trim().length > 0 && name.trim().length <= 50
}

/**
 * Checks if all matches in a tournament are completed
 * @param {Array} matches - Array of match objects
 * @returns {boolean} - True if all matches are completed
 */
export const areAllMatchesCompleted = (matches) => {
  return matches.length > 0 && matches.every(match => match.completed)
}

/**
 * Randomly selects a captain from high skill players in a team
 * @param {Array<Object>} team - Array of player objects
 * @returns {Object|null} - Selected captain player object or null if no high skill players
 */
export const selectRandomCaptain = (team) => {
  const highSkillPlayers = team.filter(player => {
    const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
    return skillLevel === 'high'
  })
  
  if (highSkillPlayers.length === 0) {
    // If no high skill players, select randomly from all players
    return team.length > 0 ? team[Math.floor(Math.random() * team.length)] : null
  }
  
  // Randomly select from high skill players
  const randomIndex = Math.floor(Math.random() * highSkillPlayers.length)
  return highSkillPlayers[randomIndex]
}

