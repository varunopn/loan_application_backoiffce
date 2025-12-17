import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, UserFilters, KycStatus } from '../types';
import * as api from '../services/mockApi';
import '../styles/UsersList.css';

// User Profiles - List Page
const UsersList: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const [filters, setFilters] = useState<UserFilters>({
    search: '',
    kycStatus: undefined,
  });

  useEffect(() => {
    loadUsers();
  }, [filters]);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await api.listUsers(filters);
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof UserFilters, value: string) => {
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

  return (
    <div className="users-list">
      <div className="page-header">
        <h1>User Profiles</h1>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Search</label>
          <input
            type="text"
            placeholder="Search by name, email, phone, or user ID"
            value={filters.search || ''}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>KYC Status</label>
          <select
            value={filters.kycStatus || ''}
            onChange={(e) => handleFilterChange('kycStatus', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="NotSubmitted">Not Submitted</option>
            <option value="Submitted">Submitted</option>
            <option value="UnderReview">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading">Loading users...</div>
      ) : (
        <>
          <div className="results-count">
            Found {users.length} user{users.length !== 1 ? 's' : ''}
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email/Phone</th>
                  <th>KYC Status</th>
                  <th>Last Updated</th>
                  <th>Risk Tags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map(user => (
                    <tr key={user.id}>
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
                        {user.riskTags?.map(tag => (
                          <span key={tag} className="risk-tag">
                            {tag}
                          </span>
                        ))}
                      </td>
                      <td>
                        <button
                          className="btn-link"
                          onClick={() => navigate(`/users/${user.id}`)}
                        >
                          View Profile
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

export default UsersList;

