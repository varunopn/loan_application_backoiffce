import React, { useEffect, useState } from 'react';
import { IntegrationStatus, AuditEvent } from '../types';
import * as api from '../services/mockApi';
import '../styles/IntegrationMonitoring.css';

// Integration Monitoring Module
const IntegrationMonitoring: React.FC = () => {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [recentEvents, setRecentEvents] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadIntegrationData();
  }, []);

  const loadIntegrationData = async () => {
    setIsLoading(true);
    try {
      const [integrationStatus, auditEvents] = await Promise.all([
        api.getIntegrationStatus(),
        api.listAuditEvents({ 
          eventType: 'SYNC_EVENT',
        }),
      ]);
      setStatus(integrationStatus);
      setRecentEvents(auditEvents.slice(0, 20));
    } catch (error) {
      console.error('Failed to load integration data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading">Loading integration status...</div>;
  }

  if (!status) {
    return <div className="error">Failed to load integration status</div>;
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  const getHealthStatus = (successRate: number): { text: string; class: string } => {
    if (successRate >= 95) return { text: 'Healthy', class: 'status-healthy' };
    if (successRate >= 90) return { text: 'Good', class: 'status-good' };
    if (successRate >= 80) return { text: 'Degraded', class: 'status-degraded' };
    return { text: 'Poor', class: 'status-poor' };
  };

  const healthStatus = getHealthStatus(status.successRate);

  return (
    <div className="integration-monitoring">
      <div className="page-header">
        <h1>Integration Monitoring</h1>
        <p className="subtitle">Monitor external system integrations and sync status</p>
      </div>

      <div className="status-overview">
        <div className="status-card">
          <h3>Overall Health</h3>
          <div className={`health-indicator ${healthStatus.class}`}>
            {healthStatus.text}
          </div>
          <div className="health-percentage">{status.successRate.toFixed(1)}%</div>
          <p className="help-text">Success Rate</p>
        </div>

        <div className="status-card">
          <h3>Last Sync</h3>
          <div className="sync-time">{formatTimestamp(status.lastSyncAt)}</div>
          <p className="sync-date">{formatDate(status.lastSyncAt)}</p>
        </div>

        <div className="status-card">
          <h3>Last Callback</h3>
          <div className="sync-time">{formatTimestamp(status.lastCallbackAt)}</div>
          <p className="sync-date">{formatDate(status.lastCallbackAt)}</p>
        </div>

        <div className="status-card">
          <h3>Error Count</h3>
          <div className={`error-count ${status.errorCount > 10 ? 'high-errors' : ''}`}>
            {status.errorCount}
          </div>
          <p className="help-text">Recent Errors</p>
        </div>
      </div>

      {status.lastError && (
        <div className="alert alert-error">
          <strong>Last Error:</strong> {status.lastError}
        </div>
      )}

      <div className="info-card">
        <h2>Recent Integration Events</h2>
        <div className="events-list">
          {recentEvents.length === 0 ? (
            <p className="empty-state">No recent integration events</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Entity Type</th>
                  <th>Entity ID</th>
                  <th>Source System</th>
                  <th>Actor Type</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {recentEvents.map(event => (
                  <tr key={event.id}>
                    <td>{formatDate(event.timestamp)}</td>
                    <td>{event.entityType}</td>
                    <td className="mono">{event.entityId}</td>
                    <td>
                      <span className="source-badge">
                        {event.sourceSystem}
                      </span>
                    </td>
                    <td>{event.actorType}</td>
                    <td>
                      {event.metadata?.message && (
                        <span className="event-message">
                          {event.metadata.message}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="info-section">
        <h3>Integration Information</h3>
        <p>
          This page shows the health and status of integrations with external systems.
          The Back Office receives callbacks and sync events from:
        </p>
        <ul>
          <li><strong>Mobile App:</strong> User actions and data submissions</li>
          <li><strong>Loan Engine:</strong> Loan processing updates and status changes</li>
          <li><strong>KYC System:</strong> Document verification and KYC status updates</li>
          <li><strong>Middleware:</strong> Data synchronization and transformation</li>
        </ul>
        <p>
          A healthy integration typically maintains a success rate above 95%.
          Monitor this page regularly to ensure smooth operations.
        </p>
      </div>
    </div>
  );
};

export default IntegrationMonitoring;

