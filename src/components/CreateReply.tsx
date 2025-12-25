import { useState } from 'react'
import { discussionService } from '../services/DiscussionService'
import './CreateReply.css'

interface CreateReplyProps {
  discussionId: string
  onReplyCreated: () => void
}

const CreateReply: React.FC<CreateReplyProps> = ({ discussionId, onReplyCreated }) => {
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    
    try {
      await discussionService.createReply({
        discussionId,
        content,
        author: {
          id: '1',
          username: 'CurrentUser'
        }
      })
      setContent('')
      onReplyCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create reply')
    } finally {
      setSubmitting(false)
    }
  }
  
  return (
    <div className="create-reply">
      <h3>Add a Reply</h3>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="reply-form">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows={4}
          className="reply-textarea"
          placeholder="Write your reply..."
        />
        <div className="reply-actions">
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="submit-reply-button"
          >
            {submitting ? 'Posting...' : 'Post Reply'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateReply

