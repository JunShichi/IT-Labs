export type SupportedLanguage = 'en' | 'id' | string;

export interface TranslationDictionary {
  common: {
    save: string;
    cancel: string;
    close: string;
    back: string;
    delete: string;
    edit: string;
    refresh: string;
    sync: string;
    search: string;
    logout: string;
    login: string;
    loading: string;
    confirm: string;
    reset: string;
    filter: string;
    all: string;
    unread: string;
    status: string;
    actions: string;
    details: string;
    copy: string;
    copied: string;
    print: string;
    exportCsv: string;
    download: string;
    verified: string;
    pending: string;
    success: string;
    error: string;
    warning: string;
    operational: string;
  };
  header: {
    session: string;
    sessionLimitTooltip: string;
    refreshData: string;
    syncing: string;
    searchPlaceholder: string;
    searchTooltip: string;
    trackTicketShort: string;
    trackTicketTooltip: string;
    notificationsTitle: string;
    profileTooltip: string;
    onlineStatus: string;
  };
  auth: {
    systemBadge: string;
    portalSelectionTitle: string;
    portalSelectionSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    loginButton: string;
    authenticating: string;
    accountSuspendedError: string;
    portalLockedError: string;
    quickDemoNotice: string;
    chooseProfile: string;
    switchUser: string;
  };
  roles: {
    employee: {
      label: string;
      portalTitle: string;
      description: string;
    };
    technician: {
      label: string;
      portalTitle: string;
      description: string;
    };
    manager: {
      label: string;
      portalTitle: string;
      description: string;
    };
    generalAffairs: {
      label: string;
      portalTitle: string;
      description: string;
    };
  };
  nav: {
    dashboard: string;
    newTicket: string;
    onDesk: string;
    inProgress: string;
    verification: string;
    resolvedHistory: string;
    aiDiagnostic: string;
    serviceCatalog: string;
    automationScripts: string;
    slaMonitor: string;
    auditLogs: string;
    cmdbInventory: string;
    employeeDatabase: string;
    digitalAssets: string;
    ecosystemStatus: string;
    systemTools: string;
    operations: string;
  };
  ticket: {
    intakeTitle: string;
    intakeSubtitle: string;
    categoryTitle: string;
    categorySubtitle: string;
    deviceTitle: string;
    deviceSubtitle: string;
    issueTitleLabel: string;
    issueTitlePlaceholder: string;
    descLabel: string;
    descPlaceholder: string;
    realityLabel: string;
    realityPlaceholder: string;
    expectationLabel: string;
    expectationPlaceholder: string;
    priorityLabel: string;
    submitTicket: string;
    submitting: string;
    autoSaveNotice: string;
    resetForm: string;
    serialNumberLabel: string;
    serialDetectedLive: string;
    createdSuccessTitle: string;
    createdSuccessSubtitle: string;
    referenceCodeLabel: string;
    trackTicketButton: string;
    createAnotherButton: string;
  };
  notifications: {
    title: string;
    allTab: string;
    unreadTab: string;
    markAllRead: string;
    newBadge: string;
    emptyNotice: string;
  };
  language: {
    selectLanguage: string;
    currentLanguage: string;
    english: string;
    indonesian: string;
  };
}

