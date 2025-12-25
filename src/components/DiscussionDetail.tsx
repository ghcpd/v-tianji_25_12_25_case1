import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { discussionService } from '../services/DiscussionService'
import { Discussion, Reply } from '../types'
import ReplyList from './ReplyList'
import CreateReply from './CreateReply'
import './DiscussionDetail.css'

const DiscussionDetail = () => {
  const { id } = useParams<{ id: string }>()
  const [discussion, setDiscussion] = useState<Discussion | null>(null)
  const [replies, setReplies] = useState<Reply[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    const loadDiscussion = async () => {
      if (!id) return
      
      setLoading(true)
      setError(null)
      try {
        const [discussionData, repliesData] = await Promise.all([
          discussionService.getDiscussionById(id),
          discussionService.getReplies(id)
        ])
        
        if (discussionData) {
          setDiscussion(discussionData)
          setReplies(repliesData)
        } else {
          setError('Discussion not found')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load discussion')
      } finally {
        setLoading(false)
      }
    }
    
    loadDiscussion()
  }, [id])
  
  // TODO: Decide if we should use optimistic updates or wait for server confirmation
  // Optimistic updates feel faster but require rollback logic on failure
  // Current approach is safer but may feel slower to users
  const handleReplyCreated = async () => {
    if (!id) return
    const newReplies = await discussionService.getReplies(id)
    setReplies(newReplies)
    
    if (discussion) {
      const updated = await discussionService.getDiscussionById(id)
      if (updated) {
        setDiscussion(updated)
      }
    }
  }
  
  if (loading) {
    return <div className="loading">Loading discussion...</div>
  }
  
  if (error || !discussion) {
    return (
      <div className="error-state">
        <p>{error || 'Discussion not found'}</p>
        <Link to="/" className="back-link">Back to discussions</Link>
      </div>
    )
  }
  
  return (
    <div className="discussion-detail">
      <Link to="/" className="back-link">← Back to discussions</Link>
      
      <article className="discussion-content">
        <div className="discussion-header">
          <h1 className="discussion-title">{discussion.title}</h1>
          <div className="discussion-meta">
            <span className="category-badge">{discussion.category}</span>
            <div className="meta-info">
              <span>By {discussion.author.username}</span>
              <span>{discussion.views} views</span>
              <span>{discussion.replyCount} replies</span>
            </div>
          </div>
        </div>
        
        <div className="discussion-body">
          <p>{discussion.content}</p>
        </div>
        
        {discussion.tags.length > 0 && (
          <div className="tags">
            {discussion.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </article>
      
      <div className="replies-section">
        <h2 className="replies-heading">Replies ({replies.length})</h2>
        <CreateReply discussionId={discussion.id} onReplyCreated={handleReplyCreated} />
        <ReplyList replies={replies} />
      </div>
    </div>
  )
}

export default DiscussionDetail

