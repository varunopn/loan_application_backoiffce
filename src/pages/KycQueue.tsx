import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, KycQueueFilters, KycStatus } from '../types';
import * as api from '../services/mockApi';
import '../styles/KycQueue.css';

// Manual KYC Review - Queue List
const KycQueue: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const [filters, setFilters] = useState<KycQueueFilters>({
    status: undefined,
  });

  useEffect(() => {
    loadKycQueue();
  }, [filters]);

  const loadKycQueue = async () => {
    setIsLoading(true);
    try {
      const data = await api.listKycQueue(filters);
      setUsers(data);
    } catch (error) {
      console.error('Failed to load KYC queue:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof KycQueueFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const getKycBadgeClass = (status: KycStatus): string => {
    const statusMap: Record<KycStatus, string> = {
      NotSubmitted: 'badge-neutral',
      Submitted: 'badge-info',
      UnderReview: 'badge-warning',
      Approved: 'badge-success',
      Rejected: 'badge-danger',
    };
    return statusMap[status] || 'badge-neutral';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  const getDaysSinceSubmission = (dateString: string): number => {
    const submitted = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - submitted.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="kyc-queue">
      <div className="page-header">
        <h1>Manual KYC Review</h1>
        <p className="subtitle">Review and approve user KYC submissions</p>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Status</label>
          <select
            value={filters.status || ''}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All (Submitted & Under Review)</option>
            <option value="Submitted">Submitted</option>
            <option value="UnderReview">Under Review</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading">Loading KYC queue...</div>
      ) : (
        <>
          <div className="results-count">
            {users.length} user{users.length !== 1 ? 's' : ''} pending KYC review
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email/Phone</th>
                  <th>KYC Status</th>
                  <th>Submitted</th>
                  <th>Days Waiting</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No users in KYC queue
                    </td>
                  </tr>
                ) : (
                  users.map(user => {
                    const daysWaiting = getDaysSinceSubmission(user.kycLastUpdatedAt);
                    const isUrgent = daysWaiting > 3;

                    return (
                      <tr key={user.id} className={isUrgent ? 'row-urgent' : ''}>
                        <td className="mono">{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.emailOrPhone}</td>
                        <td>
                          <span className={`badge ${getKycBadgeClass(user.kycStatus)}`}>
                            {user.kycStatus}
                          </span>
                        </td>
                        <td>{formatDate(user.kycLastUpdatedAt)}</td>
                        <td>
                          <span className={isUrgent ? 'urgent-text' : ''}>
                            {daysWaiting} day{daysWaiting !== 1 ? 's' : ''}
                            {isUrgent && ' ⚠️'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn-primary"
                            onClick={() => navigate(`/kyc/${user.id}`)}
                          >
                            Review KYC
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default KycQueue;

