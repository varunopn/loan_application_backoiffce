import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserProfile, LoanApplication } from '../types';
import * as api from '../services/mockApi';
import '../styles/UserDetail.css';

// User Profiles - Detail Page
const UserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [notes, setNotes] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadUserData();
    }
  }, [id]);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      const [userData, allApplications] = await Promise.all([
        api.getUserById(id!),
        api.listLoanApplications({ userId: id }),
      ]);
      setUser(userData);
      setApplications(allApplications);
      setNotes(userData?.notes || '');
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!user) return;
    
    setIsSavingNotes(true);
    try {
      await api.updateUserNotes(user.id, notes);
      alert('Notes saved successfully');
      loadUserData(); // Reload to get updated data
    } catch (error) {
      console.error('Failed to save notes:', error);
      alert('Failed to save notes');
    } finally {
      setIsSavingNotes(false);
    }
  };

  if (isLoading) {
    return <div className="loading">Loading user details...</div>;
  }

  if (!user) {
    return (
      <div className="error">
        <h2>User Not Found</h2>
        <button className="btn-secondary" onClick={() => navigate('/users')}>
          Back to Users
        </button>
      </div>
    );
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="user-detail">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/users')}>
          ← Back to Users
        </button>
        <h1>User Profile</h1>
      </div>

      <div className="info-card">
        <h2>Profile Summary</h2>
        <div className="info-grid">
          <div className="info-item">
            <label>User ID</label>
            <div className="mono">{user.id}</div>
          </div>
          <div className="info-item">
            <label>Name</label>
            <div>{user.name}</div>
          </div>
          <div className="info-item">
            <label>Email/Phone</label>
            <div>{user.emailOrPhone}</div>
          </div>
          <div className="info-item">
            <label>KYC Status</label>
            <div>
              <span className={`badge badge-${user.kycStatus.toLowerCase()}`}>
                {user.kycStatus}
              </span>
              {(user.kycStatus === 'Submitted' || user.kycStatus === 'UnderReview') && (
                <button
                  className="btn-link"
                  onClick={() => navigate(`/kyc/${user.id}`)}
                  style={{ marginLeft: '10px' }}
                >
                  Review KYC
                </button>
              )}
            </div>
          </div>
          <div className="info-item">
            <label>Created At</label>
            <div>{formatDate(user.createdAt)}</div>
          </div>
          <div className="info-item">
            <label>KYC Last Updated</label>
            <div>{formatDate(user.kycLastUpdatedAt)}</div>
          </div>
          {user.riskTags && user.riskTags.length > 0 && (
            <div className="info-item full-width">
              <label>Risk Tags</label>
              <div>
                {user.riskTags.map(tag => (
                  <span key={tag} className="risk-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="info-card">
        <h2>Internal Notes</h2>
        <textarea
          className="notes-textarea"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add internal notes about this user..."
          rows={4}
        />
        <button
          className="btn-primary"
          onClick={handleSaveNotes}
          disabled={isSavingNotes || notes === (user.notes || '')}
        >
          {isSavingNotes ? 'Saving...' : 'Save Notes'}
        </button>
      </div>

      <div className="info-card">
        <h2>Linked Applications ({applications.length})</h2>
        {applications.length === 0 ? (
          <p className="empty-state">No applications found for this user</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Status</th>
                  <th>External Ref ID</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app.id}>
                    <td className="mono">{app.id}</td>
                    <td>
                      <span className={`badge badge-${app.status.toLowerCase()}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="mono">{app.externalLoanRefId}</td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td>
                      <button
                        className="btn-link"
                        onClick={() => navigate(`/applications/${app.id}`)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDetail;

