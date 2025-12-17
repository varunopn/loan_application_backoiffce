// Mock API Service with localStorage persistence for Back Office POC

import {
  LoanApplication,
  UserProfile,
  DocumentItem,
  AuditEvent,
  IntegrationStatus,
  DashboardStats,
  ApplicationFilters,
  UserFilters,
  KycQueueFilters,
  AuditFilters,
  AuthUser,
  LoanApplicationStatus,
  KycStatus,
  DocumentStatus,
} from '../types';

// ===== Storage Keys =====
const STORAGE_KEYS = {
  LOAN_APPLICATIONS: 'loan_applications',
  USER_PROFILES: 'user_profiles',
  DOCUMENTS: 'documents',
  AUDIT_EVENTS: 'audit_events',
  INTEGRATION_STATUS: 'integration_status',
  CURRENT_USER: 'current_user',
};

// ===== Helper Functions =====
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

const generateId = () => Math.random().toString(36).substring(2, 11);

const getFromStorage = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const saveToStorage = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const getCurrentUser = (): AuthUser | null => {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

// ===== Audit Event Creation =====
const createAuditEvent = (
  entityType: AuditEvent['entityType'],
  entityId: string,
  eventType: AuditEvent['eventType'],
  details: Partial<AuditEvent> = {}
): AuditEvent => {
  const user = getCurrentUser();
  const event: AuditEvent = {
    id: generateId(),
    entityType,
    entityId,
    eventType,
    actorType: details.actorType || 'backoffice_user',
    actorId: user?.id,
    sourceSystem: details.sourceSystem || 'backOffice',
    timestamp: new Date().toISOString(),
    ...details,
  };

  const events = getFromStorage<AuditEvent>(STORAGE_KEYS.AUDIT_EVENTS);
  events.push(event);
  saveToStorage(STORAGE_KEYS.AUDIT_EVENTS, events);

  return event;
};

// ===== Authentication =====
export const login = async (username: string, password: string): Promise<AuthUser> => {
  await delay(400);
  
  if (!username || !password) {
    throw new Error('Username and password are required');
  }

  let role: AuthUser['role'] = 'Viewer';
  
  if (username.toLowerCase().includes('admin')) {
    role = 'Admin';
  } else if (username.toLowerCase().includes('kyc') || username.toLowerCase().includes('reviewer')) {
    role = 'KYC Reviewer';
  }

  const user: AuthUser = {
    id: generateId(),
    username,
    role,
  };

  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));

  createAuditEvent('System', 'login', 'SYNC_EVENT', {
    actorType: 'backoffice_user',
    actorId: user.id,
    metadata: { username, role },
  });

  return user;
};

