import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { Discussion, Reply, DiscussionFilters } from '../types'
import { discussionService } from '../services/DiscussionService'

interface DiscussionContextType {
  discussions: Discussion[]
  loading: boolean
  error: string | null
  filters: DiscussionFilters
  setFilters: (filters: DiscussionFilters) => void
  refreshDiscussions: () => Promise<void>
  createDiscussion: (discussion: Omit<Discussion, 'id' | 'createdAt' | 'updatedAt' | 'replyCount' | 'views'>) => Promise<void>
  updateDiscussion: (id: string, updates: Partial<Discussion>) => Promise<void>
  deleteDiscussion: (id: string) => Promise<void>
}

const DiscussionContext = createContext<DiscussionContextType | undefined>(undefined)

export const useDiscussionContext = () => {
  const context = useContext(DiscussionContext)
  if (!context) {
    throw new Error('useDiscussionContext must be used within DiscussionProvider')
  }
  return context
}

interface DiscussionProviderProps {
  children: ReactNode
}

// TODO: Decide whether Context API is sufficient or if we should migrate to Redux/Zustand
// Context works well for current scope, but may become unwieldy with more complex state
// Trade-off: Simplicity vs. scalability and dev tools
export const DiscussionProvider: React.FC<DiscussionProviderProps> = ({ children }) => {
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<DiscussionFilters>({ sortBy: 'recent' })
  
  // TODO: Consider whether filters dependency should trigger immediate refresh
  // or if we should debounce/throttle to avoid excessive API calls
  // Current approach is simple but may be inefficient with rapid filter changes
  const refreshDiscussions = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await discussionService.getDiscussions(filters)
      setDiscussions(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load discussions')
    } finally {
      setLoading(false)
    }
  }, [filters])
  
  useEffect(() => {
    refreshDiscussions()
  }, [refreshDiscussions])
  
  const createDiscussion = async (discussion: Omit<Discussion, 'id' | 'createdAt' | 'updatedAt' | 'replyCount' | 'views'>) => {
    try {
      await discussionService.createDiscussion(discussion)
      await refreshDiscussions()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create discussion')
      throw err
    }
  }
  
  const updateDiscussion = async (id: string, updates: Partial<Discussion>) => {
    try {
      await discussionService.updateDiscussion(id, updates)
      await refreshDiscussions()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update discussion')
      throw err
    }
  }
  
  const deleteDiscussion = async (id: string) => {
    try {
      await discussionService.deleteDiscussion(id)
      await refreshDiscussions()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete discussion')
      throw err
    }
  }
  
  return (
    <DiscussionContext.Provider
      value={{
        discussions,
        loading,
        error,
        filters,
        setFilters,
        refreshDiscussions,
        createDiscussion,
        updateDiscussion,
        deleteDiscussion
      }}
    >
      {children}
    </DiscussionContext.Provider>
  )
}

