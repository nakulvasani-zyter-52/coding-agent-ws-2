import { useState, useCallback } from 'react'
import { StatusSummary } from './components/StatusSummary'
import { IssueList } from './components/IssueList'
import { IssueDetail } from './components/IssueDetail'
import { IssueForm } from './components/IssueForm'
import type { Issue } from './types'
import { resolvedOrigin } from './api/client'
import './styles/global.css'
import './styles/components.css'

type View =
  | { name: 'list' }
  | { name: 'new' }
  | { name: 'detail'; issueId: string }

export function App() {
  const [view, setView] = useState<View>({ name: 'list' })
  const [issueListRefreshKey, setIssueListRefreshKey] = useState(0)
  const [summaryRefreshKey, setSummaryRefreshKey] = useState(0)

  const refreshAll = useCallback(() => {
    setIssueListRefreshKey((k) => k + 1)
    setSummaryRefreshKey((k) => k + 1)
  }, [])

  function handleSelectIssue(issue: Issue) {
    setView({ name: 'detail', issueId: issue.id })
  }

  function handleIssueCreated(issue: Issue) {
    refreshAll()
    setView({ name: 'detail', issueId: issue.id })
  }

  function handleBack() {
    setView({ name: 'list' })
  }

  function handleIssueUpdated() {
    // Refresh summary counts when an issue's status changes
    setSummaryRefreshKey((k) => k + 1)
  }

  return (
    <div className="app">
      <header className="app-header">
        <button
          type="button"
          className="app-header__title"
          onClick={() => setView({ name: 'list' })}
          aria-label="Issue Tracker — go to issue list"
        >
          <span aria-hidden="true">🐛</span>
          Issue Tracker
        </button>

        <div className="app-header__actions">
          <span className="api-origin-badge" title={`API calls resolve to: ${resolvedOrigin}/api/v1`}>
            API: {resolvedOrigin || 'same origin'}
          </span>

          {view.name !== 'new' && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => setView({ name: 'new' })}
            >
              + New issue
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {view.name === 'list' && (
          <>
            <div className="page-header">
              <h1 className="page-title">Issues</h1>
            </div>

            <StatusSummary refreshKey={summaryRefreshKey} />

            <div style={{ marginTop: 24 }}>
              <IssueList
                onSelectIssue={handleSelectIssue}
                refreshKey={issueListRefreshKey}
              />
            </div>
          </>
        )}

        {view.name === 'new' && (
          <>
            <div className="page-header">
              <button type="button" className="back-link" onClick={handleBack}>
                ← Back to issues
              </button>
            </div>
            <IssueForm
              onIssueCreated={handleIssueCreated}
              onCancel={handleBack}
            />
          </>
        )}

        {view.name === 'detail' && (
          <IssueDetail
            issueId={view.issueId}
            onBack={handleBack}
            onIssueUpdated={handleIssueUpdated}
          />
        )}
      </main>
    </div>
  )
}
