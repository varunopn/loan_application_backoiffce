import React, { useEffect, useState } from 'react';
import { AuditEvent, AuditFilters, EntityType, EventType, ActorType, SourceSystem } from '../types';
import * as api from '../services/mockApi';
import '../styles/AuditLogs.css';

// Audit Logs Module
const AuditLogs: React.FC = () => {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);

  const [filters, setFilters] = useState<AuditFilters>({
    entityType: undefined,
    entityId: undefined,
    eventType: undefined,
    actorType: undefined,
    sourceSystem: undefined,
    dateFrom: undefined,
    dateTo: undefined,
  });

  useEffect(() => {
    loadAuditLogs();
  }, [filters]);

  const loadAuditLogs = async () => {
    setIsLoading(true);
    try {
      const data = await api.listAuditEvents(filters);
      setEvents(data);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof AuditFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  const formatEventSummary = (event: AuditEvent): string => {
    if (event.eventType === 'STATUS_CHANGE') {
      return `${event.previousValue} → ${event.newValue}`;
    }
    if (event.eventType === 'FIELD_CHANGE') {
      return `${event.fieldName}: ${event.previousValue} → ${event.newValue}`;
    }
    return event.eventType;
  };

  return (
    <div className="audit-logs">
      <div className="page-header">
        <h1>Audit Logs</h1>
        <p className="subtitle">Search and view all system audit events</p>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Entity Type</label>
          <select
            value={filters.entityType || ''}
            onChange={(e) => handleFilterChange('entityType', e.target.value)}
          >
            <option value="">All Types</option>
            <option value="LoanApplication">Loan Application</option>
            <option value="UserProfile">User Profile</option>
            <option value="DocumentItem">Document Item</option>
            <option value="System">System</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Entity ID</label>
          <input
            type="text"
            placeholder="Filter by entity ID"
            value={filters.entityId || ''}
            onChange={(e) => handleFilterChange('entityId', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Event Type</label>
          <select
            value={filters.eventType || ''}
            onChange={(e) => handleFilterChange('eventType', e.target.value)}
          >
            <option value="">All Events</option>
            <option value="STATUS_CHANGE">Status Change</option>
            <option value="FIELD_CHANGE">Field Change</option>
            <option value="DOCUMENT_UPLOADED">Document Uploaded</option>
            <option value="KYC_DECISION">KYC Decision</option>
            <option value="SYNC_EVENT">Sync Event</option>
            <option value="ERROR">Error</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Actor Type</label>
          <select
            value={filters.actorType || ''}
            onChange={(e) => handleFilterChange('actorType', e.target.value)}
          >
            <option value="">All Actors</option>
            <option value="system">System</option>
            <option value="backoffice_user">Back Office User</option>
            <option value="user">User</option>
            <option value="external_system">External System</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Source System</label>
          <select
            value={filters.sourceSystem || ''}
            onChange={(e) => handleFilterChange('sourceSystem', e.target.value)}
          >
            <option value="">All Sources</option>
            <option value="mobileApp">Mobile App</option>
            <option value="backOffice">Back Office</option>
            <option value="middleware">Middleware</option>
            <option value="loanEngineMock">Loan Engine Mock</option>
            <option value="kycMock">KYC Mock</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading">Loading audit logs...</div>
      ) : (
        <>
          <div className="results-count">
            Found {events.length} audit event{events.length !== 1 ? 's' : ''}
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Entity Type</th>
                  <th>Entity ID</th>
                  <th>Event Type</th>
                  <th>Summary</th>
                  <th>Actor Type</th>
                  <th>Source System</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="empty-state">
                      No audit events found
                    </td>
                  </tr>
                ) : (
                  events.map(event => (
                    <tr key={event.id}>
                      <td>{formatDate(event.timestamp)}</td>
                      <td>
                        <span className="entity-type-badge">
                          {event.entityType}
                        </span>
                      </td>
                      <td className="mono">{event.entityId}</td>
                      <td>
                        <span className={`event-badge ${event.eventType.toLowerCase()}`}>
                          {event.eventType}
                        </span>
                      </td>
                      <td className="summary-cell">
                        {formatEventSummary(event)}
                      </td>
                      <td>{event.actorType}</td>
                      <td>{event.sourceSystem}</td>
                      <td>
                        <button
                          className="btn-link"
                          onClick={() => setSelectedEvent(event)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="modal-content audit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Audit Event Details</h3>
              <button className="modal-close" onClick={() => setSelectedEvent(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="event-detail">
                <div className="detail-row">
                  <label>Event ID:</label>
                  <span className="mono">{selectedEvent.id}</span>
                </div>
                <div className="detail-row">
                  <label>Timestamp:</label>
                  <span>{formatDate(selectedEvent.timestamp)}</span>
                </div>
                <div className="detail-row">
                  <label>Entity Type:</label>
                  <span>{selectedEvent.entityType}</span>
                </div>
                <div className="detail-row">
                  <label>Entity ID:</label>
                  <span className="mono">{selectedEvent.entityId}</span>
                </div>
                <div className="detail-row">
                  <label>Event Type:</label>
                  <span className={`event-badge ${selectedEvent.eventType.toLowerCase()}`}>
                    {selectedEvent.eventType}
                  </span>
                </div>
                {selectedEvent.fieldName && (
                  <div className="detail-row">
                    <label>Field Name:</label>
                    <span>{selectedEvent.fieldName}</span>
                  </div>
                )}
                {selectedEvent.previousValue && (
                  <div className="detail-row">
                    <label>Previous Value:</label>
                    <span>{selectedEvent.previousValue}</span>
                  </div>
                )}
                {selectedEvent.newValue && (
                  <div className="detail-row">
                    <label>New Value:</label>
                    <span>{selectedEvent.newValue}</span>
                  </div>
                )}
                <div className="detail-row">
                  <label>Actor Type:</label>
                  <span>{selectedEvent.actorType}</span>
                </div>
                {selectedEvent.actorId && (
                  <div className="detail-row">
                    <label>Actor ID:</label>
                    <span className="mono">{selectedEvent.actorId}</span>
                  </div>
                )}
                <div className="detail-row">
                  <label>Source System:</label>
                  <span>{selectedEvent.sourceSystem}</span>
                </div>
                {selectedEvent.metadata && (
                  <div className="detail-row full-width">
                    <label>Metadata:</label>
                    <pre className="metadata-display">
                      {JSON.stringify(selectedEvent.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;

