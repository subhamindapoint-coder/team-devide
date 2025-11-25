/**
 * Application constants
 */

export const TEAM_COLORS = {
  TEAM_1: '#4CAF50', // Green
  TEAM_2: '#2196F3', // Blue
}

export const TOURNAMENT_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
}

export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 50

export const MESSAGES = {
  MIN_PLAYERS_ERROR: `Please enter at least ${MIN_PLAYERS} players`,
  MAX_PLAYERS_ERROR: `Maximum ${MAX_PLAYERS} players allowed`,
  DUPLICATE_PLAYER: 'This player is already added!',
  INVALID_NAME: 'Please enter a valid player name',
  TOURNAMENT_COMPLETE: 'All matches have been completed. Great campaign!',
}

/**
 * Default players list - always loaded
 */
export const DEFAULT_PLAYERS = [
  // Low skill
  { name: 'Shubham', skillLevel: 'low' },
  { name: 'Hiren', skillLevel: 'low' },
  { name: 'dhrumil', skillLevel: 'low' },
  { name: 'Nand', skillLevel: 'low' },
  // Medium skill
  { name: 'Jigar', skillLevel: 'medium' },
  { name: 'kunjan', skillLevel: 'medium' },
  { name: 'viral', skillLevel: 'medium' },
  { name: 'dhaval', skillLevel: 'medium' },
  // High skill
  { name: 'maulin', skillLevel: 'high' },
  { name: 'Rajan', skillLevel: 'high' },
  { name: 'Mehul', skillLevel: 'high' },
  { name: 'Yagnesh', skillLevel: 'high' },
  { name: 'krupesh', skillLevel: 'high' },
  { name: 'Kunj', skillLevel: 'high' },
  { name: 'kathan', skillLevel: 'high' },
]