export const logout = async (): Promise<void> => {
  await delay(100);
  const user = getCurrentUser();
  if (user) {
    createAuditEvent('System', 'logout', 'SYNC_EVENT', {
      actorType: 'backoffice_user',
      actorId: user.id,
    });
  }
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

export const getCurrentAuthUser = (): AuthUser | null => {
  return getCurrentUser();
};

// ===== Dashboard =====
export const getDashboardStats = async (): Promise<DashboardStats> => {
  await delay();
  
  const applications = getFromStorage<LoanApplication>(STORAGE_KEYS.LOAN_APPLICATIONS);
  const users = getFromStorage<UserProfile>(STORAGE_KEYS.USER_PROFILES);
  const integration = getFromStorage<IntegrationStatus>(STORAGE_KEYS.INTEGRATION_STATUS)[0];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const approvedToday = applications.filter(app => 
    app.status === 'Approved' && new Date(app.updatedAt) >= today
  ).length;

  const rejectedToday = applications.filter(app => 
    app.status === 'Rejected' && new Date(app.updatedAt) >= today
  ).length;

  const kycPendingCount = users.filter(user => 
    user.kycStatus === 'Submitted' || user.kycStatus === 'UnderReview'
  ).length;

  return {
    totalApplications: applications.length,
    applicationsInReview: applications.filter(app => app.status === 'Review').length,
    approvedToday,
    rejectedToday,
    kycPendingCount,
    integrationHealth: {
      successRate: integration?.successRate || 95,
      lastCallback: integration?.lastCallbackAt || new Date().toISOString(),
    },
  };
};

// ===== Loan Applications =====
export const listLoanApplications = async (filters?: ApplicationFilters): Promise<LoanApplication[]> => {
  await delay();
  
  let applications = getFromStorage<LoanApplication>(STORAGE_KEYS.LOAN_APPLICATIONS);

  if (filters) {
    if (filters.status) {
      applications = applications.filter(app => app.status === filters.status);
    }
    if (filters.userId) {
      applications = applications.filter(app => app.userId.includes(filters.userId!));
    }
    if (filters.externalRefId) {
      applications = applications.filter(app => 
        app.externalLoanRefId.toLowerCase().includes(filters.externalRefId!.toLowerCase())
      );
    }
    if (filters.dateFrom) {
      applications = applications.filter(app => 
        new Date(app.createdAt) >= new Date(filters.dateFrom!)
      );
    }
    if (filters.dateTo) {
      applications = applications.filter(app => 
        new Date(app.createdAt) <= new Date(filters.dateTo!)
      );
    }
  }

  return applications.sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
};

export const getLoanApplicationById = async (id: string): Promise<LoanApplication | null> => {
  await delay();
  
  const applications = getFromStorage<LoanApplication>(STORAGE_KEYS.LOAN_APPLICATIONS);
  return applications.find(app => app.id === id) || null;
};

// ===== Users =====
export const listUsers = async (filters?: UserFilters): Promise<UserProfile[]> => {
  await delay();
  
  let users = getFromStorage<UserProfile>(STORAGE_KEYS.USER_PROFILES);

  if (filters) {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      users = users.filter(user => 
        user.name.toLowerCase().includes(searchLower) ||
        user.emailOrPhone.toLowerCase().includes(searchLower) ||
        user.id.toLowerCase().includes(searchLower)
      );
    }
    if (filters.kycStatus) {
      users = users.filter(user => user.kycStatus === filters.kycStatus);
    }
  }

  return users.sort((a, b) => 
    new Date(b.kycLastUpdatedAt).getTime() - new Date(a.kycLastUpdatedAt).getTime()
  );
};

export const getUserById = async (id: string): Promise<UserProfile | null> => {
  await delay();
  
  const users = getFromStorage<UserProfile>(STORAGE_KEYS.USER_PROFILES);
  return users.find(user => user.id === id) || null;
};

