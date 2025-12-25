export interface User {
  id: string
  username: string
  avatar?: string
}

export interface Discussion {
  id: string
  title: string
  content: string
  author: User
  category: string
  createdAt: number
  updatedAt: number
  replyCount: number
  views: number
  tags: string[]
}

export interface Reply {
  id: string
  discussionId: string
  content: string
  author: User
  createdAt: number
  updatedAt: number
  // TODO: Decide if we should implement nested reply threading now or keep flat structure
  // parentReplyId suggests threading was considered, but UI doesn't display it
  // Is this premature abstraction or necessary preparation?
  parentReplyId?: string
}

export interface DiscussionFilters {
  category?: string
  tags?: string[]
  sortBy?: 'recent' | 'popular' | 'trending'
  searchQuery?: string
}

