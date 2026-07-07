import { useState } from 'react'
import { useCase } from './state/CaseContext.jsx'
import Topbar from './components/Topbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/views/Dashboard.jsx'
import Ingest from './components/views/Ingest.jsx'
import Graph from './components/views/Graph.jsx'
import Search from './components/views/Search.jsx'
import Alerts from './components/views/Alerts.jsx'
import Evidence from './components/views/Evidence.jsx'

const VIEWS = {
  dashboard: Dashboard,
  ingest: Ingest,
  graph: Graph,
  search: Search,
  alerts: Alerts,
  evidence: Evidence
}

export default function App() {
  const { state, setView } = useCase()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const ActiveView = VIEWS[state.activeView] || Dashboard

  const handleNavigate = (view) => {
    setView(view)
    setMobileNavOpen(false)
  }

  return (
    <div className="min-h-screen">
      <Topbar onMenuClick={() => setMobileNavOpen((v) => !v)} />
      <div className="flex min-h-[calc(100vh-52px)]">
        <Sidebar open={mobileNavOpen} onNavigate={handleNavigate} />
        {mobileNavOpen && (
          <div
            className="fixed inset-0 top-[52px] bg-black/50 z-30 md:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        )}
        <main className="flex-1 min-w-0 px-4 py-5 md:px-6 md:py-6 pb-16">
          <ActiveView onNavigate={handleNavigate} />
        </main>
      </div>
    </div>
  )
}
