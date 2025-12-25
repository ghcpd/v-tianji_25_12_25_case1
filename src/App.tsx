import { Routes, Route } from 'react-router-dom'
import { DiscussionProvider } from './context/DiscussionContext'
import Layout from './components/Layout'
import DiscussionList from './components/DiscussionList'
import DiscussionDetail from './components/DiscussionDetail'
import CreateDiscussion from './components/CreateDiscussion'

function App() {
  return (
    <DiscussionProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<DiscussionList />} />
          <Route path="/discussion/:id" element={<DiscussionDetail />} />
          <Route path="/create" element={<CreateDiscussion />} />
        </Routes>
      </Layout>
    </DiscussionProvider>
  )
}

export default App

