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
  TermsAndConditions,
  TermsFilters,
  TermsType,
  TermsStatus,
} from '../types';

// ===== Storage Keys =====
const STORAGE_KEYS = {
  LOAN_APPLICATIONS: 'loan_applications',
  USER_PROFILES: 'user_profiles',
  DOCUMENTS: 'documents',
  AUDIT_EVENTS: 'audit_events',
  INTEGRATION_STATUS: 'integration_status',
  TERMS_AND_CONDITIONS: 'terms_and_conditions',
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

  // Create sample Terms & Conditions
  const user = getCurrentUser();
  const termsAndConditions: TermsAndConditions[] = [
    // PII Terms - Active version
    {
      id: 'terms-pii-2',
      type: 'PII_TERMS',
      version: '2.0',
      content: 'PII & DATA PRIVACY TERMS v2.0\n\nEffective Date: January 1, 2024\n\n1. COLLECTION OF PERSONAL INFORMATION\nWe collect personal information including but not limited to: name, contact details, identification documents, financial information, and location data.\n\n2. USE OF PERSONAL INFORMATION\nYour personal information is used to:\n- Process loan applications\n- Verify identity (KYC)\n- Assess creditworthiness\n- Comply with legal obligations\n- Prevent fraud\n\n3. DATA SHARING\nWe may share your data with:\n- Credit bureaus\n- Partner financial institutions\n- Regulatory authorities (as required by law)\n\n4. DATA SECURITY\nWe implement industry-standard security measures to protect your data.\n\n5. YOUR RIGHTS\nYou have the right to:\n- Access your data\n- Request corrections\n- Request deletion (subject to legal retention requirements)\n- Withdraw consent\n\n6. CONTACT\nFor privacy concerns, contact: privacy@loanplatform.com',
      status: 'Active',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdBy: user?.id || 'system',
      activatedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
      activatedBy: user?.id || 'system',
    },
    // PII Terms - Inactive (previous version)
    {
      id: 'terms-pii-1',
      type: 'PII_TERMS',
      version: '1.0',
      content: 'PII & DATA PRIVACY TERMS v1.0\n\n[Previous version - now superseded]\n\nThis is the initial version of our privacy policy. It has been replaced by version 2.0 with enhanced protections and clearer language.',
      status: 'Inactive',
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      createdBy: user?.id || 'system',
      activatedAt: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000).toISOString(),
      activatedBy: user?.id || 'system',
    },
    // Loan Terms - Active version
    {
      id: 'terms-loan-1',
      type: 'LOAN_APPLICATION_TERMS',
      version: '1.5',
      content: 'LOAN APPLICATION TERMS & CONDITIONS v1.5\n\nEffective Date: December 1, 2024\n\n1. LOAN APPLICATION PROCESS\nBy submitting a loan application, you authorize us to:\n- Verify your identity and employment\n- Check your credit history\n- Contact provided references\n- Assess your financial capacity\n\n2. ELIGIBILITY CRITERIA\nApplicants must:\n- Be at least 21 years old\n- Have stable employment or income\n- Provide valid identification\n- Meet minimum income requirements\n\n3. INTEREST RATES & FEES\n- Interest rates vary based on creditworthiness\n- Processing fees apply\n- Early repayment is allowed without penalty\n\n4. LOAN APPROVAL\n- Applications are reviewed within 3-5 business days\n- Approval is not guaranteed\n- We reserve the right to request additional documentation\n\n5. REPAYMENT TERMS\n- Monthly installments as agreed\n- Late payment fees apply\n- Default may result in legal action\n\n6. DISCLAIMER\n- Loan approval subject to final verification\n- Terms may be modified based on risk assessment\n\n7. CONTACT\nFor loan inquiries: loans@loanplatform.com',
      status: 'Active',
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      createdBy: user?.id || 'system',
      activatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      activatedBy: user?.id || 'system',
    },
    // Loan Terms - Draft (upcoming version)
    {
      id: 'terms-loan-2',
      type: 'LOAN_APPLICATION_TERMS',
      version: '2.0',
      content: 'LOAN APPLICATION TERMS & CONDITIONS v2.0 [DRAFT]\n\n[This is a draft version being prepared for future activation]\n\nProposed changes:\n- Updated interest rate structure\n- New eligibility criteria for gig economy workers\n- Enhanced transparency in fee disclosure\n- Streamlined approval process\n\nNote: This version is under legal review and not yet active.',
      status: 'Draft',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      createdBy: user?.id || 'system',
    },
  ];
  saveToStorage(STORAGE_KEYS.TERMS_AND_CONDITIONS, termsAndConditions);

  createAuditEvent('System', 'seed', 'SYNC_EVENT', {
    actorType: 'system',
    sourceSystem: 'backOffice',
    metadata: { 
      message: 'Demo data seeded',
      userCount: users.length,
      applicationCount: applications.length,
      documentCount: documents.length,
      termsCount: termsAndConditions.length,
    },
  });
};

// ===== Terms & Conditions Management =====
export const listTermsAndConditions = async (filters?: TermsFilters): Promise<TermsAndConditions[]> => {
  await delay();
  
  let terms = getFromStorage<TermsAndConditions>(STORAGE_KEYS.TERMS_AND_CONDITIONS);

  if (filters) {
    if (filters.type) {
      terms = terms.filter(t => t.type === filters.type);
    }
    if (filters.status) {
      terms = terms.filter(t => t.status === filters.status);
    }
  }

  // Sort: Active first, then by type, then by version descending
  return terms.sort((a, b) => {
    if (a.status === 'Active' && b.status !== 'Active') return -1;
    if (a.status !== 'Active' && b.status === 'Active') return 1;
    if (a.type !== b.type) return a.type.localeCompare(b.type);
    return b.version.localeCompare(a.version);
  });
};

export const getTermsById = async (id: string): Promise<TermsAndConditions | null> => {
  await delay();
  
  const terms = getFromStorage<TermsAndConditions>(STORAGE_KEYS.TERMS_AND_CONDITIONS);
  return terms.find(t => t.id === id) || null;
};

export const createTermsVersion = async (
  type: TermsType,
  version: string,
  content: string
): Promise<TermsAndConditions> => {
  await delay();
  
  const user = getCurrentUser();
  if (!user) {
    throw new Error('User not authenticated');
  }

  const newTerms: TermsAndConditions = {
    id: generateId(),
    type,
    version,
    content,
    status: 'Draft',
    createdAt: new Date().toISOString(),
    createdBy: user.id,
  };

  const terms = getFromStorage<TermsAndConditions>(STORAGE_KEYS.TERMS_AND_CONDITIONS);
  terms.push(newTerms);
  saveToStorage(STORAGE_KEYS.TERMS_AND_CONDITIONS, terms);

  createAuditEvent('TermsAndConditions', newTerms.id, 'STATUS_CHANGE', {
    newValue: 'Draft',
    fieldName: 'status',
    metadata: { type, version, action: 'created' },
  });

  return newTerms;
};

export const updateTermsContent = async (id: string, content: string): Promise<void> => {
  await delay();
  
  const terms = getFromStorage<TermsAndConditions>(STORAGE_KEYS.TERMS_AND_CONDITIONS);
  const termIndex = terms.findIndex(t => t.id === id);
  
  if (termIndex === -1) {
    throw new Error('Terms not found');
  }

  if (terms[termIndex].status !== 'Draft') {
    throw new Error('Only Draft versions can be edited');
  }

  const oldContent = terms[termIndex].content;
  terms[termIndex].content = content;
  saveToStorage(STORAGE_KEYS.TERMS_AND_CONDITIONS, terms);

  createAuditEvent('TermsAndConditions', id, 'FIELD_CHANGE', {
    fieldName: 'content',
    previousValue: oldContent.substring(0, 100) + '...',
    newValue: content.substring(0, 100) + '...',
    metadata: { 
      type: terms[termIndex].type,
      version: terms[termIndex].version,
      contentLength: content.length,
    },
  });
};

export const activateTermsVersion = async (id: string): Promise<void> => {
  await delay(500);
  
  const user = getCurrentUser();
  if (!user) {
    throw new Error('User not authenticated');
  }

  const terms = getFromStorage<TermsAndConditions>(STORAGE_KEYS.TERMS_AND_CONDITIONS);
  const termIndex = terms.findIndex(t => t.id === id);
  
  if (termIndex === -1) {
    throw new Error('Terms not found');
  }

  const selectedTerms = terms[termIndex];
  const now = new Date().toISOString();

  // Find and deactivate current Active version of same type
  const currentActive = terms.find(t => 
    t.type === selectedTerms.type && t.status === 'Active'
  );

  if (currentActive) {
    const activeIndex = terms.findIndex(t => t.id === currentActive.id);
    terms[activeIndex].status = 'Inactive';
    
    createAuditEvent('TermsAndConditions', currentActive.id, 'STATUS_CHANGE', {
      previousValue: 'Active',
      newValue: 'Inactive',
      metadata: { 
        type: currentActive.type,
        version: currentActive.version,
        reason: `Replaced by version ${selectedTerms.version}`,
      },
    });
  }

  // Activate selected version
  terms[termIndex].status = 'Active';
  terms[termIndex].activatedAt = now;
  terms[termIndex].activatedBy = user.id;
  
  saveToStorage(STORAGE_KEYS.TERMS_AND_CONDITIONS, terms);

  createAuditEvent('TermsAndConditions', id, 'STATUS_CHANGE', {
    previousValue: selectedTerms.status,
    newValue: 'Active',
    metadata: { 
      type: selectedTerms.type,
      version: selectedTerms.version,
      activatedBy: user.username,
      replacedVersion: currentActive?.version,
    },
  });
};

export const getActiveTermsByType = async (type: TermsType): Promise<TermsAndConditions | null> => {
  await delay();
  
  const terms = getFromStorage<TermsAndConditions>(STORAGE_KEYS.TERMS_AND_CONDITIONS);
  return terms.find(t => t.type === type && t.status === 'Active') || null;
};

// ===== Demo Controls =====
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

