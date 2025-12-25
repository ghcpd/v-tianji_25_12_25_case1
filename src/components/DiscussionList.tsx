import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDiscussionContext } from '../context/DiscussionContext'
import './DiscussionList.css'

// TODO: Consider if search should be debounced for better UX
// Current approach requires explicit submit, but real-time search might be preferred
const DiscussionList = () => {
  const { discussions, loading, filters, setFilters } = useDiscussionContext()
  const [searchQuery, setSearchQuery] = useState(filters.searchQuery || '')
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setFilters({ ...filters, searchQuery: searchQuery || undefined })
  }
  
  const handleSortChange = (sortBy: 'recent' | 'popular' | 'trending') => {
    setFilters({ ...filters, sortBy })
  }
  
  const handleCategoryChange = (category: string) => {
    setFilters({ 
      ...filters, 
      category: category === 'all' ? undefined : category 
    })
  }
  
  if (loading) {
    return <div className="loading">Loading discussions...</div>
  }
  
  return (
    <div className="discussion-list">
      <div className="filters-section">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search discussions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-button">Search</button>
        </form>
        
        <div className="filter-controls">
          <div className="filter-group">
            <label>Category:</label>
            <select
              value={filters.category || 'all'}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Categories</option>
              <option value="general">General</option>
              <option value="technical">Technical</option>
              <option value="feedback">Feedback</option>
              <option value="announcements">Announcements</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Sort by:</label>
            <div className="sort-buttons">
              <button
                className={filters.sortBy === 'recent' ? 'active' : ''}
                onClick={() => handleSortChange('recent')}
              >
                Recent
              </button>
              <button
                className={filters.sortBy === 'popular' ? 'active' : ''}
                onClick={() => handleSortChange('popular')}
              >
                Popular
              </button>
              <button
                className={filters.sortBy === 'trending' ? 'active' : ''}
                onClick={() => handleSortChange('trending')}
              >
                Trending
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="discussions-grid">
        {discussions.length === 0 ? (
          <div className="empty-state">No discussions found.</div>
        ) : (
          discussions.map(discussion => (
            <Link
              key={discussion.id}
              to={`/discussion/${discussion.id}`}
              className="discussion-card"
            >
              <div className="discussion-header">
                <h3 className="discussion-title">{discussion.title}</h3>
                <span className="discussion-category">{discussion.category}</span>
              </div>
              <p className="discussion-content-preview">
                {discussion.content.substring(0, 150)}...
              </p>
              <div className="discussion-meta">
                <span className="author">By {discussion.author.username}</span>
                <div className="stats">
                  <span>{discussion.replyCount} replies</span>
                  <span>{discussion.views} views</span>
                </div>
              </div>
              {discussion.tags.length > 0 && (
                <div className="tags">
                  {discussion.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              )}
            </Link>
          ))
        )}
      </div>
    </div>
  )
}

export default DiscussionList

