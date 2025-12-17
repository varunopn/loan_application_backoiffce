import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardStats, AuditEvent } from '../types';
import * as api from '../services/mockApi';
import '../styles/Dashboard.css';

// Dashboard Module
const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      const [dashboardStats, auditEvents] = await Promise.all([
        api.getDashboardStats(),
        api.listAuditEvents(),
      ]);
      setStats(dashboardStats);
      setRecentActivity(auditEvents.slice(0, 10));
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (!stats) {
    return <div className="error">Failed to load dashboard</div>;
  }

  const formatEventSummary = (event: AuditEvent): string => {
    if (event.eventType === 'STATUS_CHANGE') {
      return `${event.previousValue} → ${event.newValue}`;
    }
    if (event.eventType === 'FIELD_CHANGE') {
      return `${event.fieldName}: ${event.previousValue} → ${event.newValue}`;
    }
    return event.eventType;
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <div 
          className="stat-card"
          onClick={() => navigate('/applications')}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-value">{stats.totalApplications}</div>
          <div className="stat-label">Total Applications</div>
        </div>

        <div 
          className="stat-card highlight"
          onClick={() => navigate('/applications?status=Review')}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-value">{stats.applicationsInReview}</div>
          <div className="stat-label">Applications in Review</div>
        </div>

        <div className="stat-card success">
          <div className="stat-value">{stats.approvedToday}</div>
          <div className="stat-label">Approved Today</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-value">{stats.rejectedToday}</div>
          <div className="stat-label">Rejected Today</div>
        </div>

        <div 
          className="stat-card highlight"
          onClick={() => navigate('/kyc')}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-value">{stats.kycPendingCount}</div>
          <div className="stat-label">KYC Pending</div>
        </div>

        <div 
          className="stat-card"
          onClick={() => navigate('/integration')}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-value">{stats.integrationHealth.successRate.toFixed(1)}%</div>
          <div className="stat-label">Integration Health</div>
          <div className="stat-meta">
            Last callback: {formatTimestamp(stats.integrationHealth.lastCallback)}
          </div>
        </div>
      </div>

      <div className="recent-activity-section">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {recentActivity.length === 0 ? (
            <p className="empty-state">No recent activity</p>
          ) : (
            recentActivity.map(event => (
              <div key={event.id} className="activity-item">
                <div className="activity-icon">
                  {event.eventType === 'STATUS_CHANGE' && '🔄'}
                  {event.eventType === 'FIELD_CHANGE' && '✏️'}
                  {event.eventType === 'KYC_DECISION' && '✅'}
                  {event.eventType === 'DOCUMENT_UPLOADED' && '📄'}
                  {event.eventType === 'SYNC_EVENT' && '🔗'}
                  {event.eventType === 'ERROR' && '⚠️'}
                </div>
                <div className="activity-content">
                  <div className="activity-title">
                    <span className="event-type">{event.eventType}</span>
                    <span className="entity-type">{event.entityType}</span>
                  </div>
                  <div className="activity-summary">{formatEventSummary(event)}</div>
                  <div className="activity-meta">
                    <span className="source-system">{event.sourceSystem}</span>
                    <span className="actor-type">{event.actorType}</span>
                    <span className="timestamp">{formatTimestamp(event.timestamp)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {recentActivity.length > 0 && (
          <button 
            className="btn-secondary"
            onClick={() => navigate('/audit')}
          >
            View All Audit Logs
          </button>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

