import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LoanApplication, UserProfile, LoanApplicationStatus, KycStatus } from '../types';
import * as api from '../services/mockApi';
import '../styles/DemoControls.css';

// Demo Controls Module (Mandatory for POC)
const DemoControls: React.FC = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const isAdmin = user?.role === 'Admin';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [apps, usrs] = await Promise.all([
        api.listLoanApplications(),
        api.listUsers(),
      ]);
      setApplications(apps);
      setUsers(usrs);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleSeedData = async () => {
    if (!window.confirm('This will create 20 users and 30 loan applications with documents. Continue?')) {
      return;
    }

    setIsLoading(true);
    try {
      await api.demo_seedData();
      alert('Demo data seeded successfully!');
      await loadData();
    } catch (error) {
      console.error('Failed to seed data:', error);
      alert('Failed to seed data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('This will DELETE ALL DATA (except your login). Are you sure?')) {
      return;
    }

    setIsLoading(true);
    try {
      await api.demo_resetAllData();
      alert('All data has been reset');
      await loadData();
    } catch (error) {
      console.error('Failed to reset data:', error);
      alert('Failed to reset data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeLoanStatus = async (appId: string, newStatus: LoanApplicationStatus) => {
    setIsLoading(true);
    try {
      await api.demo_setLoanStatus(appId, newStatus);
      alert(`Loan status changed to ${newStatus}`);
      await loadData();
    } catch (error) {
      console.error('Failed to change loan status:', error);
      alert('Failed to change loan status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeKycStatus = async (userId: string, newStatus: KycStatus) => {
    setIsLoading(true);
    try {
      await api.demo_setKycStatus(userId, newStatus);
      alert(`KYC status changed to ${newStatus}`);
      await loadData();
    } catch (error) {
      console.error('Failed to change KYC status:', error);
      alert('Failed to change KYC status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulateCallback = async () => {
    setIsLoading(true);
    try {
      await api.demo_emitAuditEvent({
        entityType: 'System',
        entityId: 'callback-sim',
        eventType: 'SYNC_EVENT',
        actorType: 'external_system',
        sourceSystem: 'loanEngineMock',
        metadata: {
          message: 'Simulated callback received',
          timestamp: new Date().toISOString(),
        },
      });
      alert('Callback event simulated');
    } catch (error) {
      console.error('Failed to simulate callback:', error);
      alert('Failed to simulate callback');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulateError = async () => {
    setIsLoading(true);
    try {
      await api.demo_emitAuditEvent({
        entityType: 'System',
        entityId: 'error-sim',
        eventType: 'ERROR',
        actorType: 'system',
        sourceSystem: 'middleware',
        metadata: {
          error: 'Simulated integration error',
          errorCode: 'ERR_TIMEOUT',
          timestamp: new Date().toISOString(),
        },
      });
      alert('Error event simulated');
    } catch (error) {
      console.error('Failed to simulate error:', error);
      alert('Failed to simulate error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="demo-controls">
        <div className="page-header">
          <h1>Demo Controls</h1>
        </div>
        <div className="alert alert-error">
          <h3>Access Denied</h3>
          <p>Only Admins can access Demo Controls. Please log in with an admin account.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="demo-controls">
      <div className="page-header">
        <h1>Demo Controls</h1>
        <p className="subtitle">Simulate system events and manage demo data</p>
      </div>

      <div className="alert alert-warning">
        <strong>⚠️ Demo Mode:</strong> These controls are for demonstration purposes only.
        All actions create audit events and modify data in localStorage.
      </div>

      <div className="control-section">
        <h2>Data Management</h2>
        <div className="control-buttons">
          <button
            className="btn-primary btn-large"
            onClick={handleSeedData}
            disabled={isLoading}
          >
            🌱 Seed Demo Data
          </button>
          <button
            className="btn-danger btn-large"
            onClick={handleResetData}
            disabled={isLoading}
          >
            🗑️ Reset All Data
          </button>
        </div>
        <p className="help-text">
          Seed creates 20 users + 30 applications with documents. Reset removes all data.
        </p>
      </div>

      <div className="control-section">
        <h2>Simulate System Events</h2>
        <div className="control-buttons">
          <button
            className="btn-secondary"
            onClick={handleSimulateCallback}
            disabled={isLoading}
          >
            📞 Simulate Callback Event
          </button>
          <button
            className="btn-warning"
            onClick={handleSimulateError}
            disabled={isLoading}
          >
            ⚠️ Simulate Error Event
          </button>
        </div>
        <p className="help-text">
          Create synthetic integration events to test monitoring features.
        </p>
      </div>

      <div className="control-section">
        <h2>Change Loan Application Status</h2>
        <p className="help-text">
          Simulate downstream loan engine updates (e.g., loan approved/rejected)
        </p>
        <div className="table-container">
          {applications.length === 0 ? (
            <p className="empty-state">No applications available. Seed data first.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>App ID</th>
                  <th>Current Status</th>
                  <th>Change To</th>
                </tr>
              </thead>
              <tbody>
                {applications.slice(0, 10).map(app => (
                  <tr key={app.id}>
                    <td className="mono">{app.id}</td>
                    <td>
                      <span className={`badge badge-${app.status.toLowerCase()}`}>
                        {app.status}
                      </span>
                    </td>
                    <td>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleChangeLoanStatus(app.id, e.target.value as LoanApplicationStatus);
                            e.target.value = '';
                          }
                        }}
                        disabled={isLoading}
                      >
                        <option value="">Select new status...</option>
                        <option value="Review">Review</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Signed">Signed</option>
                        <option value="Disbursed">Disbursed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="control-section">
        <h2>Change KYC Status</h2>
        <p className="help-text">
          Simulate KYC system updates (e.g., user submits KYC documents)
        </p>
        <div className="table-container">
          {users.length === 0 ? (
            <p className="empty-state">No users available. Seed data first.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Current KYC Status</th>
                  <th>Change To</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 10).map(user => (
                  <tr key={user.id}>
                    <td className="mono">{user.id}</td>
                    <td>{user.name}</td>
                    <td>
                      <span className={`badge badge-${user.kycStatus.toLowerCase()}`}>
                        {user.kycStatus}
                      </span>
                    </td>
                    <td>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleChangeKycStatus(user.id, e.target.value as KycStatus);
                            e.target.value = '';
                          }
                        }}
                        disabled={isLoading}
                      >
                        <option value="">Select new status...</option>
                        <option value="NotSubmitted">Not Submitted</option>
                        <option value="Submitted">Submitted</option>
                        <option value="UnderReview">Under Review</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="info-section">
        <h3>How to Use Demo Controls</h3>
        <ol>
          <li><strong>Start by seeding demo data</strong> to populate the system with sample users and applications</li>
          <li><strong>Navigate through the app</strong> to see the dashboard, applications, KYC queue, etc.</li>
          <li><strong>Use status change controls</strong> to simulate external system updates</li>
          <li><strong>Check audit logs</strong> to see all events are properly recorded</li>
          <li><strong>Reset data</strong> when you want to start fresh</li>
        </ol>
      </div>
    </div>
  );
};

export default DemoControls;

