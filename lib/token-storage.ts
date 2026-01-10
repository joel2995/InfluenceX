/**
 * Token Storage utilities for managing user-created tokens in localStorage
 */

export interface CreatedToken {
  id: string
  name: string
  symbol: string
  description: string
  totalSupply: string
  initialPrice: string
  contractAddress: string
  createdAt: string
  category?: string
  image?: string
  // ZKP verification info
  creatorZkpId?: string | null
  isCreatorVerified?: boolean
  creatorAddress?: string
}

const STORAGE_KEY = 'influencex_created_tokens'

/**
 * Get all tokens created by the user from localStorage
 */
export function getCreatedTokens(): CreatedToken[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    return JSON.parse(stored) as CreatedToken[]
  } catch (error) {
    console.error('Error loading created tokens:', error)
    return []
  }
}

/**
 * Save a newly created token to localStorage
 */
export function saveCreatedToken(token: CreatedToken): void {
  if (typeof window === 'undefined') return
  
  try {
    const tokens = getCreatedTokens()
    tokens.push(token)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
  } catch (error) {
    console.error('Error saving token:', error)
  }
}

/**
 * Get a specific token by ID
 */
export function getTokenById(id: string): CreatedToken | undefined {
  return getCreatedTokens().find(token => token.id === id)
}

/**
 * Get a specific token by contract address
 */
export function getTokenByAddress(address: string): CreatedToken | undefined {
  return getCreatedTokens().find(token => 
    token.contractAddress.toLowerCase() === address.toLowerCase()
  )
}

/**
 * Update an existing token
 */
export function updateCreatedToken(id: string, updates: Partial<CreatedToken>): void {
  if (typeof window === 'undefined') return
  
  try {
    const tokens = getCreatedTokens()
    const index = tokens.findIndex(token => token.id === id)
    if (index !== -1) {
      tokens[index] = { ...tokens[index], ...updates }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
    }
  } catch (error) {
    console.error('Error updating token:', error)
  }
}

/**
 * Delete a token by ID
 */
export function deleteCreatedToken(id: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const tokens = getCreatedTokens().filter(token => token.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
  } catch (error) {
    console.error('Error deleting token:', error)
  }
}

/**
 * Clear all created tokens (use with caution)
 */
export function clearCreatedTokens(): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing tokens:', error)
  }
}
