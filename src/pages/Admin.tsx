import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AuditEvent } from '../types';
import * as api from '../services/mockApi';
import '../styles/Admin.css';

// Admin & Access Control Module
const Admin: React.FC = () => {
  const { user } = useAuth();
  const [accessLogs, setAccessLogs] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAccessLogs();
  }, []);

  const loadAccessLogs = async () => {
    setIsLoading(true);
    try {
      const events = await api.listAuditEvents({
        entityId: 'login',
      });
      setAccessLogs(events.slice(0, 20));
    } catch (error) {
      console.error('Failed to load access logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  const getRoleBadgeClass = (role: string): string => {
    const roleMap: Record<string, string> = {
      'Admin': 'role-admin',
      'KYC Reviewer': 'role-kyc-reviewer',
      'Viewer': 'role-viewer',
    };
    return roleMap[role] || 'role-viewer';
  };

  return (
    <div className="admin">
      <div className="page-header">
        <h1>Admin & Access Control</h1>
        <p className="subtitle">Manage roles and view access logs</p>
      </div>

      <div className="info-card">
        <h2>Current User</h2>
        <div className="info-grid">
          <div className="info-item">
            <label>Username</label>
            <div>{user?.username}</div>
          </div>
          <div className="info-item">
            <label>User ID</label>
            <div className="mono">{user?.id}</div>
          </div>
          <div className="info-item">
            <label>Role</label>
            <div>
              <span className={`role-badge ${getRoleBadgeClass(user?.role || '')}`}>
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="info-card">
        <h2>Role Permissions</h2>
        <div className="permissions-grid">
          <div className="permission-card">
            <h3 className="role-badge role-viewer">Viewer</h3>
            <ul className="permission-list">
              <li>✓ View Dashboard</li>
              <li>✓ View Loan Applications</li>
              <li>✓ View User Profiles</li>
              <li>✓ View Audit Logs</li>
              <li>✓ View Integration Status</li>
              <li>✗ Cannot perform KYC reviews</li>
              <li>✗ Cannot access Demo Controls</li>
            </ul>
          </div>

          <div className="permission-card">
            <h3 className="role-badge role-kyc-reviewer">KYC Reviewer</h3>
            <ul className="permission-list">
              <li>✓ All Viewer permissions</li>
              <li>✓ Review KYC submissions</li>
              <li>✓ Approve/Reject KYC</li>
              <li>✓ Mark documents as Verified/Rejected</li>
              <li>✓ Request document re-upload</li>
              <li>✗ Cannot access Demo Controls</li>
            </ul>
          </div>

          <div className="permission-card">
            <h3 className="role-badge role-admin">Admin</h3>
            <ul className="permission-list">
              <li>✓ All KYC Reviewer permissions</li>
              <li>✓ Access Demo Controls</li>
              <li>✓ Seed demo data</li>
              <li>✓ Reset all data</li>
              <li>✓ Simulate system events</li>
              <li>✓ Full system access</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="info-card">
        <h2>Access Logs (Recent Logins)</h2>
        {isLoading ? (
          <div className="loading">Loading access logs...</div>
        ) : (
          <div className="table-container">
            {accessLogs.length === 0 ? (
              <p className="empty-state">No access logs found</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Event Type</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {accessLogs.map(log => (
                    <tr key={log.id}>
                      <td>{formatDate(log.timestamp)}</td>
                      <td>{log.metadata?.username || 'N/A'}</td>
                      <td>
                        {log.metadata?.role && (
                          <span className={`role-badge ${getRoleBadgeClass(log.metadata.role)}`}>
                            {log.metadata.role}
                          </span>
                        )}
                      </td>
                      <td>{log.eventType}</td>
                      <td>{log.sourceSystem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      <div className="info-section">
        <h3>Role-Based Access Control (RBAC)</h3>
        <p>
          This POC implements a simple role-based access control system with three roles:
        </p>
        <ul>
          <li><strong>Viewer:</strong> Read-only access to all monitoring features</li>
          <li><strong>KYC Reviewer:</strong> Can perform KYC review and approval actions</li>
          <li><strong>Admin:</strong> Full access including demo controls for testing</li>
        </ul>
        <p>
          Roles are assigned based on username patterns at login:
        </p>
        <ul>
          <li>Usernames containing "admin" → Admin role</li>
          <li>Usernames containing "kyc" or "reviewer" → KYC Reviewer role</li>
          <li>All other usernames → Viewer role</li>
        </ul>
      </div>
    </div>
  );
};

export default Admin;

