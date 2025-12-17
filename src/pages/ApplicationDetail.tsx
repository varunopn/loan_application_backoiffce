import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LoanApplication, AuditEvent } from '../types';
import * as api from '../services/mockApi';
import '../styles/ApplicationDetail.css';

// Loan Applications Monitoring - Detail Page
const ApplicationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [application, setApplication] = useState<LoanApplication | null>(null);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'summary' | 'audit'>('summary');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadApplication();
    }
  }, [id]);

  const loadApplication = async () => {
    setIsLoading(true);
    try {
      const [appData, auditData] = await Promise.all([
        api.getLoanApplicationById(id!),
        api.getAuditEventsForEntity('LoanApplication', id!),
      ]);
      setApplication(appData);
      setAuditEvents(auditData);
    } catch (error) {
      console.error('Failed to load application:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading">Loading application details...</div>;
  }

  if (!application) {
    return (
      <div className="error">
        <h2>Application Not Found</h2>
        <button className="btn-secondary" onClick={() => navigate('/applications')}>
          Back to Applications
        </button>
      </div>
    );
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatEventSummary = (event: AuditEvent): string => {
    if (event.eventType === 'STATUS_CHANGE') {
      return `Status changed from ${event.previousValue} to ${event.newValue}`;
    }
    if (event.eventType === 'FIELD_CHANGE') {
      return `${event.fieldName}: ${event.previousValue} → ${event.newValue}`;
    }
    return event.eventType;
  };

  return (
    <div className="application-detail">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/applications')}>
          ← Back to Applications
        </button>
        <h1>Application Details</h1>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'summary' ? 'active' : ''}`}
          onClick={() => setActiveTab('summary')}
        >
          Summary
        </button>
        <button
          className={`tab ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          Audit Timeline ({auditEvents.length})
        </button>
      </div>

      {activeTab === 'summary' ? (
        <div className="summary-tab">
          <div className="info-card">
            <h2>Application Summary</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Application ID</label>
                <div className="mono">{application.id}</div>
              </div>
              <div className="info-item">
                <label>User ID</label>
                <div>
                  <span className="mono">{application.userId}</span>
                  <button
                    className="btn-link"
                    onClick={() => navigate(`/users/${application.userId}`)}
                  >
                    View User Profile
                  </button>
                </div>
              </div>
              <div className="info-item">
                <label>Status</label>
                <div>
                  <span className={`badge badge-${application.status.toLowerCase()}`}>
                    {application.status}
                  </span>
                </div>
              </div>
              <div className="info-item">
                <label>External Ref ID</label>
                <div className="mono">{application.externalLoanRefId}</div>
              </div>
              <div className="info-item">
                <label>Created At</label>
                <div>{formatDate(application.createdAt)}</div>
              </div>
              <div className="info-item">
                <label>Updated At</label>
                <div>{formatDate(application.updatedAt)}</div>
              </div>
              {application.flags && application.flags.length > 0 && (
                <div className="info-item full-width">
                  <label>Flags</label>
                  <div>
                    {application.flags.map(flag => (
                      <span key={flag} className="flag-badge">
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="info-card">
            <h2>Loan Request</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Downpayment</label>
                <div>{formatCurrency(application.loanRequest.downpayment)}</div>
              </div>
              <div className="info-item">
                <label>Tenor</label>
                <div>{application.loanRequest.tenorMonths} months</div>
              </div>
              {application.loanRequest.amount && (
                <div className="info-item">
                  <label>Loan Amount</label>
                  <div>{formatCurrency(application.loanRequest.amount)}</div>
                </div>
              )}
            </div>
          </div>

          <div className="info-card">
            <h2>Financial Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Monthly Income</label>
                <div>{formatCurrency(application.financialInfo.monthlyIncome)}</div>
              </div>
              <div className="info-item">
                <label>Employment Detail</label>
                <div>{application.financialInfo.employmentDetail}</div>
              </div>
              <div className="info-item">
                <label>Years of Work</label>
                <div>{application.financialInfo.yearsOfWork} years</div>
              </div>
            </div>
          </div>

          {application.location && (
            <div className="info-card">
              <h2>Location</h2>
              <div className="info-grid">
                <div className="info-item">
                  <label>Latitude</label>
                  <div>{application.location.lat.toFixed(6)}</div>
                </div>
                <div className="info-item">
                  <label>Longitude</label>
                  <div>{application.location.lng.toFixed(6)}</div>
                </div>
                <div className="info-item">
                  <label>Captured At</label>
                  <div>{formatDate(application.location.capturedAt)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="audit-tab">
          <div className="audit-timeline">
            {auditEvents.length === 0 ? (
              <p className="empty-state">No audit events found</p>
            ) : (
              auditEvents.map(event => (
                <div key={event.id} className="timeline-item">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className={`event-type-badge ${event.eventType.toLowerCase()}`}>
                        {event.eventType}
                      </span>
                      <span className="timeline-timestamp">
                        {formatDate(event.timestamp)}
                      </span>
                    </div>
                    <div className="timeline-summary">{formatEventSummary(event)}</div>
                    <div className="timeline-meta">
                      <span>Source: {event.sourceSystem}</span>
                      <span>Actor: {event.actorType}</span>
                      {event.actorId && <span>ID: {event.actorId}</span>}
                    </div>
                    {event.metadata && (
                      <details className="timeline-metadata">
                        <summary>View Metadata</summary>
                        <pre>{JSON.stringify(event.metadata, null, 2)}</pre>
                      </details>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationDetail;

