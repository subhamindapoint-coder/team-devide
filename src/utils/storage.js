/**
 * LocalStorage utility functions for persisting tournament data
 */

const STORAGE_KEYS = {
  PLAYERS: 'tournament_players',
  TEAMS: 'tournament_teams',
  TOURNAMENT_STATE: 'tournament_state',
  SAVED_PLAYER_LISTS: 'saved_player_lists'
}

/**
 * Save players list to localStorage
 * @param {Array<Object|string>} players - Array of player objects {name, skillLevel} or player names (for backward compatibility)
 */
export const savePlayers = (players) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players))
  } catch (error) {
    console.error('Error saving players:', error)
  }
}

/**
 * Load players list from localStorage
 * @returns {Array<Object|string>} Array of player objects or names, or empty array
 */
export const loadPlayers = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PLAYERS)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error('Error loading players:', error)
    return []
  }
}

/**
 * Save teams to localStorage
 * @param {Array<string>} team1 - First team players
 * @param {Array<string>} team2 - Second team players
 * @param {string} team1ShirtColor - First team shirt color
 * @param {string} team2ShirtColor - Second team shirt color
 */
export const saveTeams = (team1, team2, team1ShirtColor = null, team2ShirtColor = null) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify({ 
      team1, 
      team2, 
      team1ShirtColor, 
      team2ShirtColor 
    }))
  } catch (error) {
    console.error('Error saving teams:', error)
  }
}

/**
 * Load teams from localStorage
 * @returns {Object} Object with team1, team2, team1ShirtColor, and team2ShirtColor
 */
export const loadTeams = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.TEAMS)
    if (saved) {
      const parsed = JSON.parse(saved)
      return {
        team1: parsed.team1 || [],
        team2: parsed.team2 || [],
        team1ShirtColor: parsed.team1ShirtColor || null,
        team2ShirtColor: parsed.team2ShirtColor || null
      }
    }
    return { team1: [], team2: [], team1ShirtColor: null, team2ShirtColor: null }
  } catch (error) {
    console.error('Error loading teams:', error)
    return { team1: [], team2: [], team1ShirtColor: null, team2ShirtColor: null }
  }
}

/**
 * Save tournament state to localStorage
 * @param {Object} state - Tournament state object
 */
export const saveTournamentState = (state) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TOURNAMENT_STATE, JSON.stringify(state))
  } catch (error) {
    console.error('Error saving tournament state:', error)
  }
}

/**
 * Load tournament state from localStorage
 * @returns {Object} Tournament state object
 */
export const loadTournamentState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.TOURNAMENT_STATE)
    return saved ? JSON.parse(saved) : null
  } catch (error) {
    console.error('Error loading tournament state:', error)
    return null
  }
}

/**
 * Save a named player list for later use
 * @param {string} listName - Name for the player list
 * @param {Array<string>} players - Array of player names
 */
export const savePlayerList = (listName, players) => {
  try {
    const savedLists = getSavedPlayerLists()
    savedLists[listName] = {
      players,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem(STORAGE_KEYS.SAVED_PLAYER_LISTS, JSON.stringify(savedLists))
  } catch (error) {
    console.error('Error saving player list:', error)
  }
}

/**
 * Get all saved player lists
 * @returns {Object} Object with list names as keys
 */
export const getSavedPlayerLists = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SAVED_PLAYER_LISTS)
    return saved ? JSON.parse(saved) : {}
  } catch (error) {
    console.error('Error loading saved player lists:', error)
    return {}
  }
}

/**
 * Load a specific player list by name
 * @param {string} listName - Name of the player list
 * @returns {Array<string>} Array of player names or null
 */
export const loadPlayerList = (listName) => {
  try {
    const savedLists = getSavedPlayerLists()
    return savedLists[listName]?.players || null
  } catch (error) {
    console.error('Error loading player list:', error)
    return null
  }
}

/**
 * Delete a saved player list
 * @param {string} listName - Name of the player list to delete
 */
export const deletePlayerList = (listName) => {
  try {
    const savedLists = getSavedPlayerLists()
    delete savedLists[listName]
    localStorage.setItem(STORAGE_KEYS.SAVED_PLAYER_LISTS, JSON.stringify(savedLists))
  } catch (error) {
    console.error('Error deleting player list:', error)
  }
}

/**
 * Clear all tournament data from localStorage
 */
export const clearAllData = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key)
    })
  } catch (error) {
    console.error('Error clearing data:', error)
  }
}

