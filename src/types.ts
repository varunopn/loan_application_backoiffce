// Data Models for Back Office POC

export type LoanApplicationStatus = 
  | 'Draft' 
  | 'Submitted' 
  | 'Review' 
  | 'Approved' 
  | 'Rejected' 
  | 'Cancelled' 
  | 'Signed' 
  | 'Disbursed';

export type KycStatus = 
  | 'NotSubmitted' 
  | 'Submitted' 
  | 'UnderReview' 
  | 'Approved' 
  | 'Rejected';

export type DocumentType = 
  | 'ID' 
  | 'SELFIE' 
  | 'ADDRESS_PROOF' 
  | 'INCOME_PROOF' 
  | 'HOME_REG' 
  | 'MARRIAGE_CERT' 
  | 'GUARANTOR_DOC';

export type DocumentStatus = 'Pending' | 'Verified' | 'Rejected';

export type EntityType = 'LoanApplication' | 'UserProfile' | 'DocumentItem' | 'System';

export type EventType = 
  | 'STATUS_CHANGE' 
  | 'FIELD_CHANGE' 
  | 'DOCUMENT_UPLOADED' 
  | 'KYC_DECISION' 
  | 'SYNC_EVENT' 
  | 'ERROR';

export type ActorType = 'system' | 'backoffice_user' | 'user' | 'external_system';

export type SourceSystem = 'mobileApp' | 'backOffice' | 'middleware' | 'loanEngineMock' | 'kycMock';

export type UserRole = 'Viewer' | 'KYC Reviewer' | 'Admin';

export type TermsType = 'PII_TERMS' | 'LOAN_APPLICATION_TERMS';

export type TermsStatus = 'Draft' | 'Active' | 'Inactive';

export interface LoanApplication {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  status: LoanApplicationStatus;
  externalLoanRefId: string;
  loanRequest: {
    downpayment: number;
    tenorMonths: number;
    amount?: number;
  };
  financialInfo: {
    monthlyIncome: number;
    employmentDetail: string;
    yearsOfWork: number;
  };
  location?: {
    lat: number;
    lng: number;
    capturedAt: string;
  };
  flags?: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  emailOrPhone: string;
  createdAt: string;
  kycStatus: KycStatus;
  kycLastUpdatedAt: string;
  notes?: string;
  riskTags?: string[];
}

export interface DocumentItem {
  id: string;
  userId: string;
  type: DocumentType;
  filename: string;
  size: number;
  mimeType: string;
  version: number;
  uploadedAt: string;
  status: DocumentStatus;
  reviewerNote?: string;
}

export interface AuditEvent {
  id: string;
  entityType: EntityType;
  entityId: string;
  eventType: EventType;
  previousValue?: string;
  newValue?: string;
  fieldName?: string;
  actorType: ActorType;
  actorId?: string;
  sourceSystem: SourceSystem;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface IntegrationStatus {
  lastSyncAt: string;
  lastCallbackAt: string;
  successRate: number;
  errorCount: number;
  lastError?: string;
}

export interface TermsAndConditions {
  id: string;
  type: TermsType;
  version: string;
  content: string;
  status: TermsStatus;
  createdAt: string;
  createdBy: string;
  activatedAt?: string;
  activatedBy?: string;
}

export interface DashboardStats {
  totalApplications: number;
  applicationsInReview: number;
  approvedToday: number;
  rejectedToday: number;
  kycPendingCount: number;
  integrationHealth: {
    successRate: number;
    lastCallback: string;
  };
}

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
}

export interface ApplicationFilters {
  status?: LoanApplicationStatus;
  dateFrom?: string;
  dateTo?: string;
  userId?: string;
  externalRefId?: string;
}

export interface UserFilters {
  search?: string;
  kycStatus?: KycStatus;
}

export interface KycQueueFilters {
  status?: KycStatus;
  submissionDateFrom?: string;
  submissionDateTo?: string;
}

export interface AuditFilters {
  entityType?: EntityType;
  entityId?: string;
  eventType?: EventType;
  dateFrom?: string;
  dateTo?: string;
  actorType?: ActorType;
  sourceSystem?: SourceSystem;
}

export interface TermsFilters {
  type?: TermsType;
  status?: TermsStatus;
}

