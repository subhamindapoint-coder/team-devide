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
 * @param {Object|null} captain1 - Optional first captain to ensure in team1
 * @param {Object|null} captain2 - Optional second captain to ensure in team2
 * @returns {Object} - Object containing team1 and team2 arrays
 */
export const divideIntoBalancedTeams = (players, captain1 = null, captain2 = null) => {
  if (players.length < 2) {
    throw new Error('At least 2 players are required')
  }

  // Helper function to get player name
  const getPlayerName = (p) => typeof p === 'string' ? p : p.name

  // Find and remove captains from player list
  let remainingPlayers = [...players]
  let cap1 = null
  let cap2 = null

  if (captain1) {
    const cap1Name = getPlayerName(captain1)
    const cap1Index = remainingPlayers.findIndex(p => getPlayerName(p) === cap1Name)
    if (cap1Index !== -1) {
      cap1 = remainingPlayers[cap1Index]
      remainingPlayers.splice(cap1Index, 1)
    }
  }

  if (captain2) {
    const cap2Name = getPlayerName(captain2)
    const cap2Index = remainingPlayers.findIndex(p => getPlayerName(p) === cap2Name)
    if (cap2Index !== -1) {
      cap2 = remainingPlayers[cap2Index]
      remainingPlayers.splice(cap2Index, 1)
    }
  }

  // Separate remaining players by skill level
  const highSkill = remainingPlayers.filter(p => {
    const skillLevel = typeof p === 'string' ? 'medium' : (p.skillLevel || 'medium')
    return skillLevel === 'high'
  })
  const mediumSkill = remainingPlayers.filter(p => {
    const skillLevel = typeof p === 'string' ? 'medium' : (p.skillLevel || 'medium')
    return skillLevel === 'medium'
  })
  const lowSkill = remainingPlayers.filter(p => {
    const skillLevel = typeof p === 'string' ? 'medium' : (p.skillLevel || 'medium')
    return skillLevel === 'low'
  })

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
      const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
      team1Points += getSkillPoints(skillLevel)
    } else {
      team2.push(player)
      const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
      team2Points += getSkillPoints(skillLevel)
    }
  })

  // Distribute medium skill players
  shuffledMedium.forEach((player, index) => {
    if (team1Points <= team2Points) {
      team1.push(player)
      const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
      team1Points += getSkillPoints(skillLevel)
    } else {
      team2.push(player)
      const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
      team2Points += getSkillPoints(skillLevel)
    }
  })

  // Distribute low skill players
  shuffledLow.forEach((player, index) => {
    if (team1Points <= team2Points) {
      team1.push(player)
      const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
      team1Points += getSkillPoints(skillLevel)
    } else {
      team2.push(player)
      const skillLevel = typeof player === 'string' ? 'medium' : (player.skillLevel || 'medium')
      team2Points += getSkillPoints(skillLevel)
    }
  })

  // Add captains to different teams (ensuring they're not in the same team)
  if (cap1) {
    team1.push(cap1)
    const skillLevel = typeof cap1 === 'string' ? 'medium' : (cap1.skillLevel || 'medium')
    team1Points += getSkillPoints(skillLevel)
  }
  if (cap2) {
    team2.push(cap2)
    const skillLevel = typeof cap2 === 'string' ? 'medium' : (cap2.skillLevel || 'medium')
    team2Points += getSkillPoints(skillLevel)
  }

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