export const updateUserNotes = async (userId: string, notes: string): Promise<void> => {
  await delay();
  
  const users = getFromStorage<UserProfile>(STORAGE_KEYS.USER_PROFILES);
  const userIndex = users.findIndex(user => user.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  const oldNotes = users[userIndex].notes || '';
  users[userIndex].notes = notes;
  saveToStorage(STORAGE_KEYS.USER_PROFILES, users);

  createAuditEvent('UserProfile', userId, 'FIELD_CHANGE', {
    fieldName: 'notes',
    previousValue: oldNotes,
    newValue: notes,
  });
};

// ===== KYC Queue =====
export const listKycQueue = async (filters?: KycQueueFilters): Promise<UserProfile[]> => {
  await delay();
  
  let users = getFromStorage<UserProfile>(STORAGE_KEYS.USER_PROFILES);

  users = users.filter(user => 
    user.kycStatus === 'Submitted' || user.kycStatus === 'UnderReview'
  );

  if (filters) {
    if (filters.status) {
      users = users.filter(user => user.kycStatus === filters.status);
    }
    if (filters.submissionDateFrom) {
      users = users.filter(user => 
        new Date(user.kycLastUpdatedAt) >= new Date(filters.submissionDateFrom!)
      );
    }
    if (filters.submissionDateTo) {
      users = users.filter(user => 
        new Date(user.kycLastUpdatedAt) <= new Date(filters.submissionDateTo!)
      );
    }
  }

  // Sort by oldest first (SLA-friendly)
  return users.sort((a, b) => 
    new Date(a.kycLastUpdatedAt).getTime() - new Date(b.kycLastUpdatedAt).getTime()
  );
};

export const getKycDocuments = async (userId: string): Promise<DocumentItem[]> => {
  await delay();
  
  const documents = getFromStorage<DocumentItem>(STORAGE_KEYS.DOCUMENTS);
  return documents.filter(doc => doc.userId === userId)
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
};

export const updateDocumentStatus = async (
  docId: string,
  status: DocumentStatus,
  note?: string
): Promise<void> => {
  await delay();
  
  const documents = getFromStorage<DocumentItem>(STORAGE_KEYS.DOCUMENTS);
  const docIndex = documents.findIndex(doc => doc.id === docId);
  
  if (docIndex === -1) {
    throw new Error('Document not found');
  }

  const oldStatus = documents[docIndex].status;
  documents[docIndex].status = status;
  if (note) {
    documents[docIndex].reviewerNote = note;
  }
  saveToStorage(STORAGE_KEYS.DOCUMENTS, documents);

  createAuditEvent('DocumentItem', docId, 'STATUS_CHANGE', {
    previousValue: oldStatus,
    newValue: status,
    metadata: { note, userId: documents[docIndex].userId },
  });
};

export const submitKycDecision = async (
  userId: string,
  decision: 'Approved' | 'Rejected' | 'RequestReupload',
  reason?: string,
  note?: string
): Promise<void> => {
  await delay(500);
  
  const users = getFromStorage<UserProfile>(STORAGE_KEYS.USER_PROFILES);
  const userIndex = users.findIndex(user => user.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  const oldStatus = users[userIndex].kycStatus;
  let newStatus: KycStatus;

  if (decision === 'Approved') {
    newStatus = 'Approved';
  } else if (decision === 'Rejected') {
    newStatus = 'Rejected';
  } else {
    newStatus = 'Submitted'; // Request re-upload
    
    // Reset document statuses
    const documents = getFromStorage<DocumentItem>(STORAGE_KEYS.DOCUMENTS);
    documents.forEach(doc => {
      if (doc.userId === userId) {
        doc.status = 'Pending';
        doc.reviewerNote = 'Re-upload requested';
      }
    });
    saveToStorage(STORAGE_KEYS.DOCUMENTS, documents);
  }

  users[userIndex].kycStatus = newStatus;
  users[userIndex].kycLastUpdatedAt = new Date().toISOString();
  saveToStorage(STORAGE_KEYS.USER_PROFILES, users);

  createAuditEvent('UserProfile', userId, 'KYC_DECISION', {
    previousValue: oldStatus,
    newValue: newStatus,
    metadata: { decision, reason, note },
  });
};

// ===== Audit Logs =====
export const listAuditEvents = async (filters?: AuditFilters): Promise<AuditEvent[]> => {
  await delay();
  
  let events = getFromStorage<AuditEvent>(STORAGE_KEYS.AUDIT_EVENTS);

  if (filters) {
    if (filters.entityType) {
      events = events.filter(event => event.entityType === filters.entityType);
    }
    if (filters.entityId) {
      events = events.filter(event => event.entityId.includes(filters.entityId!));
    }
    if (filters.eventType) {
      events = events.filter(event => event.eventType === filters.eventType);
    }
    if (filters.actorType) {
      events = events.filter(event => event.actorType === filters.actorType);
    }
    if (filters.sourceSystem) {
      events = events.filter(event => event.sourceSystem === filters.sourceSystem);
    }
    if (filters.dateFrom) {
      events = events.filter(event => 
        new Date(event.timestamp) >= new Date(filters.dateFrom!)
      );
    }
    if (filters.dateTo) {
      events = events.filter(event => 
        new Date(event.timestamp) <= new Date(filters.dateTo!)
      );
    }
  }

  return events.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
};

export const getAuditEventsForEntity = async (
  entityType: AuditEvent['entityType'],
  entityId: string
): Promise<AuditEvent[]> => {
  await delay();
  
  const events = getFromStorage<AuditEvent>(STORAGE_KEYS.AUDIT_EVENTS);
  return events
    .filter(event => event.entityType === entityType && event.entityId === entityId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

// ===== Integration Monitoring =====
export const getIntegrationStatus = async (): Promise<IntegrationStatus> => {
  await delay();
  
  const statuses = getFromStorage<IntegrationStatus>(STORAGE_KEYS.INTEGRATION_STATUS);
  
  if (statuses.length === 0) {
    const defaultStatus: IntegrationStatus = {
      lastSyncAt: new Date().toISOString(),
      lastCallbackAt: new Date().toISOString(),
      successRate: 95,
      errorCount: 3,
      lastError: undefined,
    };
    saveToStorage(STORAGE_KEYS.INTEGRATION_STATUS, [defaultStatus]);
    return defaultStatus;
  }
  
  return statuses[0];
};

// ===== Export CSV =====
export const exportCsv = (data: any[], filename: string): void => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        return `"${stringValue.replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// ===== Demo Controls =====
export const demo_setLoanStatus = async (
  appId: string,
  status: LoanApplicationStatus
): Promise<void> => {
  await delay();
  
  const applications = getFromStorage<LoanApplication>(STORAGE_KEYS.LOAN_APPLICATIONS);
  const appIndex = applications.findIndex(app => app.id === appId);
  
  if (appIndex === -1) {
    throw new Error('Application not found');
  }

  const oldStatus = applications[appIndex].status;
  applications[appIndex].status = status;
  applications[appIndex].updatedAt = new Date().toISOString();
  saveToStorage(STORAGE_KEYS.LOAN_APPLICATIONS, applications);

  createAuditEvent('LoanApplication', appId, 'STATUS_CHANGE', {
    previousValue: oldStatus,
    newValue: status,
    actorType: 'system',
    sourceSystem: 'loanEngineMock',
  });
};

export const demo_setKycStatus = async (
  userId: string,
  status: KycStatus
): Promise<void> => {
  await delay();
  
  const users = getFromStorage<UserProfile>(STORAGE_KEYS.USER_PROFILES);
  const userIndex = users.findIndex(user => user.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  const oldStatus = users[userIndex].kycStatus;
  users[userIndex].kycStatus = status;
  users[userIndex].kycLastUpdatedAt = new Date().toISOString();
  saveToStorage(STORAGE_KEYS.USER_PROFILES, users);

  createAuditEvent('UserProfile', userId, 'STATUS_CHANGE', {
    previousValue: oldStatus,
    newValue: status,
    actorType: 'system',
    sourceSystem: 'kycMock',
  });
};

export const demo_emitAuditEvent = async (event: Partial<AuditEvent>): Promise<void> => {
  await delay();
  
  const fullEvent: AuditEvent = {
    id: generateId(),
    entityType: event.entityType || 'System',
    entityId: event.entityId || 'demo',
    eventType: event.eventType || 'SYNC_EVENT',
    actorType: event.actorType || 'system',
    sourceSystem: event.sourceSystem || 'middleware',
    timestamp: new Date().toISOString(),
    ...event,
  };

  const events = getFromStorage<AuditEvent>(STORAGE_KEYS.AUDIT_EVENTS);
  events.push(fullEvent);
  saveToStorage(STORAGE_KEYS.AUDIT_EVENTS, events);
};

export const demo_seedData = async (): Promise<void> => {
  await delay(800);

  // Create 20 users
  const users: UserProfile[] = [];
  const kycStatuses: KycStatus[] = ['NotSubmitted', 'Submitted', 'UnderReview', 'Approved', 'Rejected'];
  
  for (let i = 1; i <= 20; i++) {
    const user: UserProfile = {
      id: `user-${i}`,
      name: `User ${i}`,
      emailOrPhone: `user${i}@example.com`,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      kycStatus: kycStatuses[Math.floor(Math.random() * kycStatuses.length)],
      kycLastUpdatedAt: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString(),
      riskTags: Math.random() > 0.7 ? ['HIGH_VALUE'] : undefined,
    };
    users.push(user);
  }
  saveToStorage(STORAGE_KEYS.USER_PROFILES, users);

  // Create 30 loan applications
  const applications: LoanApplication[] = [];
  const statuses: LoanApplicationStatus[] = ['Draft', 'Submitted', 'Review', 'Approved', 'Rejected', 'Signed', 'Disbursed'];
  
  for (let i = 1; i <= 30; i++) {
    const userId = users[Math.floor(Math.random() * users.length)].id;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    
    const app: LoanApplication = {
      id: `app-${i}`,
      userId,
      createdAt: createdAt.toISOString(),
      updatedAt: new Date(createdAt.getTime() + Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString(),
      status,
      externalLoanRefId: `EXT-LOAN-${1000 + i}`,
      loanRequest: {
        downpayment: Math.floor(Math.random() * 50000) + 10000,
        tenorMonths: [12, 24, 36, 48][Math.floor(Math.random() * 4)],
        amount: Math.floor(Math.random() * 500000) + 100000,
      },
      financialInfo: {
        monthlyIncome: Math.floor(Math.random() * 100000) + 30000,
        employmentDetail: ['Full-time', 'Self-employed', 'Contract'][Math.floor(Math.random() * 3)],
        yearsOfWork: Math.floor(Math.random() * 15) + 1,
      },
      location: Math.random() > 0.3 ? {
        lat: 13.7563 + (Math.random() - 0.5) * 0.1,
        lng: 100.5018 + (Math.random() - 0.5) * 0.1,
        capturedAt: createdAt.toISOString(),
      } : undefined,
      flags: status === 'Review' && Math.random() > 0.5 ? ['KYC_PENDING'] : undefined,
    };
    applications.push(app);
  }
  saveToStorage(STORAGE_KEYS.LOAN_APPLICATIONS, applications);

  // Create documents for users with KYC submitted/under review
  const documents: DocumentItem[] = [];
  const docTypes: DocumentItem['type'][] = ['ID', 'SELFIE', 'ADDRESS_PROOF', 'INCOME_PROOF'];
  
  users.forEach(user => {
    if (user.kycStatus === 'Submitted' || user.kycStatus === 'UnderReview' || user.kycStatus === 'Approved') {
      docTypes.forEach((type, idx) => {
        const doc: DocumentItem = {
          id: `doc-${user.id}-${idx}`,
          userId: user.id,
          type,
          filename: `${type.toLowerCase()}_${user.id}.jpg`,
          size: Math.floor(Math.random() * 2000000) + 100000,
          mimeType: 'image/jpeg',
          version: 1,
          uploadedAt: user.kycLastUpdatedAt,
          status: user.kycStatus === 'Approved' ? 'Verified' : 'Pending',
        };
        documents.push(doc);
      });
    }
  });
  saveToStorage(STORAGE_KEYS.DOCUMENTS, documents);

  // Create sample audit events
  const auditEvents: AuditEvent[] = [];
  applications.slice(0, 10).forEach(app => {
    auditEvents.push({
      id: generateId(),
      entityType: 'LoanApplication',
      entityId: app.id,
      eventType: 'STATUS_CHANGE',
      previousValue: 'Submitted',
      newValue: app.status,
      actorType: 'system',
      sourceSystem: 'loanEngineMock',
      timestamp: app.updatedAt,
    });
  });
  saveToStorage(STORAGE_KEYS.AUDIT_EVENTS, auditEvents);

  // Initialize integration status
  const integrationStatus: IntegrationStatus = {
    lastSyncAt: new Date().toISOString(),
    lastCallbackAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    successRate: 95.5,
    errorCount: 3,
  };
  saveToStorage(STORAGE_KEYS.INTEGRATION_STATUS, [integrationStatus]);

  createAuditEvent('System', 'seed', 'SYNC_EVENT', {
    actorType: 'system',
    sourceSystem: 'backOffice',
    metadata: { 
      message: 'Demo data seeded',
      userCount: users.length,
      applicationCount: applications.length,
      documentCount: documents.length,
    },
  });
};

export const demo_resetAllData = async (): Promise<void> => {
  await delay(300);
  
  Object.values(STORAGE_KEYS).forEach(key => {
    if (key !== STORAGE_KEYS.CURRENT_USER) {
      localStorage.removeItem(key);
    }
  });

  createAuditEvent('System', 'reset', 'SYNC_EVENT', {
    actorType: 'system',
    sourceSystem: 'backOffice',
    metadata: { message: 'All demo data reset' },
  });
};

