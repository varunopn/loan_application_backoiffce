import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TermsAndConditions } from '../types';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../services/mockApi';
import '../styles/TermsDetail.css';

// Terms & Conditions - Detail/Editor Page
const TermsDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [terms, setTerms] = useState<TermsAndConditions | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isActivating, setIsActivating] = useState(false);

  const isAdmin = user?.role === 'Admin';

  useEffect(() => {
    if (id) {
      loadTerms();
    }
  }, [id]);

  const loadTerms = async () => {
    setIsLoading(true);
    try {
      const data = await api.getTermsById(id!);
      setTerms(data);
      if (data) {
        setEditedContent(data.content);
      }
    } catch (error) {
      console.error('Failed to load terms:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveContent = async () => {
    if (!terms) return;

    setIsSaving(true);
    try {
      await api.updateTermsContent(terms.id, editedContent);
      alert('Content saved successfully');
      setIsEditing(false);
      await loadTerms();
    } catch (error) {
      console.error('Failed to save content:', error);
      alert('Failed to save content');
    } finally {
      setIsSaving(false);
    }
  };

  const handleActivate = async () => {
    if (!terms) return;

    const confirmMessage = `Activate ${getTypeLabel(terms.type)} version ${terms.version}?\n\nThis will deactivate the current Active version.`;
    
    if (!window.confirm(confirmMessage)) return;

    setIsActivating(true);
    try {
      await api.activateTermsVersion(terms.id);
      alert('Version activated successfully');
      await loadTerms();
    } catch (error) {
      console.error('Failed to activate version:', error);
      alert('Failed to activate version');
    } finally {
      setIsActivating(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedContent(terms?.content || '');
    setIsEditing(false);
  };

  if (isLoading) {
    return <div className="loading">Loading terms...</div>;
  }

  if (!terms) {
    return (
      <div className="error">
        <h2>Terms Not Found</h2>
        <button className="btn-secondary" onClick={() => navigate('/terms')}>
          Back to Terms List
        </button>
      </div>
    );
  }

  const getTypeLabel = (type: string): string => {
    return type === 'PII_TERMS' ? 'PII & Data Privacy' : 'Loan Application';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  const canEdit = isAdmin && terms.status === 'Draft';
  const canActivate = isAdmin && (terms.status === 'Draft' || terms.status === 'Inactive');

  return (
    <div className="terms-detail">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/terms')}>
          ← Back to Terms List
        </button>
        <h1>T&C Detail</h1>
      </div>

      {!isAdmin && (
        <div className="alert alert-info">
          You have read-only access. Only Admins can edit and activate T&C versions.
        </div>
      )}

      <div className="info-card">
        <div className="terms-header">
          <div>
            <h2>{getTypeLabel(terms.type)} Terms</h2>
            <p className="version-label">Version {terms.version}</p>
          </div>
          <div className="terms-status">
            <span className={`badge badge-large badge-${terms.status.toLowerCase()}`}>
              {terms.status}
            </span>
            {terms.status === 'Active' && <span className="active-icon">✓ Active</span>}
          </div>
        </div>

        <div className="metadata-grid">
          <div className="metadata-item">
            <label>Created At</label>
            <div>{formatDate(terms.createdAt)}</div>
          </div>
          <div className="metadata-item">
            <label>Created By</label>
            <div className="mono">{terms.createdBy}</div>
          </div>
          {terms.activatedAt && (
            <>
              <div className="metadata-item">
                <label>Activated At</label>
                <div>{formatDate(terms.activatedAt)}</div>
              </div>
              <div className="metadata-item">
                <label>Activated By</label>
                <div className="mono">{terms.activatedBy || '-'}</div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="info-card content-card">
        <div className="content-header">
          <h3>Content</h3>
          {!isEditing && canEdit && (
            <button className="btn-secondary" onClick={() => setIsEditing(true)}>
              ✏️ Edit Content
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="edit-mode">
            <textarea
              className="content-editor"
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              rows={20}
              disabled={isSaving}
            />
            <div className="edit-actions">
              <button
                className="btn-secondary"
                onClick={handleCancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleSaveContent}
                disabled={isSaving || editedContent === terms.content}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        ) : (
          <div className="content-display">
            <pre>{terms.content}</pre>
          </div>
        )}
      </div>

      {terms.status !== 'Active' && (
        <div className="info-card version-control-card">
          <h3>Version Control</h3>
          
          {terms.status === 'Draft' && (
            <div className="version-info">
              <p>This version is in <strong>Draft</strong> status:</p>
              <ul>
                <li>Can be edited</li>
                <li>Not visible to mobile app users</li>
                <li>Can be activated when ready</li>
              </ul>
            </div>
          )}

          {terms.status === 'Inactive' && (
            <div className="version-info">
              <p>This version is <strong>Inactive</strong>:</p>
              <ul>
                <li>Previously active, now superseded</li>
                <li>Read-only (cannot be edited)</li>
                <li>Can be reactivated if needed</li>
              </ul>
            </div>
          )}

          {canActivate && (
            <div className="activation-section">
              <h4>Activate This Version</h4>
              <p>
                Activating this version will make it the active version shown to users.
                The current active version (if any) will be set to Inactive.
              </p>
              <button
                className="btn-warning btn-large"
                onClick={handleActivate}
                disabled={isActivating}
              >
                {isActivating ? 'Activating...' : '⚡ Activate This Version'}
              </button>
            </div>
          )}

          {!isAdmin && (
            <p className="help-text">
              Only Admins can activate T&C versions.
            </p>
          )}
        </div>
      )}

      {terms.status === 'Active' && (
        <div className="info-card active-version-card">
          <h3>✓ Active Version</h3>
          <p>This is the currently active version being shown to mobile app users.</p>
          <ul>
            <li>Cannot be edited (create a new version to make changes)</li>
            <li>Mobile app fetches this version via API</li>
            <li>Will remain active until a new version is activated</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default TermsDetail;

