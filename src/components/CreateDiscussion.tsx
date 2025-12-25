import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDiscussionContext } from '../context/DiscussionContext'
import './CreateDiscussion.css'

const CreateDiscussion = () => {
  const navigate = useNavigate()
  const { createDiscussion } = useDiscussionContext()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('general')
  const [tags, setTags] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    
    try {
      await createDiscussion({
        title,
        content,
        category,
        tags: tags.split(',').map(t => t.trim()).filter(t => t.length > 0),
        author: {
          id: '1',
          username: 'CurrentUser'
        }
      })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create discussion')
    } finally {
      setSubmitting(false)
    }
  }
  
  return (
    <div className="create-discussion">
      <h1>Create New Discussion</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="discussion-form">
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="form-input"
            placeholder="Enter discussion title"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="form-select"
          >
            <option value="general">General</option>
            <option value="technical">Technical</option>
            <option value="feedback">Feedback</option>
            <option value="announcements">Announcements</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={10}
            className="form-textarea"
            placeholder="Enter your discussion content"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="tags">Tags (comma-separated)</label>
          <input
            id="tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="form-input"
            placeholder="e.g., react, typescript, discussion"
          />
        </div>
        
        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="cancel-button"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="submit-button"
          >
            {submitting ? 'Creating...' : 'Create Discussion'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateDiscussion

