import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LoanApplication, ApplicationFilters, LoanApplicationStatus } from '../types';
import * as api from '../services/mockApi';
import '../styles/ApplicationsList.css';

// Loan Applications Monitoring - List Page
const ApplicationsList: React.FC = () => {
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [filters, setFilters] = useState<ApplicationFilters>({
    status: (searchParams.get('status') as LoanApplicationStatus) || undefined,
    userId: searchParams.get('userId') || undefined,
    externalRefId: searchParams.get('externalRefId') || undefined,
  });

  useEffect(() => {
    loadApplications();
  }, [filters]);

  const loadApplications = async () => {
    setIsLoading(true);
    try {
      const data = await api.listLoanApplications(filters);
      setApplications(data);
    } catch (error) {
      console.error('Failed to load applications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof ApplicationFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const getStatusBadgeClass = (status: LoanApplicationStatus): string => {
    const statusMap: Record<LoanApplicationStatus, string> = {
      Draft: 'badge-neutral',
      Submitted: 'badge-info',
      Review: 'badge-warning',
      Approved: 'badge-success',
      Rejected: 'badge-danger',
      Cancelled: 'badge-neutral',
      Signed: 'badge-success',
      Disbursed: 'badge-success',
    };
    return statusMap[status] || 'badge-neutral';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="applications-list">
      <div className="page-header">
        <h1>Loan Applications Monitoring</h1>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Status</label>
          <select
            value={filters.status || ''}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Submitted">Submitted</option>
            <option value="Review">Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Signed">Signed</option>
            <option value="Disbursed">Disbursed</option>
          </select>
        </div>

        <div className="filter-group">
          <label>User ID</label>
          <input
            type="text"
            placeholder="Filter by user ID"
            value={filters.userId || ''}
            onChange={(e) => handleFilterChange('userId', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>External Ref ID</label>
          <input
            type="text"
            placeholder="Filter by external ref"
            value={filters.externalRefId || ''}
            onChange={(e) => handleFilterChange('externalRefId', e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="loading">Loading applications...</div>
      ) : (
        <>
          <div className="results-count">
            Found {applications.length} application{applications.length !== 1 ? 's' : ''}
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>User ID</th>
                  <th>Status</th>
                  <th>Updated At</th>
                  <th>External Ref ID</th>
                  <th>Flags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No applications found
                    </td>
                  </tr>
                ) : (
                  applications.map(app => (
                    <tr key={app.id}>
                      <td className="mono">{app.id}</td>
                      <td className="mono">{app.userId}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td>{formatDate(app.updatedAt)}</td>
                      <td className="mono">{app.externalLoanRefId}</td>
                      <td>
                        {app.flags?.map(flag => (
                          <span key={flag} className="flag-badge">
                            {flag}
                          </span>
                        ))}
                      </td>
                      <td>
                        <button
                          className="btn-link"
                          onClick={() => navigate(`/applications/${app.id}`)}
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
    </div>
  );
};

export default ApplicationsList;

