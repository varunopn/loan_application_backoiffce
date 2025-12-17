import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserProfile, DocumentItem, DocumentStatus } from '../types';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../services/mockApi';
import '../styles/KycReview.css';

// Manual KYC Review - Review Detail Page
const KycReview: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);

  useEffect(() => {
    if (userId) {
      loadKycData();
    }
  }, [userId]);

  const loadKycData = async () => {
    setIsLoading(true);
    try {
      const [userData, docsData] = await Promise.all([
        api.getUserById(userId!),
        api.getKycDocuments(userId!),
      ]);
      setUser(userData);
      setDocuments(docsData);
    } catch (error) {
      console.error('Failed to load KYC data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentStatusChange = async (
    docId: string,
    status: DocumentStatus,
    note?: string
  ) => {
    setIsSaving(true);
    try {
      await api.updateDocumentStatus(docId, status, note);
      await loadKycData();
      alert('Document status updated');
    } catch (error) {
      console.error('Failed to update document:', error);
      alert('Failed to update document status');
    } finally {
      setIsSaving(false);
    }
  };

  const handleKycDecision = async (decision: 'Approved' | 'Rejected' | 'RequestReupload') => {
    if (!user) return;

    const reason = decision === 'Rejected' 
      ? prompt('Please provide a reason for rejection:')
      : undefined;

    if (decision === 'Rejected' && !reason) {
      alert('Reason is required for rejection');
      return;
    }

    const note = decision === 'RequestReupload'
      ? prompt('Please provide instructions for re-upload:')
      : undefined;

    const confirmMessage = 
      decision === 'Approved' ? 'Are you sure you want to APPROVE this KYC?' :
      decision === 'Rejected' ? 'Are you sure you want to REJECT this KYC?' :
      'Are you sure you want to REQUEST RE-UPLOAD?';

    if (!window.confirm(confirmMessage)) return;

    setIsSaving(true);
    try {
      await api.submitKycDecision(user.id, decision, reason, note);
      alert(`KYC ${decision === 'Approved' ? 'approved' : decision === 'Rejected' ? 'rejected' : 'reupload requested'} successfully`);
      navigate('/kyc');
    } catch (error) {
      console.error('Failed to submit KYC decision:', error);
      alert('Failed to submit KYC decision');
    } finally {
      setIsSaving(false);
    }
  };

  const canReviewKyc = authUser?.role === 'KYC Reviewer' || authUser?.role === 'Admin';

  if (isLoading) {
    return <div className="loading">Loading KYC review...</div>;
  }

  if (!user) {
    return (
      <div className="error">
        <h2>User Not Found</h2>
        <button className="btn-secondary" onClick={() => navigate('/kyc')}>
          Back to KYC Queue
        </button>
      </div>
    );
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const allDocumentsVerified = documents.length > 0 && 
    documents.every(doc => doc.status === 'Verified');

  return (
    <div className="kyc-review">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/kyc')}>
          ← Back to KYC Queue
        </button>
        <h1>KYC Review Detail</h1>
      </div>

      {!canReviewKyc && (
        <div className="alert alert-warning">
          You do not have permission to review KYC. Only KYC Reviewers and Admins can perform KYC actions.
        </div>
      )}

      <div className="info-card">
        <h2>User Information</h2>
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
            </div>
          </div>
          <div className="info-item">
            <label>KYC Last Updated</label>
            <div>{formatDate(user.kycLastUpdatedAt)}</div>
          </div>
          <div className="info-item">
            <button
              className="btn-link"
              onClick={() => navigate(`/users/${user.id}`)}
            >
              View Full User Profile
            </button>
          </div>
        </div>
      </div>

      <div className="info-card">
        <h2>KYC Documents ({documents.length})</h2>
        
        {documents.length === 0 ? (
          <p className="empty-state">No documents uploaded yet</p>
        ) : (
          <div className="documents-list">
            {documents.map(doc => (
              <div key={doc.id} className="document-item">
                <div className="document-header">
                  <div className="document-type">{doc.type}</div>
                  <span className={`badge badge-${doc.status.toLowerCase()}`}>
                    {doc.status}
                  </span>
                </div>
                <div className="document-info">
                  <div className="document-filename">{doc.filename}</div>
                  <div className="document-meta">
                    {formatFileSize(doc.size)} • {doc.mimeType} • v{doc.version}
                  </div>
                  <div className="document-meta">
                    Uploaded: {formatDate(doc.uploadedAt)}
                  </div>
                  {doc.reviewerNote && (
                    <div className="reviewer-note">
                      <strong>Note:</strong> {doc.reviewerNote}
                    </div>
                  )}
                </div>
                <div className="document-actions">
                  <button
                    className="btn-secondary btn-sm"
                    onClick={() => setSelectedDoc(doc)}
                  >
                    Preview
                  </button>
                  {canReviewKyc && (
                    <>
                      {doc.status !== 'Verified' && (
                        <button
                          className="btn-success btn-sm"
                          onClick={() => handleDocumentStatusChange(doc.id, 'Verified')}
                          disabled={isSaving}
                        >
                          Verify
                        </button>
                      )}
                      {doc.status !== 'Rejected' && (
                        <button
                          className="btn-danger btn-sm"
                          onClick={() => {
                            const note = prompt('Rejection note:');
                            if (note) handleDocumentStatusChange(doc.id, 'Rejected', note);
                          }}
                          disabled={isSaving}
                        >
                          Reject
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {canReviewKyc && documents.length > 0 && (
        <div className="kyc-decision-section">
          <h2>Final KYC Decision</h2>
          <div className="decision-buttons">
            <button
              className="btn-success"
              onClick={() => handleKycDecision('Approved')}
              disabled={isSaving || !allDocumentsVerified}
            >
              Approve KYC
            </button>
            <button
              className="btn-danger"
              onClick={() => handleKycDecision('Rejected')}
              disabled={isSaving}
            >
              Reject KYC
            </button>
            <button
              className="btn-warning"
              onClick={() => handleKycDecision('RequestReupload')}
              disabled={isSaving}
            >
              Request Re-upload
            </button>
          </div>
          {!allDocumentsVerified && (
            <p className="help-text">
              All documents must be verified before you can approve the KYC.
            </p>
          )}
        </div>
      )}

      {/* Document Preview Modal */}
      {selectedDoc && (
        <div className="modal-overlay" onClick={() => setSelectedDoc(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Document Preview: {selectedDoc.type}</h3>
              <button className="modal-close" onClick={() => setSelectedDoc(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="preview-placeholder">
                <div className="preview-icon">📄</div>
                <div className="preview-info">
                  <p><strong>Filename:</strong> {selectedDoc.filename}</p>
                  <p><strong>Type:</strong> {selectedDoc.mimeType}</p>
                  <p><strong>Size:</strong> {formatFileSize(selectedDoc.size)}</p>
                  <p className="preview-note">
                    [POC: In production, this would show the actual document image/PDF]
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KycReview;

