import { useState, useCallback } from 'react';
import { resolvedEndpoint } from './api/client';
import type { Issue, Status } from './types';
import { SummaryBar } from './components/SummaryBar';
import { IssueForm } from './components/IssueForm';
import { IssueList } from './components/IssueList';
import { IssueDetail } from './components/IssueDetail';
import { CommentThread } from './components/CommentThread';

export function App() {
  // Shared refresh counter — bump to trigger re-fetches in child components
  const [refreshKey, setRefreshKey] = useState(0);

  // Active status filter ('' = all)
  const [statusFilter, setStatusFilter] = useState<Status | ''>('');

  // The issue currently shown in the right panel
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  function triggerRefresh() {
    setRefreshKey(k => k + 1);
  }

  // Called by IssueForm after a successful creation
  function handleIssueCreated() {
    triggerRefresh();
  }

  // Called by IssueList on every successful fetch so App can keep the
  // selected issue in sync (e.g. after a status change refreshes the list)
  const handleIssuesLoaded = useCallback((issues: Issue[]) => {
    setSelectedIssue(prev => {
      if (!prev) return null;
      const updated = issues.find(i => i.id === prev.id);
      return updated ?? prev;
    });
  }, []);

  // Called by IssueDetail after a successful status transition
  function handleIssueUpdated(updated: Issue) {
    setSelectedIssue(updated);
    triggerRefresh();
  }

  function handleSelectIssue(issue: Issue) {
    setSelectedIssue(issue);
  }

  function handleFilterChange(status: Status | '') {
    setStatusFilter(status);
  }

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <h1 className="app-header__title">Issue Tracker</h1>
        <span
          className="app-header__endpoint"
          title={`API requests go to: ${resolvedEndpoint}`}
          aria-label={`API endpoint: ${resolvedEndpoint}`}
        >
          API: {resolvedEndpoint}
        </span>
      </header>

      <div className="app-body">
        {/* ── Summary bar ── */}
        <SummaryBar
          refreshKey={refreshKey}
          activeFilter={statusFilter}
          onFilterChange={handleFilterChange}
        />

        {/* ── Main two-column layout ── */}
        <div className="app-main">
          {/* Left column: create form + list */}
          <div className="left-panel">
            <IssueForm onCreated={handleIssueCreated} />
            <IssueList
              refreshKey={refreshKey}
              statusFilter={statusFilter}
              selectedIssueId={selectedIssue?.id ?? null}
              onFilterChange={handleFilterChange}
              onSelectIssue={handleSelectIssue}
              onIssuesLoaded={handleIssuesLoaded}
            />
          </div>

          {/* Right column: detail + comments (or placeholder) */}
          <div className="right-panel">
            {selectedIssue ? (
              <>
                <IssueDetail
                  key={selectedIssue.id}
                  issue={selectedIssue}
                  onIssueUpdated={handleIssueUpdated}
                />
                <CommentThread key={`comments-${selectedIssue.id}`} issueId={selectedIssue.id} />
              </>
            ) : (
              <div className="no-selection" role="status" aria-live="polite">
                <span className="no-selection__icon" aria-hidden="true">&#128196;</span>
                <p className="no-selection__heading">No issue selected</p>
                <p className="no-selection__sub">
                  Select an issue from the list to view details, change its status, or add comments.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
