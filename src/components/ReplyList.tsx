import { Reply } from '../types'
import './ReplyList.css'

interface ReplyListProps {
  replies: Reply[]
}

// TODO: Decide if replies should be sorted by creation time, popularity, or threaded structure
// Current implementation uses simple chronological order
// Alternative: Sort by upvotes/likes (if we add that feature) or display as threads
const ReplyList: React.FC<ReplyListProps> = ({ replies }) => {
  const sortedReplies = [...replies].sort((a, b) => a.createdAt - b.createdAt)
  
  if (replies.length === 0) {
    return <div className="no-replies">No replies yet. Be the first to reply!</div>
  }
  
  return (
    <div className="reply-list">
      {sortedReplies.map(reply => (
        <div key={reply.id} className="reply-item">
          <div className="reply-header">
            <span className="reply-author">{reply.author.username}</span>
            <span className="reply-date">
              {new Date(reply.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="reply-content">
            {reply.content}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ReplyList

