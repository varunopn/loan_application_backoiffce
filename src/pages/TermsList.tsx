import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TermsAndConditions, TermsFilters, TermsType, TermsStatus } from '../types';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../services/mockApi';
import '../styles/TermsList.css';

// Terms & Conditions Management - List Page
const TermsList: React.FC = () => {
  const [terms, setTerms] = useState<TermsAndConditions[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newVersion, setNewVersion] = useState({ type: 'PII_TERMS' as TermsType, version: '', content: '' });
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [filters, setFilters] = useState<TermsFilters>({
    type: undefined,
    status: undefined,
  });

  const isAdmin = user?.role === 'Admin';

  useEffect(() => {
    loadTerms();
  }, [filters]);

  const loadTerms = async () => {
    setIsLoading(true);
    try {
      const data = await api.listTermsAndConditions(filters);
      setTerms(data);
    } catch (error) {
      console.error('Failed to load terms:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof TermsFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const handleCreateVersion = async () => {
    if (!newVersion.version || !newVersion.content) {
      alert('Please fill in all fields');
      return;
    }

    setIsCreating(true);
    try {
      await api.createTermsVersion(newVersion.type, newVersion.version, newVersion.content);
      alert('New version created successfully');
      setShowCreateModal(false);
      setNewVersion({ type: 'PII_TERMS', version: '', content: '' });
      await loadTerms();
    } catch (error) {
      console.error('Failed to create version:', error);
      alert('Failed to create version');
    } finally {
      setIsCreating(false);
    }
  };

  const getStatusBadgeClass = (status: TermsStatus): string => {
    const statusMap: Record<TermsStatus, string> = {
      Draft: 'badge-neutral',
      Active: 'badge-success',
      Inactive: 'badge-neutral',
    };
    return statusMap[status];
  };

  const getTypeLabel = (type: TermsType): string => {
    return type === 'PII_TERMS' ? 'PII & Data Privacy' : 'Loan Application';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="terms-list">
      <div className="page-header">
        <div>
          <h1>Terms & Conditions Management</h1>
          <p className="subtitle">Manage versioned legal terms for mobile app</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            + Create New Version
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="alert alert-info">
          You have read-only access to Terms & Conditions. Only Admins can create, edit, and activate versions.
        </div>
      )}

      <div className="filters-section">
        <div className="filter-group">
          <label>T&C Type</label>
          <select
            value={filters.type || ''}
            onChange={(e) => handleFilterChange('type', e.target.value)}
          >
            <option value="">All Types</option>
            <option value="PII_TERMS">PII & Data Privacy</option>
            <option value="LOAN_APPLICATION_TERMS">Loan Application</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status</label>
          <select
            value={filters.status || ''}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading">Loading terms...</div>
      ) : (
        <>
          <div className="results-count">
            Found {terms.length} version{terms.length !== 1 ? 's' : ''}
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>T&C Type</th>
                  <th>Version</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Created By</th>
                  <th>Activated At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {terms.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No terms found
                    </td>
                  </tr>
                ) : (
                  terms.map(term => (
                    <tr key={term.id} className={term.status === 'Active' ? 'row-active' : ''}>
                      <td>
                        <strong>{getTypeLabel(term.type)}</strong>
                      </td>
                      <td className="mono">v{term.version}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(term.status)}`}>
                          {term.status}
                        </span>
                        {term.status === 'Active' && <span className="active-indicator"> ✓</span>}
                      </td>
                      <td>{formatDate(term.createdAt)}</td>
                      <td className="mono">{term.createdBy}</td>
                      <td>{term.activatedAt ? formatDate(term.activatedAt) : '-'}</td>
                      <td>
                        <button
                          className="btn-link"
                          onClick={() => navigate(`/terms/${term.id}`)}
                        >
                          {term.status === 'Draft' && isAdmin ? 'Edit' : 'View'}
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

      {/* Create New Version Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New T&C Version</h3>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>T&C Type *</label>
                <select
                  value={newVersion.type}
                  onChange={(e) => setNewVersion({ ...newVersion, type: e.target.value as TermsType })}
                  disabled={isCreating}
                >
                  <option value="PII_TERMS">PII & Data Privacy Terms</option>
                  <option value="LOAN_APPLICATION_TERMS">Loan Application Terms</option>
                </select>
              </div>

              <div className="form-group">
                <label>Version Number *</label>
                <input
                  type="text"
                  placeholder="e.g., 1.0, 2.1, 3.0"
                  value={newVersion.version}
                  onChange={(e) => setNewVersion({ ...newVersion, version: e.target.value })}
                  disabled={isCreating}
                />
                <p className="help-text">Use semantic versioning (e.g., 1.0, 2.0)</p>
              </div>

              <div className="form-group">
                <label>Content *</label>
                <textarea
                  placeholder="Enter the terms and conditions content..."
                  value={newVersion.content}
                  onChange={(e) => setNewVersion({ ...newVersion, content: e.target.value })}
                  rows={10}
                  disabled={isCreating}
                />
                <p className="help-text">Plain text or markdown. This will be created as a Draft.</p>
              </div>

              <div className="modal-actions">
                <button
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                  disabled={isCreating}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  onClick={handleCreateVersion}
                  disabled={isCreating}
                >
                  {isCreating ? 'Creating...' : 'Create Draft Version'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TermsList;

