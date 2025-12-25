import { Discussion, Reply, DiscussionFilters } from '../types'

// TODO: Determine if this interface abstraction is over-engineering for localStorage
// or valuable forward-thinking for future API migration
// The interface adds complexity but enables easy backend swap
export interface IDiscussionService {
  getDiscussions(filters?: DiscussionFilters): Promise<Discussion[]>
  getDiscussionById(id: string): Promise<Discussion | null>
  createDiscussion(discussion: Omit<Discussion, 'id' | 'createdAt' | 'updatedAt' | 'replyCount' | 'views'>): Promise<Discussion>
  updateDiscussion(id: string, updates: Partial<Discussion>): Promise<Discussion>
  deleteDiscussion(id: string): Promise<void>
  
  getReplies(discussionId: string): Promise<Reply[]>
  createReply(reply: Omit<Reply, 'id' | 'createdAt' | 'updatedAt'>): Promise<Reply>
  updateReply(id: string, updates: Partial<Reply>): Promise<Reply>
  deleteReply(id: string): Promise<void>
}

export class LocalStorageDiscussionService implements IDiscussionService {
  private readonly DISCUSSIONS_KEY = 'discussions'
  private readonly REPLIES_KEY = 'replies'
  
  private getDiscussionsFromStorage(): Discussion[] {
    const data = localStorage.getItem(this.DISCUSSIONS_KEY)
    return data ? JSON.parse(data) : []
  }
  
  private saveDiscussionsToStorage(discussions: Discussion[]): void {
    localStorage.setItem(this.DISCUSSIONS_KEY, JSON.stringify(discussions))
  }
  
  private getRepliesFromStorage(): Reply[] {
    const data = localStorage.getItem(this.REPLIES_KEY)
    return data ? JSON.parse(data) : []
  }
  
  private saveRepliesToStorage(replies: Reply[]): void {
    localStorage.setItem(this.REPLIES_KEY, JSON.stringify(replies))
  }
  
  // TODO: Decide whether filtering should be client-side or data-layer driven
  // Client-side is simple but doesn't scale; server-side requires backend
  // Hybrid approach (client-side for small datasets, server for large) is also possible
  async getDiscussions(filters?: DiscussionFilters): Promise<Discussion[]> {
    let discussions = this.getDiscussionsFromStorage()
    
    if (filters?.category) {
      discussions = discussions.filter(d => d.category === filters.category)
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      discussions = discussions.filter(d => 
        filters.tags!.some(tag => d.tags.includes(tag))
      )
    }
    
    if (filters?.searchQuery) {
      const query = filters.searchQuery.toLowerCase()
      discussions = discussions.filter(d => 
        d.title.toLowerCase().includes(query) || 
        d.content.toLowerCase().includes(query)
      )
    }
    
    // TODO: Consider if trending algorithm weights (0.7, 0.3) should be configurable
    // or if we need more sophisticated scoring (time decay, user engagement, etc.)
    if (filters?.sortBy === 'recent') {
      discussions.sort((a, b) => b.createdAt - a.createdAt)
    } else if (filters?.sortBy === 'popular') {
      discussions.sort((a, b) => b.replyCount - a.replyCount)
    } else if (filters?.sortBy === 'trending') {
      discussions.sort((a, b) => {
        const aScore = b.replyCount * 0.7 + b.views * 0.3
        const bScore = a.replyCount * 0.7 + a.views * 0.3
        return aScore - bScore
      })
    }
    
    return Promise.resolve(discussions)
  }
  
  async getDiscussionById(id: string): Promise<Discussion | null> {
    const discussions = this.getDiscussionsFromStorage()
    const discussion = discussions.find(d => d.id === id) || null
    
    if (discussion) {
      discussion.views++
      this.saveDiscussionsToStorage(discussions)
    }
    
    return Promise.resolve(discussion)
  }
  
  async createDiscussion(discussion: Omit<Discussion, 'id' | 'createdAt' | 'updatedAt' | 'replyCount' | 'views'>): Promise<Discussion> {
    const discussions = this.getDiscussionsFromStorage()
    const newDiscussion: Discussion = {
      ...discussion,
      id: Date.now().toString(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      replyCount: 0,
      views: 0
    }
    discussions.push(newDiscussion)
    this.saveDiscussionsToStorage(discussions)
    return Promise.resolve(newDiscussion)
  }
  
  async updateDiscussion(id: string, updates: Partial<Discussion>): Promise<Discussion> {
    const discussions = this.getDiscussionsFromStorage()
    const index = discussions.findIndex(d => d.id === id)
    if (index === -1) {
      throw new Error('Discussion not found')
    }
    discussions[index] = {
      ...discussions[index],
      ...updates,
      updatedAt: Date.now()
    }
    this.saveDiscussionsToStorage(discussions)
    return Promise.resolve(discussions[index])
  }
  
  async deleteDiscussion(id: string): Promise<void> {
    const discussions = this.getDiscussionsFromStorage()
    const filtered = discussions.filter(d => d.id !== id)
    this.saveDiscussionsToStorage(filtered)
    return Promise.resolve()
  }
  
  async getReplies(discussionId: string): Promise<Reply[]> {
    const replies = this.getRepliesFromStorage()
    return Promise.resolve(replies.filter(r => r.discussionId === discussionId))
  }
  
  async createReply(reply: Omit<Reply, 'id' | 'createdAt' | 'updatedAt'>): Promise<Reply> {
    const replies = this.getRepliesFromStorage()
    const discussions = this.getDiscussionsFromStorage()
    
    const newReply: Reply = {
      ...reply,
      id: Date.now().toString(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    replies.push(newReply)
    
    const discussionIndex = discussions.findIndex(d => d.id === reply.discussionId)
    if (discussionIndex !== -1) {
      discussions[discussionIndex].replyCount++
      discussions[discussionIndex].updatedAt = Date.now()
      this.saveDiscussionsToStorage(discussions)
    }
    
    this.saveRepliesToStorage(replies)
    return Promise.resolve(newReply)
  }
  
  async updateReply(id: string, updates: Partial<Reply>): Promise<Reply> {
    const replies = this.getRepliesFromStorage()
    const index = replies.findIndex(r => r.id === id)
    if (index === -1) {
      throw new Error('Reply not found')
    }
    replies[index] = {
      ...replies[index],
      ...updates,
      updatedAt: Date.now()
    }
    this.saveRepliesToStorage(replies)
    return Promise.resolve(replies[index])
  }
  
  async deleteReply(id: string): Promise<void> {
    const replies = this.getRepliesFromStorage()
    const filtered = replies.filter(r => r.id !== id)
    this.saveRepliesToStorage(filtered)
    return Promise.resolve()
  }
}

export const discussionService: IDiscussionService = new LocalStorageDiscussionService()

