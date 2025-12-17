import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/mockApi';
import '../styles/Reporting.css';

// Reporting Module
const Reporting: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);
  const navigate = useNavigate();

  const handleExportApplications = async () => {
    setIsExporting(true);
    try {
      const applications = await api.listLoanApplications();
      
      const exportData = applications.map(app => ({
        application_id: app.id,
        user_id: app.userId,
        status: app.status,
        external_ref_id: app.externalLoanRefId,
        downpayment: app.loanRequest.downpayment,
        tenor_months: app.loanRequest.tenorMonths,
        loan_amount: app.loanRequest.amount || '',
        monthly_income: app.financialInfo.monthlyIncome,
        employment: app.financialInfo.employmentDetail,
        years_of_work: app.financialInfo.yearsOfWork,
        created_at: app.createdAt,
        updated_at: app.updatedAt,
        flags: app.flags?.join('; ') || '',
      }));

      api.exportCsv(exportData, `loan_applications_${new Date().toISOString().split('T')[0]}.csv`);
      alert(`Exported ${applications.length} applications`);
    } catch (error) {
      console.error('Failed to export applications:', error);
      alert('Failed to export applications');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportUsers = async () => {
    setIsExporting(true);
    try {
      const users = await api.listUsers();
      
      const exportData = users.map(user => ({
        user_id: user.id,
        name: user.name,
        email_or_phone: user.emailOrPhone,
        kyc_status: user.kycStatus,
        kyc_last_updated: user.kycLastUpdatedAt,
        created_at: user.createdAt,
        risk_tags: user.riskTags?.join('; ') || '',
        notes: user.notes || '',
      }));

      api.exportCsv(exportData, `users_${new Date().toISOString().split('T')[0]}.csv`);
      alert(`Exported ${users.length} users`);
    } catch (error) {
      console.error('Failed to export users:', error);
      alert('Failed to export users');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAuditLogs = async () => {
    setIsExporting(true);
    try {
      const events = await api.listAuditEvents();
      
      const exportData = events.map(event => ({
        event_id: event.id,
        timestamp: event.timestamp,
        entity_type: event.entityType,
        entity_id: event.entityId,
        event_type: event.eventType,
        field_name: event.fieldName || '',
        previous_value: event.previousValue || '',
        new_value: event.newValue || '',
        actor_type: event.actorType,
        actor_id: event.actorId || '',
        source_system: event.sourceSystem,
        metadata: event.metadata ? JSON.stringify(event.metadata) : '',
      }));

      api.exportCsv(exportData, `audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
      alert(`Exported ${events.length} audit events`);
    } catch (error) {
      console.error('Failed to export audit logs:', error);
      alert('Failed to export audit logs');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportKycQueue = async () => {
    setIsExporting(true);
    try {
      const users = await api.listKycQueue();
      const allDocs = await Promise.all(
        users.map(user => api.getKycDocuments(user.id))
      );
      
      const exportData = users.map((user, idx) => ({
        user_id: user.id,
        name: user.name,
        email_or_phone: user.emailOrPhone,
        kyc_status: user.kycStatus,
        kyc_last_updated: user.kycLastUpdatedAt,
        total_documents: allDocs[idx].length,
        verified_documents: allDocs[idx].filter(d => d.status === 'Verified').length,
        pending_documents: allDocs[idx].filter(d => d.status === 'Pending').length,
        rejected_documents: allDocs[idx].filter(d => d.status === 'Rejected').length,
      }));

      api.exportCsv(exportData, `kyc_queue_${new Date().toISOString().split('T')[0]}.csv`);
      alert(`Exported ${users.length} KYC submissions`);
    } catch (error) {
      console.error('Failed to export KYC queue:', error);
      alert('Failed to export KYC queue');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="reporting">
      <div className="page-header">
        <h1>Reporting</h1>
        <p className="subtitle">Export data for analysis and reporting</p>
      </div>

      <div className="export-grid">
        <div className="export-card">
          <div className="export-icon">📄</div>
          <h3>Loan Applications</h3>
          <p>Export all loan applications with complete details including financial information and status.</p>
          <button
            className="btn-primary"
            onClick={handleExportApplications}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export Applications CSV'}
          </button>
          <button
            className="btn-link"
            onClick={() => navigate('/applications')}
          >
            View Applications
          </button>
        </div>

        <div className="export-card">
          <div className="export-icon">👥</div>
          <h3>User Profiles</h3>
          <p>Export user profiles including KYC status, contact information, and risk tags.</p>
          <button
            className="btn-primary"
            onClick={handleExportUsers}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export Users CSV'}
          </button>
          <button
            className="btn-link"
            onClick={() => navigate('/users')}
          >
            View Users
          </button>
        </div>

        <div className="export-card">
          <div className="export-icon">📋</div>
          <h3>Audit Logs</h3>
          <p>Export comprehensive audit trail of all system events and changes.</p>
          <button
            className="btn-primary"
            onClick={handleExportAuditLogs}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export Audit Logs CSV'}
          </button>
          <button
            className="btn-link"
            onClick={() => navigate('/audit')}
          >
            View Audit Logs
          </button>
        </div>

        <div className="export-card">
          <div className="export-icon">✅</div>
          <h3>KYC Queue</h3>
          <p>Export KYC submissions with document counts and verification status.</p>
          <button
            className="btn-primary"
            onClick={handleExportKycQueue}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export KYC Queue CSV'}
          </button>
          <button
            className="btn-link"
            onClick={() => navigate('/kyc')}
          >
            View KYC Queue
          </button>
        </div>
      </div>

      <div className="info-section">
        <h3>Export Information</h3>
        <ul>
          <li>All exports are generated in CSV format for easy import into spreadsheet applications</li>
          <li>Exports include current data from localStorage at the time of export</li>
          <li>File names include the current date for easy organization</li>
          <li>Large datasets may take a few moments to generate</li>
        </ul>
      </div>
    </div>
  );
};

export default Reporting;

