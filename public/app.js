(function () {
  'use strict';

  // ---- Theme Preference (UI preference only; zero app data or auth in localStorage) ----
  const THEME_STORAGE_KEY = 'velvetBoxThemeV1';

  // ---- DOM references (matching /public/code.html verbatim) ----
  const loginGate = document.getElementById('loginGate');
  const appShell = document.getElementById('appShell');
  const ambientLayer = document.getElementById('ambient-jewellery-layer');
  const loginHeroBtn = document.getElementById('login-hero-btn');
  const gateBackBtn = document.getElementById('gate-back-btn');
  const gateLoginForm = document.getElementById('gate-login-form');
  const gateEmailInput = document.getElementById('gate-email-input');
  const gatePasswordInput = document.getElementById('gate-password-input');
  const gateTogglePasswordBtn = document.getElementById('gate-toggle-password-btn');
  const gateSubmitBtn = document.getElementById('gate-submit-btn');
  const gateRetryBtn = document.getElementById('gate-retry-btn');
  const gateOpenOrdersBtn = document.getElementById('gate-open-orders-btn');
  const gateWelcomeTitle = document.getElementById('gate-welcome-title');
  const gateWelcomeSubtitle = document.getElementById('gate-welcome-subtitle');

  // Header Navigation & Profile Dropdown
  const navBackToMakingOrderBtn = document.getElementById('navBackToMakingOrderBtn');
  const navMakingOrderRoot = document.getElementById('navMakingOrderRoot');
  const navMakingOrderBtn = document.getElementById('navMakingOrderBtn');
  const navMakingOrderSub = document.getElementById('navMakingOrderSub');
  const navDashboardLink = document.getElementById('navDashboardLink');
  const navOrdersLink = document.getElementById('navOrdersLink');
  const navManufacturersLink = document.getElementById('navManufacturersLink');

  const profileMenuWrap = document.getElementById('profileMenuWrap');
  const profileDropdownMenu = document.getElementById('profileDropdownMenu');
  const profileMenuEmail = document.getElementById('profileMenuEmail');
  const profileMenuAvatar = document.getElementById('profileMenuAvatar');
  const activeUserChip = document.getElementById('activeUserChip');
  const activeUserAvatar = document.getElementById('activeUserAvatar');
  const activeUserName = document.getElementById('activeUserName');
  const activeUserRole = document.getElementById('activeUserRole');
  const activeUserStatusDot = document.getElementById('activeUserStatusDot');
  const themeLightBtn = document.getElementById('themeLightBtn');
  const themeDarkBtn = document.getElementById('themeDarkBtn');
  const openSettingsBtn = document.getElementById('openSettingsBtn');
  const headerSignOutBtn = document.getElementById('headerSignOutBtn');

  // Views
  const ordersView = document.getElementById('ordersView');
  const dashboardView = document.getElementById('dashboardView');
  const manufacturersView = document.getElementById('manufacturersView');

  // Orders Filter & Toolbar
  const searchInput = document.getElementById('searchInput');
  const statusFilterEl = document.getElementById('statusFilter');
  const manufacturerFilter = document.getElementById('manufacturerFilter');
  const ordersList = document.getElementById('ordersList');
  const emptyState = document.getElementById('emptyOrdersState');
  const toggleSelectModeCheckbox = document.getElementById('toggleSelectModeCheckbox');
  const selectedCountBadge = document.getElementById('selectedCountBadge');
  const whatsappSelectedCountBadge = document.getElementById('whatsappSelectedCountBadge');
  const sendWhatsappSheetBtn = document.getElementById('sendWhatsappSheetBtn');
  const downloadOrderSheetBtn = document.getElementById('downloadOrderSheetBtn');
  const newOrderBtn = document.getElementById('newOrderBtn');
  const emptyAddBtn = document.getElementById('emptyAddBtn');

  // Dashboard Alerts
  const inlineDashAlertCountBadge = document.getElementById('inlineDashAlertCountBadge');
  const inlineDashAlertsList = document.getElementById('inlineDashAlertsList');

  // Order modal
  const dialog = document.getElementById('orderDialog');
  const dialogTitle = document.getElementById('orderDialogTitle');
  const modalStatusBadge = document.getElementById('modalStatusBadge');
  const orderDialogForm = document.getElementById('orderDialogForm') || (dialog ? dialog.querySelector('form') : null);
  const modalSku = document.getElementById('modalSku');
  const modalProduct = document.getElementById('modalProduct');
  const modalPieces = document.getElementById('modalPieces');
  const modalWeightPc = document.getElementById('modalWeightPc');
  const modalTotalWeight = document.getElementById('modalTotalWeight');
  const modalActualWeight = document.getElementById('modalActualWeight');
  const modalOrderDate = document.getElementById('modalOrderDate');
  const modalDeadlineDate = document.getElementById('modalDeadlineDate');
  const modalNotes = document.getElementById('modalNotes');
  const modalManufacturer = document.getElementById('modalManufacturer');
  const modalMetalChips = document.getElementById('modalMetalChips');
  const modalNewMetalInput = document.getElementById('modalNewMetalInput');
  const modalAddMetalBtn = document.getElementById('modalAddMetalBtn');
  const modalImageInput = document.getElementById('modalImageInput');
  const modalImageUploadLabel = document.getElementById('modalImageUploadLabel');
  const modalImagePreview = document.getElementById('modalImagePreview');
  const modalImagePlaceholder = document.getElementById('modalImagePlaceholder');
  const modalImageName = document.getElementById('modalImageName');
  const modalImagesCountBadge = document.getElementById('modalImagesCountBadge');
  const modalImagesGrid = document.getElementById('modalImagesGrid');
  const modalColorGroupsEl = document.getElementById('modalColorGroups');
  const modalVariantSummary = document.getElementById('modalVariantSummary');
  const modalNewColorGroupInput = document.getElementById('modalNewColorGroupInput');
  const modalAddColorGroupBtn = document.getElementById('modalAddColorGroupBtn');
  const closeOrderDialogBtn = document.getElementById('closeOrderDialogBtn');
  const cancelOrderDialogBtn = document.getElementById('cancelOrderDialogBtn');
  const addAnotherProductBtn = document.getElementById('addAnotherProductBtn');
  const saveOrderBtn = document.getElementById('saveOrderBtn');
  const modalOrderCodeDisplay = document.getElementById('modalOrderCodeDisplay');
  const modalOrderName = document.getElementById('modalOrderName');
  const modalOrderProductsBar = document.getElementById('modalOrderProductsBar');
  const modalOrderProductsSummary = document.getElementById('modalOrderProductsSummary');
  const modalOrderProductsTabs = document.getElementById('modalOrderProductsTabs');

  // Product Image Lightbox modal
  const lightboxDialog = document.getElementById('productImageLightboxDialog');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCounterBadge = document.getElementById('lightboxCounterBadge');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxZoomOutBtn = document.getElementById('lightboxZoomOutBtn');
  const lightboxZoomResetBtn = document.getElementById('lightboxZoomResetBtn');
  const lightboxZoomInBtn = document.getElementById('lightboxZoomInBtn');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxScrollTrack = document.getElementById('lightboxScrollTrack');
  const lightboxThumbsStrip = document.getElementById('lightboxThumbsStrip');
  const lightboxSingleHint = document.getElementById('lightboxSingleHint');
  const lightboxEditOrderBtn = document.getElementById('lightboxEditOrderBtn');

  // Delivery modal
  const deliveryDialog = document.getElementById('deliveryDialog');
  const deliveryModalStatusBadge = document.getElementById('deliveryModalStatusBadge');
  const deliveryDialogSubtitle = document.getElementById('deliveryDialogSubtitle');
  const deliveryPcsSummary = document.getElementById('deliveryPcsSummary');
  const deliveryPcsBar = document.getElementById('deliveryPcsBar');
  const deliveryPcsRemaining = document.getElementById('deliveryPcsRemaining');
  const deliveryWeightSummary = document.getElementById('deliveryWeightSummary');
  const deliveryWeightBar = document.getElementById('deliveryWeightBar');
  const deliveryWeightRemaining = document.getElementById('deliveryWeightRemaining');
  const deliveryVariantList = document.getElementById('deliveryVariantList');
  const deliveryVariantTotals = document.getElementById('deliveryVariantTotals');
  const deliveryEntryForm = document.getElementById('deliveryEntryForm');
  const deliveryDateInput = document.getElementById('deliveryDateInput');
  const deliveryStatusSelect = document.getElementById('deliveryStatusSelect');
  const deliveryPcsInput = document.getElementById('deliveryPcsInput');
  const deliveryWeightInput = document.getElementById('deliveryWeightInput');
  const deliveryBillInput = document.getElementById('deliveryBillInput');
  const deliveryBillName = document.getElementById('deliveryBillName');
  const deliveryNoteInput = document.getElementById('deliveryNoteInput');
  const deliveryHistoryList = document.getElementById('deliveryHistoryList');
  const deliveryHistoryCount = document.getElementById('deliveryHistoryCount');
  const saveDeliveryDialogBtn = document.getElementById('saveDeliveryDialogBtn');
  const closeDeliveryDialogBtn = document.getElementById('closeDeliveryDialogBtn');
  const cancelDeliveryDialogBtn = document.getElementById('cancelDeliveryDialogBtn');

  // Order Statement & Bills modal
  const historyDialog = document.getElementById('historyDialog');
  const historyModalStatusBadge = document.getElementById('historyModalStatusBadge');
  const historyDialogSubtitle = document.getElementById('historyDialogSubtitle');
  const historySummaryBar = document.getElementById('historySummaryBar');
  const historyTimelineList = document.getElementById('historyTimelineList');
  const closeHistoryDialogBtn = document.getElementById('closeHistoryDialogBtn');
  const doneHistoryDialogBtn = document.getElementById('doneHistoryDialogBtn');

  // Order Audit History Log modal
  const orderAuditDialog = document.getElementById('orderAuditDialog');
  const orderAuditStatusBadge = document.getElementById('orderAuditStatusBadge');
  const orderAuditSubtitle = document.getElementById('orderAuditSubtitle');
  const orderAuditSummaryBar = document.getElementById('orderAuditSummaryBar');
  const orderAuditTimelineList = document.getElementById('orderAuditTimelineList');
  const closeOrderAuditDialogBtn = document.getElementById('closeOrderAuditDialogBtn');
  const doneOrderAuditDialogBtn = document.getElementById('doneOrderAuditDialogBtn');

  // A4 Order sheet modal (Exact PDF format preserved)
  const orderSheetDialog = document.getElementById('orderSheetDialog');
  const orderSheetCountBadge = document.getElementById('orderSheetCountBadge');
  const orderSheetPages = document.getElementById('orderSheetPages');
  const closeOrderSheetBtn = document.getElementById('closeOrderSheetBtn');
  const cancelOrderSheetBtn = document.getElementById('cancelOrderSheetBtn');
  const confirmOrderSheetPdfBtn = document.getElementById('confirmOrderSheetPdfBtn');
  const printOrderSheetRoot = document.getElementById('printOrderSheetRoot');

  // WhatsApp sheet modal
  const whatsappSheetDialog = document.getElementById('whatsappSheetDialog');
  const whatsappSheetCountBadge = document.getElementById('whatsappSheetCountBadge');
  const whatsappSheetMessage = document.getElementById('whatsappSheetMessage');
  const whatsappImagesBundleWrap = document.getElementById('whatsappImagesBundleWrap');
  const whatsappImagesBundleCount = document.getElementById('whatsappImagesBundleCount');
  const whatsappImagesBundleGrid = document.getElementById('whatsappImagesBundleGrid');
  const whatsappSheetPages = document.getElementById('whatsappSheetPages');
  const karigarSelectorGrid = document.getElementById('karigarSelectorGrid');
  const selectedKarigarHint = document.getElementById('selectedKarigarHint');
  const closeWhatsappSheetBtn = document.getElementById('closeWhatsappSheetBtn');
  const cancelWhatsappSheetBtn = document.getElementById('cancelWhatsappSheetBtn');
  const copyWhatsappCombinedBtn = document.getElementById('copyWhatsappCombinedBtn');
  const shareWhatsappAppBtn = document.getElementById('shareWhatsappAppBtn');
  const downloadWhatsappSheetPngBtn = document.getElementById('downloadWhatsappSheetPngBtn');
  const downloadWhatsappZipBtn = document.getElementById('downloadWhatsappZipBtn');
  const confirmWhatsappSheetBtn = document.getElementById('confirmWhatsappSheetBtn');
  const whatsappDispatchBanner = document.getElementById('whatsappDispatchBanner');
  const whatsappDispatchBannerTitle = document.getElementById('whatsappDispatchBannerTitle');
  const whatsappDispatchBannerText = document.getElementById('whatsappDispatchBannerText');
  const whatsappBannerCopyBtn = document.getElementById('whatsappBannerCopyBtn');
  const whatsappBannerReopenWaBtn = document.getElementById('whatsappBannerReopenWaBtn');

  // Manufacturers view & modals
  const manufacturersList = document.getElementById('manufacturersList');
  const addManufacturerBtn = document.getElementById('addManufacturerBtn');
  const manufacturerDialog = document.getElementById('manufacturerDialog');
  const manufacturerDialogTitle = document.getElementById('manufacturerDialogTitle');
  const manufacturerForm = document.getElementById('manufacturerForm');
  const mfrNameInput = document.getElementById('mfrNameInput');
  const mfrPhoneInput = document.getElementById('mfrPhoneInput');
  const mfrLocationInput = document.getElementById('mfrLocationInput');
  const mfrSpecialtyInput = document.getElementById('mfrSpecialtyInput');
  const closeManufacturerDialogBtn = document.getElementById('closeManufacturerDialogBtn');
  const cancelManufacturerDialogBtn = document.getElementById('cancelManufacturerDialogBtn');

  const mfrHistoryDialog = document.getElementById('mfrHistoryDialog');
  const mfrHistoryDialogTitle = document.getElementById('mfrHistoryDialogTitle');
  const mfrHistorySubtitle = document.getElementById('mfrHistorySubtitle');
  const mfrHistoryScoreSummary = document.getElementById('mfrHistoryScoreSummary');
  const mfrHistoryOrderList = document.getElementById('mfrHistoryOrderList');
  const closeMfrHistoryDialogBtn = document.getElementById('closeMfrHistoryDialogBtn');

  // Settings Hub & Team Access modal
  const settingsDialog = document.getElementById('settingsDialog');
  const settingsDialogTitle = document.getElementById('settingsDialogTitle');
  const settingsDialogSubtitle = document.getElementById('settingsDialogSubtitle');
  const settingsBackToHubBtn = document.getElementById('settingsBackToHubBtn');
  const settingsHubView = document.getElementById('settingsHubView');
  const openTeamAccessBtn = document.getElementById('openTeamAccessBtn');
  const hubUsersCountBadge = document.getElementById('hubUsersCountBadge');
  const settingsTeamAccessView = document.getElementById('settingsTeamAccessView');
  const closeSettingsDialogBtn = document.getElementById('closeSettingsDialogBtn');
  const settingsTabBtns = Array.from(document.querySelectorAll('.settings-tab-btn'));
  const settingsPanelUsers = document.getElementById('settingsPanelUsers');
  const settingsPanelLogin = document.getElementById('settingsPanelLogin');
  const settingsPanelActivity = document.getElementById('settingsPanelActivity');
  const createUserForm = document.getElementById('createUserForm');
  const createUserFormTitle = document.getElementById('createUserFormTitle');
  const createUserSubmitIcon = document.getElementById('createUserSubmitIcon');
  const createUserSubmitLabel = document.getElementById('createUserSubmitLabel');
  const userEditCancelBtn = document.getElementById('userEditCancelBtn');
  const userPhotoInput = document.getElementById('userPhotoInput');
  const userPhotoPreview = document.getElementById('userPhotoPreview');
  const userPhotoInitial = document.getElementById('userPhotoInitial');
  const userNameInput = document.getElementById('userNameInput');
  const userEmailInput = document.getElementById('userEmailInput');
  const userPasswordInput = document.getElementById('userPasswordInput');
  const userPasswordToggleBtn = document.getElementById('userPasswordToggleBtn');
  const userPasswordHint = document.getElementById('userPasswordHint');
  const usersListEl = document.getElementById('usersList');
  const usersCountBadge = document.getElementById('usersCountBadge');
  const sessionUserAvatar = document.getElementById('sessionUserAvatar');
  const sessionUserName = document.getElementById('sessionUserName');
  const sessionUserEmail = document.getElementById('sessionUserEmail');
  const logoutBtn = document.getElementById('logoutBtn');
  const userLoginForm = document.getElementById('userLoginForm');
  const loginEmailInput = document.getElementById('loginEmailInput');
  const loginPasswordInput = document.getElementById('loginPasswordInput');
  const loginPasswordToggleBtn = document.getElementById('loginPasswordToggleBtn');
  const loginErrorText = document.getElementById('loginErrorText');
  const activityCountBadge = document.getElementById('activityCountBadge');
  const activitySearchInput = document.getElementById('activitySearchInput');
  const activityLogList = document.getElementById('activityLogList');

  // Toast & Anchored Delete Popover
  const whatsappToast = document.getElementById('whatsappToast');
  const whatsappToastText = document.getElementById('whatsappToastText');
  const deleteConfirmPopover = document.getElementById('deleteConfirmPopover');
  const deleteConfirmTitle = document.getElementById('deleteConfirmTitle');
  const deleteConfirmNoBtn = document.getElementById('deleteConfirmNoBtn');
  const deleteConfirmYesBtn = document.getElementById('deleteConfirmYesBtn');

  // ---- In-memory state (strictly hydrated from Cloudflare D1 API) ----
  let currentUser = null;
  let ordersData = [];
  let manufacturersData = [];
  let usersData = [];
  let activityData = [];

  let activeStatus = 'all';
  let selectedOrderIds = new Set();
  let activeEditOrderId = null;
  let pendingOrderImages = [];
  let modalMetals = ['925 Sterling Silver'];
  let modalColorGroups = [];
  let isOrderImageUploading = false;
  let orderProductDrafts = [];
  let activeProductDraftIndex = 0;

  let activeDeliveryOrder = null;
  let draftDeliveryVariants = [];
  let draftDeliveryProducts = [];
  let uploadedBillName = '';
  let uploadedBillUrl = '';
  let isBillUploading = false;

  let selectedKarigar = null;
  let currentWhatsappOrders = [];
  let lastWhatsappDispatch = null;
  let editingManufacturerId = null;

  let pendingUserPhotoUrl = '';
  let isUserPhotoUploading = false;
  let editingUserId = null;

  let lightboxOrder = null;
  let lightboxImages = [];
  let lightboxIndex = 0;
  let lightboxZoom = 1;

  let pendingDeleteConfirmCb = null;
  let pendingDeleteAnchor = null;

  let toastTimer = null;
  let toastHideTimer = null;
  let activitySearchTimer = null;

  const STATUS_BADGE_MAP = {
    Pending: 'bg-status-pending-bg text-status-pending-text',
    Ordered: 'bg-status-ordered-bg text-status-ordered-text',
    'Partial Delivered': 'bg-status-partial-bg text-status-partial-text',
    'Full Delivered': 'bg-status-delivered-bg text-status-delivered-text',
  };

  const AUDIT_ACTION_BADGE_MAP = {
    Created: 'bg-status-delivered-bg text-status-delivered-text',
    'Status Updated': 'bg-status-ordered-bg text-status-ordered-text',
    'Bill Uploaded': 'bg-status-partial-bg text-status-partial-text',
    'Delivery Updated': 'bg-status-delivered-bg text-status-delivered-text',
    Edited: 'bg-nav-hover text-primary-hover',
  };

  // ---- Helpers ----
  function safeUrl(value) {
    if (!value || typeof value !== 'string') return '';
    const trimmed = value.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('/')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      return '';
    }
    return '';
  }

  function getOrderImages(order) {
    if (!order) return [];
    const list = [];
    const seen = new Set();
    const pushClean = (val) => {
      if (list.length >= 5) return;
      const clean = safeUrl(val);
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        list.push(clean);
      }
    };
    if (Array.isArray(order.images)) {
      order.images.forEach(pushClean);
    }
    if (list.length === 0 && order.image_url) {
      pushClean(order.image_url);
    }
    return list;
  }

  function getOrderDisplayId(order) {
    if (!order) return '';
    return (typeof order.order_code === 'string' && order.order_code.trim())
      ? order.order_code.trim()
      : (order.id || '');
  }

  function getOrderDisplayName(order) {
    if (!order) return '';
    return (typeof order.order_name === 'string' && order.order_name.trim())
      ? order.order_name.trim()
      : (order.product || '');
  }

  function getHighResImageUrl(url) {
    const clean = safeUrl(url);
    if (!clean) return '';
    try {
      const parsed = new URL(clean, window.location.origin);
      if (parsed.searchParams.has('tr')) {
        parsed.searchParams.delete('tr');
        return parsed.toString();
      }
      return clean;
    } catch {
      return clean;
    }
  }

  function getOrderProductsList(order) {
    if (!order) return [];
    if (Array.isArray(order.products) && order.products.length > 0) {
      return order.products;
    }
    return [
      {
        sku: order.sku || '',
        product: order.product || '',
        metal: order.metal || '925 Sterling Silver',
        color: order.color || 'Silver',
        sizes: order.sizes || 'Standard',
        weight_per_pc: Number(order.weight_per_pc) || 0,
        total_pcs: Number(order.total_pcs) || 0,
        total_weight: Number(order.total_weight) || 0,
        actual_total_weight: order.actual_total_weight ?? null,
        delivered_pcs: Number(order.delivered_pcs) || 0,
        images: getOrderImages(order),
        image_url: getOrderImages(order)[0] || '',
        notes: order.notes || '',
        variants: Array.isArray(order.variants) ? order.variants : [],
      },
    ];
  }

  function expandOrdersToProductSheets(orders) {
    const sheets = [];
    (orders || []).forEach((order) => {
      const items = getOrderProductsList(order);
      items.forEach((p, idx) => {
        const imgs = Array.isArray(p.images) && p.images.length > 0
          ? p.images
          : (p.image_url ? [p.image_url] : (idx === 0 ? getOrderImages(order) : []));
        sheets.push({
          ...order,
          sku: p.sku || order.sku,
          product: p.product || order.product,
          metal: p.metal || order.metal,
          color: p.color || order.color,
          sizes: p.sizes || order.sizes,
          weight_per_pc: p.weight_per_pc !== undefined ? Number(p.weight_per_pc) || 0 : Number(order.weight_per_pc) || 0,
          total_pcs: p.total_pcs !== undefined ? Number(p.total_pcs) || 0 : Number(order.total_pcs) || 0,
          total_weight: p.total_weight !== undefined ? Number(p.total_weight) || 0 : Number(order.total_weight) || 0,
          images: imgs,
          image_url: imgs[0] || '',
          notes: p.notes !== undefined ? p.notes : order.notes,
          variants: Array.isArray(p.variants) && p.variants.length > 0 ? p.variants : (idx === 0 ? (order.variants || []) : []),
          _productIndex: idx,
          _productCount: items.length,
        });
      });
    });
    return sheets;
  }

  function addDaysIsoDate(isoDate, days) {
    const d = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
    if (Number.isNaN(d.getTime())) {
      const fallback = new Date();
      fallback.setDate(fallback.getDate() + days);
      return fallback.toISOString().slice(0, 10);
    }
    d.setDate(d.getDate() + days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function createIconSpan(name, className) {
    const span = document.createElement('span');
    span.className = `material-symbols-outlined ${className || ''}`.trim();
    span.setAttribute('aria-hidden', 'true');
    span.textContent = name;
    return span;
  }

  function clearEl(el) {
    if (!el) return;
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function showToast(message) {
    if (!whatsappToast || !whatsappToastText) return;
    whatsappToastText.textContent = String(message || '');
    whatsappToast.hidden = false;
    whatsappToast.classList.remove('opacity-0');
    whatsappToast.classList.add('opacity-100');
    if (toastTimer) clearTimeout(toastTimer);
    if (toastHideTimer) clearTimeout(toastHideTimer);
    toastTimer = setTimeout(() => {
      whatsappToast.classList.remove('opacity-100');
      whatsappToast.classList.add('opacity-0');
      toastHideTimer = setTimeout(() => {
        whatsappToast.hidden = true;
      }, 500);
    }, 2600);
  }

  function formatDisplayDate(iso) {
    if (!iso) return '—';
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  // ---- Theme Switcher (Light / Dark) ----
  const THEME_BTN_ACTIVE = 'inline-flex items-center gap-1 px-sm py-1 rounded-full bg-surface text-on-surface font-label text-label-sm shadow-xs transition-all';
  const THEME_BTN_IDLE = 'inline-flex items-center gap-1 px-sm py-1 rounded-full text-on-surface-variant font-label text-label-sm hover:text-on-surface transition-all';

  function setAppTheme(mode) {
    const isDark = mode === 'dark';
    document.documentElement.classList.toggle('dark-theme', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
    if (themeLightBtn) themeLightBtn.className = isDark ? THEME_BTN_IDLE : THEME_BTN_ACTIVE;
    if (themeDarkBtn) themeDarkBtn.className = isDark ? THEME_BTN_ACTIVE : THEME_BTN_IDLE;
  }

  function initThemePreference() {
    let saved = 'light';
    try {
      const val = localStorage.getItem(THEME_STORAGE_KEY);
      if (val === 'dark' || val === 'light') saved = val;
    } catch {
      saved = 'light';
    }
    setAppTheme(saved);
  }

  // ---- Collapsible Header Nav & Profile Dropdown ----
  function openMakingOrderMenu() {
    if (navMakingOrderRoot) navMakingOrderRoot.hidden = true;
    if (navMakingOrderSub) navMakingOrderSub.hidden = false;
    if (navBackToMakingOrderBtn) navBackToMakingOrderBtn.hidden = false;
  }

  function closeMakingOrderMenu() {
    if (navMakingOrderRoot) navMakingOrderRoot.hidden = false;
    if (navMakingOrderSub) navMakingOrderSub.hidden = true;
    if (navBackToMakingOrderBtn) navBackToMakingOrderBtn.hidden = true;
  }

  function closeProfileDropdown() {
    if (profileDropdownMenu) profileDropdownMenu.hidden = true;
    if (activeUserChip) activeUserChip.setAttribute('aria-expanded', 'false');
  }

  function toggleProfileDropdown() {
    if (!profileDropdownMenu) return;
    const willOpen = profileDropdownMenu.hidden;
    profileDropdownMenu.hidden = !willOpen;
    if (activeUserChip) activeUserChip.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }

  // ---- Anchored Delete Confirm Popover ----
  function closeDeleteConfirmPopover() {
    if (deleteConfirmPopover) {
      deleteConfirmPopover.hidden = true;
      if (deleteConfirmPopover.parentElement !== document.body) {
        document.body.appendChild(deleteConfirmPopover);
      }
    }
    pendingDeleteConfirmCb = null;
    pendingDeleteAnchor = null;
  }

  function positionDeleteConfirmPopover() {
    if (!deleteConfirmPopover || deleteConfirmPopover.hidden || !pendingDeleteAnchor) return;
    if (!document.body.contains(pendingDeleteAnchor)) {
      closeDeleteConfirmPopover();
      return;
    }
    const anchorRect = pendingDeleteAnchor.getBoundingClientRect();
    const popRect = deleteConfirmPopover.getBoundingClientRect();
    const margin = 12;
    const gap = 8;

    let left = anchorRect.left + anchorRect.width / 2 - popRect.width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - popRect.width - margin));

    let top = anchorRect.bottom + gap;
    if (top + popRect.height > window.innerHeight - margin) {
      top = Math.max(margin, anchorRect.top - popRect.height - gap);
    }

    deleteConfirmPopover.style.left = `${Math.round(left)}px`;
    deleteConfirmPopover.style.top = `${Math.round(top)}px`;
  }

  function openDeleteConfirmPopover(anchorBtn, message, onConfirm) {
    if (!deleteConfirmPopover || !anchorBtn || typeof onConfirm !== 'function') return;
    if (!deleteConfirmPopover.hidden && pendingDeleteAnchor === anchorBtn) {
      closeDeleteConfirmPopover();
      return;
    }
    pendingDeleteConfirmCb = onConfirm;
    pendingDeleteAnchor = anchorBtn;
    if (deleteConfirmTitle) deleteConfirmTitle.textContent = message || 'Are you sure?';

    const host = anchorBtn.closest('dialog[open]') || document.body;
    if (deleteConfirmPopover.parentElement !== host) {
      host.appendChild(deleteConfirmPopover);
    }
    deleteConfirmPopover.hidden = false;
    positionDeleteConfirmPopover();
    if (deleteConfirmYesBtn) deleteConfirmYesBtn.focus();
  }

  // ---- API Fetch Helper ----
  async function apiFetch(path, options = {}) {
    const headers = Object.assign(
      { 'X-Requested-With': 'XMLHttpRequest' },
      options.headers || {}
    );
    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    const res = await fetch(path, {
      method: options.method || 'GET',
      credentials: 'same-origin',
      headers,
      body:
        options.body && typeof options.body === 'object' && !(options.body instanceof FormData)
          ? JSON.stringify(options.body)
          : options.body,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok) {
      const msg = (data && data.error) ? data.error : `Request failed (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  // ---- Auto-convert product image to WebP (max 900px, q=0.78) ----
  function convertImageFileToWebP(file) {
    return new Promise((resolve) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        resolve(file);
        return;
      }
      if (file.type === 'image/webp' && file.size <= 600 * 1024) {
        resolve(file);
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          // Keep high resolution (up to 1600px, q=0.90) so PDF print images stay razor-sharp
          const maxDim = 1600;
          let w = img.naturalWidth || img.width || 1200;
          let h = img.naturalHeight || img.height || 1200;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            resolve(file);
            return;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(objectUrl);
              if (blob && blob.size > 0) {
                const baseName = (file.name || `product-${Date.now()}`).replace(/\.[^.]+$/, '');
                resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
              } else {
                resolve(file);
              }
            },
            'image/webp',
            0.9
          );
        } catch {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  }

  // ---- Direct-to-ImageKit signed upload (private key never touches browser) ----
  async function uploadToImageKit(file) {
    const auth = await apiFetch('/api/imagekit-auth');
    if (!auth || !auth.token || !auth.signature || !auth.expire || !auth.publicKey) {
      throw new Error('ImageKit public key is not configured on the server.');
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name || `upload-${Date.now()}`);
    formData.append('publicKey', auth.publicKey);
    formData.append('token', auth.token);
    formData.append('expire', String(auth.expire));
    formData.append('signature', auth.signature);

    const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      body: formData,
    });
    const payload = await uploadRes.json().catch(() => null);
    if (!uploadRes.ok || !payload || !payload.url) {
      const errMsg = (payload && payload.message) ? payload.message : 'Image upload failed.';
      throw new Error(errMsg);
    }
    return payload.url;
  }

  async function postActivity(actionType, details) {
    if (!currentUser) return;
    try {
      await apiFetch('/api/activity', {
        method: 'POST',
        body: { action_type: actionType, details },
      });
      if (settingsDialog && settingsDialog.open && settingsPanelActivity && !settingsPanelActivity.hidden) {
        await refreshActivity();
      }
    } catch {
      // Non-blocking audit log refresh
    }
  }

  // ---- Deadline & Manufacturer Score Logic ----
  function getOrderDeadlineState(order) {
    const deadlineIso = order && typeof order.deadline_date === 'string' ? order.deadline_date.trim() : '';
    if (!deadlineIso) {
      return {
        state: 'none',
        label: '',
        detail: '',
        isAlert: false,
        isExpired: false,
        badgeCls: '',
        msRemaining: Number.POSITIVE_INFINITY,
      };
    }
    if (order.status === 'Full Delivered') {
      return {
        state: 'delivered',
        label: 'On-time',
        detail: `Completed · Due ${formatDisplayDate(deadlineIso)}`,
        isAlert: false,
        isExpired: false,
        badgeCls: 'bg-status-delivered-bg text-status-delivered-text',
        msRemaining: Number.POSITIVE_INFINITY,
      };
    }
    const nowMs = Date.now();
    const deadlineMs = new Date(`${deadlineIso}T23:59:59`).getTime();
    if (Number.isNaN(deadlineMs)) {
      return {
        state: 'none',
        label: '',
        detail: '',
        isAlert: false,
        isExpired: false,
        badgeCls: '',
        msRemaining: Number.POSITIVE_INFINITY,
      };
    }
    const createdMs = order.order_date
      ? new Date(`${order.order_date}T00:00:00`).getTime()
      : (nowMs - 72 * 3600 * 1000);
    const msRemaining = deadlineMs - nowMs;
    const leadTimeMs = deadlineMs - (Number.isNaN(createdMs) ? nowMs - 72 * 3600 * 1000 : createdMs);
    const hrs = Math.max(1, Math.ceil(msRemaining / (3600 * 1000)));
    const days = Math.max(1, Math.ceil(msRemaining / (24 * 3600 * 1000)));

    if (msRemaining <= 0) {
      const overdueDays = Math.max(1, Math.floor(Math.abs(msRemaining) / (24 * 3600 * 1000)));
      return {
        state: 'expired',
        label: 'Expired',
        detail: `Overdue ${overdueDays}d · Was due ${formatDisplayDate(deadlineIso)}`,
        isAlert: true,
        isExpired: true,
        badgeCls: 'bg-negative/10 text-negative',
        msRemaining,
      };
    }
    if (leadTimeMs <= 48 * 3600 * 1000) {
      if (msRemaining <= 8 * 3600 * 1000) {
        return {
          state: 'alert-8h',
          label: `Urgent · ${hrs}h left`,
          detail: `8-hour alert · Due ${formatDisplayDate(deadlineIso)}`,
          isAlert: true,
          isExpired: false,
          badgeCls: 'bg-status-pending-bg text-status-pending-text',
          msRemaining,
        };
      }
      return {
        state: 'ok',
        label: `Due ${formatDisplayDate(deadlineIso)} (${hrs}h)`,
        detail: `Short deadline · ${hrs}h remaining`,
        isAlert: false,
        isExpired: false,
        badgeCls: 'bg-surface-muted text-on-surface-variant',
        msRemaining,
      };
    }
    if (msRemaining <= 48 * 3600 * 1000) {
      return {
        state: 'alert-2d',
        label: `Due in ${hrs}h (<2d)`,
        detail: `2-day alert · Due ${formatDisplayDate(deadlineIso)}`,
        isAlert: true,
        isExpired: false,
        badgeCls: 'bg-status-partial-bg text-status-partial-text',
        msRemaining,
      };
    }
    return {
      state: 'ok',
      label: `Due ${formatDisplayDate(deadlineIso)} (${days}d)`,
      detail: `${days} days remaining`,
      isAlert: false,
      isExpired: false,
      badgeCls: 'bg-surface-muted text-on-surface-variant',
      msRemaining,
    };
  }

  function computeManufacturerStats(mfrName) {
    const mfrOrders = ordersData.filter(
      (o) => (o.manufacturer || '').toLowerCase() === String(mfrName || '').toLowerCase()
    );
    let onTime = 0;
    let expired = 0;
    let alerts = 0;
    mfrOrders.forEach((o) => {
      if (o.status === 'Full Delivered') {
        onTime += 1;
      } else {
        const dState = getOrderDeadlineState(o);
        if (dState.isExpired) expired += 1;
        else if (dState.isAlert) alerts += 1;
      }
    });
    const timeScore = Math.round(Math.max(20, Math.min(100, 100 - expired * 18 - alerts * 5 + onTime * 2)));
    const trustRating = Math.max(1.0, Math.min(5.0, 5.0 - expired * 0.8 - alerts * 0.15 + onTime * 0.1)).toFixed(1);
    return { orders: mfrOrders, total: mfrOrders.length, onTime, expired, alerts, timeScore, trustRating };
  }

  // ---- Data hydration ----
  async function refreshOrders() {
    const data = await apiFetch('/api/orders');
    ordersData = Array.isArray(data.orders) ? data.orders : [];
    const liveIds = new Set(ordersData.map((o) => o.id));
    selectedOrderIds.forEach((id) => {
      if (!liveIds.has(id)) selectedOrderIds.delete(id);
    });
    updateStatusTabCounts();
    renderOrdersList();
    renderInlineDashboard();
    renderManufacturersList();
    syncSelectionUI();
  }

  async function refreshManufacturers() {
    const data = await apiFetch('/api/manufacturers');
    manufacturersData = Array.isArray(data.manufacturers) ? data.manufacturers : [];
    syncManufacturerSelects();
    renderManufacturersList();
  }

  async function refreshUsers() {
    const data = await apiFetch('/api/users');
    usersData = Array.isArray(data.users) ? data.users : [];
    renderUsersList();
  }

  async function refreshActivity(query) {
    const q = typeof query === 'string'
      ? query.trim()
      : (activitySearchInput ? activitySearchInput.value.trim() : '');
    const qs = q ? `?query=${encodeURIComponent(q)}` : '';
    const data = await apiFetch(`/api/activity${qs}`);
    activityData = Array.isArray(data.activities) ? data.activities : [];
    renderActivityLog();
  }

  async function hydrateWorkspace() {
    await Promise.all([
      refreshOrders(),
      refreshManufacturers(),
      refreshUsers(),
      refreshActivity(''),
    ]);
    renderActiveUserHeader();
  }

  // ---- Avatars & Header ----
  function renderAvatarInto(el, user) {
    if (!el) return;
    clearEl(el);
    const name = user && user.name ? user.name : 'Guest';
    const initial = name.trim().charAt(0).toUpperCase() || 'U';
    const photoUrl = safeUrl(user ? (user.photo_url || user.photo) : '');
    if (photoUrl) {
      const img = document.createElement('img');
      img.src = photoUrl;
      img.alt = name;
      img.className = 'w-full h-full object-cover';
      el.appendChild(img);
    } else {
      el.textContent = initial;
    }
  }

  function renderActiveUserHeader() {
    const displayUser = currentUser || { name: 'Signed Out', email: 'Not logged in', role: 'Signed out', photo_url: '' };
    const roleLabel = !currentUser ? 'Signed out' : (currentUser.role === 'Admin' ? 'Admin' : 'Employee');
    if (activeUserName) activeUserName.textContent = displayUser.name;
    if (activeUserRole) activeUserRole.textContent = roleLabel;
    if (activeUserStatusDot) activeUserStatusDot.hidden = !currentUser;
    if (profileMenuEmail) profileMenuEmail.textContent = displayUser.email || 'Not logged in';
    renderAvatarInto(activeUserAvatar, displayUser);
    renderAvatarInto(profileMenuAvatar, displayUser);
    if (sessionUserName) sessionUserName.textContent = displayUser.name;
    if (sessionUserEmail) sessionUserEmail.textContent = displayUser.email || 'Not logged in';
    renderAvatarInto(sessionUserAvatar, displayUser);
  }

  // ---- Orders Filtering & Status Counts ----
  function updateStatusTabCounts() {
    if (!statusFilterEl) return;
    const counts = {
      all: ordersData.length,
      Pending: 0,
      Ordered: 0,
      'Partial Delivered': 0,
      'Full Delivered': 0,
    };
    ordersData.forEach((o) => {
      if (Object.prototype.hasOwnProperty.call(counts, o.status)) {
        counts[o.status] += 1;
      }
    });
    const labelMap = {
      all: 'Filter',
      Pending: 'Pending',
      Ordered: 'Ordered',
      'Partial Delivered': 'Partial',
      'Full Delivered': 'Delivered',
    };
    Array.from(statusFilterEl.options).forEach((opt) => {
      const key = opt.value || 'all';
      opt.textContent = `${labelMap[key] || key} (${counts[key] ?? 0})`;
    });
  }

  function getFilteredOrders() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const mf = manufacturerFilter ? manufacturerFilter.value : 'all';
    return ordersData.filter((o) => {
      const prodExtra = Array.isArray(o.products)
        ? o.products.map((p) => `${p.sku || ''} ${p.product || ''} ${p.color || ''} ${p.sizes || ''}`).join(' ')
        : '';
      const searchable = `${o.order_code || ''} ${o.order_name || ''} ${o.sku} ${o.product} ${o.manufacturer} ${o.color} ${o.sizes} ${prodExtra}`.toLowerCase();
      const matchQ = tokens.length === 0 || tokens.every((t) => searchable.includes(t));
      const matchSt = activeStatus === 'all' || o.status === activeStatus;
      const matchMf = mf === 'all' || o.manufacturer === mf;
      return matchQ && matchSt && matchMf;
    });
  }

  function createThumbnailEl(order) {
    const imgs = getOrderImages(order);
    const url = imgs[0] || '';
    const wrapper = document.createElement('div');
    wrapper.className = 'relative w-16 h-16 shrink-0';

    if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = order.product;
      img.title = imgs.length > 1 ? `Double-click to view ${imgs.length} images` : 'Double-click to zoom image';
      img.className = 'order-thumb w-16 h-16 rounded-md object-cover bg-thumb-placeholder cursor-zoom-in transition-transform duration-state-change hover:scale-[1.03]';
      img.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        openLightbox(order);
      });
      wrapper.appendChild(img);
      if (imgs.length > 1) {
        const countTag = document.createElement('span');
        countTag.className = 'pointer-events-none absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-on-surface text-surface font-mono text-[10px] leading-none font-semibold shadow-sm';
        countTag.textContent = `+${imgs.length - 1}`;
        wrapper.appendChild(countTag);
      }
      return wrapper;
    }

    const placeholder = document.createElement('div');
    placeholder.className = 'w-16 h-16 rounded-md bg-thumb-placeholder flex items-center justify-center text-on-surface-variant';
    placeholder.appendChild(createIconSpan('diamond', 'text-[22px]'));
    wrapper.appendChild(placeholder);
    return wrapper;
  }

  function buildOrderRowElement(order) {
    const selectVisible = Boolean(toggleSelectModeCheckbox && toggleSelectModeCheckbox.checked);
    const isChecked = selectedOrderIds.has(order.id);
    const wtPerPc =
      Number(order.weight_per_pc) > 0
        ? Number(order.weight_per_pc)
        : Number(order.total_pcs) > 0
          ? Number(order.total_weight) / Number(order.total_pcs)
          : 0;

    const row = document.createElement('div');
    row.className = `order-row rounded-md bg-surface border ${isChecked ? 'border-primary/50' : 'border-divider/80'} shadow-[0_2px_12px_rgba(30,20,60,0.04)] px-xl py-lg flex flex-wrap lg:flex-nowrap items-center justify-between gap-lg hover:bg-surface-hover transition-colors duration-state-change`;
    row.dataset.id = order.id;
    row.dataset.sku = order.sku;
    row.dataset.product = order.product;
    row.dataset.status = order.status;
    row.dataset.manufacturer = order.manufacturer;
    row.dataset.sizes = order.sizes;
    row.dataset.color = order.color;
    row.dataset.metal = order.metal;
    row.dataset.totalPcs = String(order.total_pcs);
    row.dataset.totalWeight = Number(order.total_weight).toFixed(1);
    row.dataset.deliveredPcs = String(order.delivered_pcs || 0);
    row.dataset.deliveredWeight = Number(order.delivered_weight || 0).toFixed(1);

    const left = document.createElement('div');
    left.className = 'flex items-center gap-md min-w-0 w-full lg:w-auto lg:flex-1';

    const selectWrap = document.createElement('label');
    selectWrap.className = `order-select-wrap ${selectVisible ? '' : 'hidden'} inline-flex items-center justify-center shrink-0 cursor-pointer`;
    selectWrap.title = 'Select order';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isChecked;
    cb.className = 'order-select-checkbox w-4 h-4 rounded-sm border-border-subtle text-primary focus:ring-primary/30 cursor-pointer';
    cb.setAttribute('aria-label', `Select order ${order.sku}`);
    cb.addEventListener('change', () => {
      if (cb.checked) selectedOrderIds.add(order.id);
      else selectedOrderIds.delete(order.id);
      syncSelectionUI();
    });
    selectWrap.appendChild(cb);
    left.appendChild(selectWrap);

    left.appendChild(createThumbnailEl(order));

    const content = document.createElement('div');
    content.className = 'flex flex-col gap-xs min-w-0';

    const titleLine = document.createElement('div');
    titleLine.className = 'flex flex-wrap items-center gap-sm';

    const skuEl = document.createElement('span');
    skuEl.setAttribute('data-design-text-token', 'title-sm');
    skuEl.className = 'font-title text-title-sm text-on-surface tabular-nums';
    skuEl.textContent = getOrderDisplayId(order);

    const prodEl = document.createElement('span');
    prodEl.setAttribute('data-design-text-token', 'title-sm');
    prodEl.className = 'font-title text-title-sm text-on-surface';
    prodEl.textContent = getOrderDisplayName(order);

    const badge = document.createElement('span');
    badge.setAttribute('data-component-type', 'badge');
    badge.setAttribute('data-component-variant', 'status');
    badge.setAttribute('role', 'status');
    badge.className = `order-status-badge inline-flex items-center px-md py-xs rounded-pill whitespace-nowrap ${STATUS_BADGE_MAP[order.status] || STATUS_BADGE_MAP.Ordered}`;
    const badgeText = document.createElement('span');
    badgeText.setAttribute('data-design-text-token', 'label-sm');
    badgeText.className = 'font-label text-label-sm';
    badgeText.textContent = order.status;
    badge.appendChild(badgeText);

    titleLine.appendChild(skuEl);
    titleLine.appendChild(prodEl);
    const prodCount = Array.isArray(order.products) ? order.products.length : 1;
    if (prodCount > 1) {
      const multiBadge = document.createElement('span');
      multiBadge.className = 'inline-flex items-center px-sm py-xs rounded-pill bg-primary/10 text-primary font-label text-label-sm whitespace-nowrap tabular-nums';
      multiBadge.title = order.products.map((p) => `${p.sku}: ${p.product}`).join(' · ');
      multiBadge.textContent = `${prodCount} products`;
      titleLine.appendChild(multiBadge);
    }
    titleLine.appendChild(badge);

    const dState = getOrderDeadlineState(order);
    if (dState.state !== 'none' && dState.label) {
      const dlBadge = document.createElement('span');
      dlBadge.className = `order-deadline-badge inline-flex items-center gap-1 px-sm py-xs rounded-pill font-label text-label-sm whitespace-nowrap tabular-nums ${dState.badgeCls}`;
      dlBadge.title = dState.detail || dState.label;
      const iconName = dState.isExpired ? 'error' : dState.isAlert ? 'alarm' : dState.state === 'delivered' ? 'verified' : 'event';
      dlBadge.appendChild(createIconSpan(iconName, 'text-[13px]'));
      const dlText = document.createElement('span');
      dlText.textContent = dState.label;
      dlBadge.appendChild(dlText);
      titleLine.appendChild(dlBadge);
    }

    const metaLine = document.createElement('div');
    metaLine.className = 'flex flex-wrap items-center gap-sm font-body text-body-sm text-on-surface-variant tabular-nums';
    const metaSegments = [
      `Sizes ${order.sizes || 'Standard'} · ${order.color || 'Silver'} · ${order.total_pcs} pcs`,
      `${wtPerPc.toFixed(1)} g / pc · Total ${Number(order.total_weight).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} g`,
      formatDisplayDate(order.order_date),
      order.manufacturer,
    ];
    metaSegments.forEach((seg, idx) => {
      if (idx > 0) {
        const dot = document.createElement('span');
        dot.textContent = '·';
        metaLine.appendChild(dot);
      }
      const sp = document.createElement('span');
      sp.textContent = seg;
      metaLine.appendChild(sp);
    });

    content.appendChild(titleLine);
    content.appendChild(metaLine);
    left.appendChild(content);

    const actions = document.createElement('div');
    actions.className = 'flex items-center justify-end gap-sm shrink-0';

    const statusBtn = document.createElement('button');
    statusBtn.type = 'button';
    statusBtn.setAttribute('data-component-id', 'button-icon');
    statusBtn.setAttribute('data-component-type', 'button');
    statusBtn.setAttribute('data-component-variant', 'icon');
    statusBtn.className = 'status-update-btn inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
    statusBtn.setAttribute('aria-label', `Update delivery & status for ${order.sku}`);
    statusBtn.title = 'Update delivery & status';
    statusBtn.appendChild(createIconSpan('fact_check', 'text-[16px]'));
    statusBtn.addEventListener('click', () => openDeliveryModal(order));

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.setAttribute('data-component-id', 'button-icon');
    editBtn.setAttribute('data-component-type', 'button');
    editBtn.setAttribute('data-component-variant', 'icon');
    editBtn.className = 'edit-order-btn inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
    editBtn.setAttribute('aria-label', `Edit ${order.sku}`);
    editBtn.title = 'Edit order';
    editBtn.appendChild(createIconSpan('edit', 'text-[16px]'));
    editBtn.addEventListener('click', () => openEditOrderModal(order));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.setAttribute('data-component-id', 'button-icon-delete');
    deleteBtn.setAttribute('data-component-type', 'button');
    deleteBtn.setAttribute('data-component-variant', 'icon');
    deleteBtn.className = 'delete-order-btn inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-negative/10 hover:text-negative transition-colors duration-state-change';
    deleteBtn.setAttribute('aria-label', `Delete ${order.sku}`);
    deleteBtn.title = 'Delete order';
    deleteBtn.appendChild(createIconSpan('delete', 'text-[16px]'));
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDeleteConfirmPopover(deleteBtn, `Delete ${order.sku}?`, async () => {
        try {
          await apiFetch(`/api/orders/${encodeURIComponent(order.id)}`, { method: 'DELETE' });
          selectedOrderIds.delete(order.id);
          await refreshOrders();
          showToast(`${order.sku} removed`);
        } catch (err) {
          showToast(err.message || 'Could not delete order');
        }
      });
    });

    const billsBtn = document.createElement('button');
    billsBtn.type = 'button';
    billsBtn.setAttribute('data-component-id', 'button-icon');
    billsBtn.setAttribute('data-component-type', 'button');
    billsBtn.setAttribute('data-component-variant', 'icon');
    billsBtn.className = 'order-bills-btn inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
    billsBtn.setAttribute('aria-label', 'Order statement & bills');
    billsBtn.title = 'Order statement & bills';
    billsBtn.appendChild(createIconSpan('receipt_long', 'text-[16px]'));
    billsBtn.addEventListener('click', () => openHistoryModal(order));

    const auditBtn = document.createElement('button');
    auditBtn.type = 'button';
    auditBtn.setAttribute('data-component-id', 'button-icon');
    auditBtn.setAttribute('data-component-type', 'button');
    auditBtn.setAttribute('data-component-variant', 'icon');
    auditBtn.className = 'order-audit-btn inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
    auditBtn.setAttribute('aria-label', 'Order history log');
    auditBtn.title = 'Order history log';
    auditBtn.appendChild(createIconSpan('history', 'text-[16px]'));
    auditBtn.addEventListener('click', () => openOrderAuditModal(order));

    actions.appendChild(statusBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    actions.appendChild(billsBtn);
    actions.appendChild(auditBtn);

    row.appendChild(left);
    row.appendChild(actions);
    return row;
  }

  function renderOrdersList() {
    if (!ordersList) return;
    clearEl(ordersList);
    const filtered = getFilteredOrders();
    filtered.forEach((order) => {
      ordersList.appendChild(buildOrderRowElement(order));
    });
    if (emptyState) emptyState.hidden = filtered.length > 0;
  }

  function syncSelectionUI() {
    const count = selectedOrderIds.size;
    const badgeActiveClass = 'inline-flex items-center justify-center min-w-[20px] h-5 px-xs rounded-full bg-surface text-on-surface border border-border-subtle shadow-[0_1px_3px_rgba(24,24,36,0.08)] font-label text-label-sm tabular-nums';
    const badgeIdleClass = 'inline-flex items-center justify-center min-w-[20px] h-5 px-xs rounded-full bg-surface-muted text-on-surface-variant font-label text-label-sm tabular-nums';

    if (selectedCountBadge) {
      selectedCountBadge.textContent = String(count);
      selectedCountBadge.className = count > 0 ? badgeActiveClass : badgeIdleClass;
    }
    if (whatsappSelectedCountBadge) {
      whatsappSelectedCountBadge.textContent = String(count);
      whatsappSelectedCountBadge.className = count > 0 ? badgeActiveClass : badgeIdleClass;
    }
    if (ordersList) {
      ordersList.querySelectorAll('.order-row').forEach((row) => {
        const isChecked = selectedOrderIds.has(row.dataset.id);
        row.classList.toggle('border-primary/50', isChecked);
        row.classList.toggle('border-divider/80', !isChecked);
      });
    }
  }

  function getSelectedOrders() {
    return ordersData.filter((o) => selectedOrderIds.has(o.id));
  }

  // ---- Metal Chips ----
  function renderChipList(container, items, labelPrefix) {
    if (!container) return;
    clearEl(container);
    items.forEach((val, index) => {
      const chip = document.createElement('span');
      chip.className = 'inline-flex items-center gap-xs px-md py-xs rounded-pill bg-surface-muted text-on-surface font-label text-label-sm';
      const text = document.createElement('span');
      text.textContent = val;
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.setAttribute('aria-label', `Remove ${labelPrefix} ${val}`);
      removeBtn.className = 'text-on-surface-variant hover:text-negative inline-flex items-center';
      removeBtn.appendChild(createIconSpan('close', 'text-[14px]'));
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDeleteConfirmPopover(removeBtn, `Remove ${val}?`, () => {
          items.splice(index, 1);
          renderChipList(container, items, labelPrefix);
        });
      });
      chip.appendChild(text);
      chip.appendChild(removeBtn);
      container.appendChild(chip);
    });
  }

  function bindChipInput(inputEl, addBtnEl, items, container, labelPrefix) {
    if (!inputEl || !addBtnEl) return;
    function addItem() {
      const raw = (inputEl.value || '').trim();
      if (!raw) return;
      const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
      let added = false;
      parts.forEach((val) => {
        if (!items.includes(val)) {
          items.push(val);
          added = true;
        }
      });
      if (added) renderChipList(container, items, labelPrefix);
      inputEl.value = '';
      inputEl.focus();
    }
    addBtnEl.addEventListener('click', addItem);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addItem();
      }
    });
  }

  // ---- Order Form Modal & 5-Image WebP Grid ----
  function renderModalImagesGrid(statusText) {
    const count = pendingOrderImages.length;
    if (modalImagesCountBadge) {
      modalImagesCountBadge.textContent = `${count} / 5`;
    }
    if (modalImageUploadLabel) {
      const isFull = count >= 5;
      modalImageUploadLabel.classList.toggle('opacity-50', isFull);
      modalImageUploadLabel.classList.toggle('pointer-events-none', isFull);
    }
    const primary = pendingOrderImages[0] || '';
    if (modalImagePreview && modalImagePlaceholder && modalImageName) {
      if (primary) {
        modalImagePreview.src = primary;
        modalImagePreview.hidden = false;
        modalImagePlaceholder.hidden = true;
        modalImageName.textContent = statusText || `${count} WebP ${count === 1 ? 'image' : 'images'} ready`;
      } else {
        modalImagePreview.removeAttribute('src');
        modalImagePreview.hidden = true;
        modalImagePlaceholder.hidden = false;
        modalImageName.textContent = statusText || 'Upload up to 5 product photos';
      }
    }
    if (!modalImagesGrid) return;
    clearEl(modalImagesGrid);
    if (count === 0) {
      modalImagesGrid.hidden = true;
      return;
    }
    modalImagesGrid.hidden = false;
    pendingOrderImages.forEach((url, idx) => {
      const tile = document.createElement('div');
      tile.className = `relative group aspect-square rounded-sm overflow-hidden border ${idx === 0 ? 'border-primary ring-2 ring-primary/20' : 'border-border-subtle'} bg-thumb-placeholder cursor-pointer`;
      tile.title = idx === 0 ? 'Primary image (appears on Order Sheet)' : 'Click to make 1st / primary image';

      const img = document.createElement('img');
      img.src = url;
      img.alt = `Product photo ${idx + 1}`;
      img.className = 'w-full h-full object-cover';
      tile.appendChild(img);

      if (idx === 0) {
        const badge = document.createElement('span');
        badge.className = 'absolute top-1 left-1 px-1.5 py-0.5 rounded-sm bg-on-surface text-surface font-mono text-[10px] leading-none font-semibold';
        badge.textContent = '1st';
        tile.appendChild(badge);
      } else {
        tile.addEventListener('click', () => {
          const [picked] = pendingOrderImages.splice(idx, 1);
          pendingOrderImages.unshift(picked);
          renderModalImagesGrid();
        });
      }

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'absolute top-1 right-1 w-5 h-5 rounded-full bg-surface/95 text-on-surface-variant hover:bg-negative hover:text-surface inline-flex items-center justify-center shadow-sm transition-colors';
      removeBtn.setAttribute('aria-label', `Remove image ${idx + 1}`);
      removeBtn.appendChild(createIconSpan('close', 'text-[13px]'));
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDeleteConfirmPopover(removeBtn, 'Remove photo?', () => {
          pendingOrderImages.splice(idx, 1);
          renderModalImagesGrid();
        });
      });
      tile.appendChild(removeBtn);

      modalImagesGrid.appendChild(tile);
    });
  }

  function syncModalTotalsFromGroups() {
    const wtPerPc = Math.max(0, parseFloat(modalWeightPc ? modalWeightPc.value : '0') || 0);
    let totalPcs = 0;
    modalColorGroups.forEach((group, gIdx) => {
      const groupPcs = group.sizes.reduce((s, sz) => s + (parseInt(sz.ordered, 10) || 0), 0);
      totalPcs += groupPcs;
      const groupWt = groupPcs * wtPerPc;
      const groupSub = modalColorGroupsEl
        ? modalColorGroupsEl.querySelector(`[data-group-sub="${gIdx}"]`)
        : null;
      if (groupSub) {
        groupSub.textContent = `${group.sizes.length} ${group.sizes.length === 1 ? 'size' : 'sizes'} · ${groupPcs} pcs · ${groupWt.toFixed(1)} g`;
      }
      group.sizes.forEach((sz, sIdx) => {
        const szWtEl = modalColorGroupsEl
          ? modalColorGroupsEl.querySelector(`[data-size-wt="${gIdx}-${sIdx}"]`)
          : null;
        if (szWtEl) {
          szWtEl.textContent = `${((parseInt(sz.ordered, 10) || 0) * wtPerPc).toFixed(1)} g`;
        }
      });
    });
    const totalWt = totalPcs * wtPerPc;
    if (modalPieces) modalPieces.value = String(totalPcs);
    if (modalTotalWeight) modalTotalWeight.value = `${totalWt.toFixed(1)} g`;
    if (modalVariantSummary) {
      const cc = modalColorGroups.length;
      modalVariantSummary.textContent = `${cc} ${cc === 1 ? 'color' : 'colors'} · ${totalPcs} pcs · ${totalWt.toFixed(1)} g`;
    }
  }

  function renderModalColorGroups() {
    if (!modalColorGroupsEl) return;
    clearEl(modalColorGroupsEl);
    if (modalColorGroups.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'rounded-md border border-border-subtle bg-surface-computed p-md text-center font-body text-body-sm text-on-surface-variant';
      empty.textContent = 'Add a color below, then add one or more sizes inside it.';
      modalColorGroupsEl.appendChild(empty);
      syncModalTotalsFromGroups();
      return;
    }

    const wtPerPc = Math.max(0, parseFloat(modalWeightPc ? modalWeightPc.value : '0') || 0);
    modalColorGroups.forEach((group, gIdx) => {
      const card = document.createElement('div');
      card.className = 'rounded-md border border-border-subtle bg-surface-computed overflow-hidden';

      const header = document.createElement('div');
      header.className = 'px-md py-sm bg-surface flex items-center justify-between gap-sm border-b border-divider';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'flex items-center gap-sm min-w-0';
      const colorBadge = document.createElement('span');
      colorBadge.className = 'inline-flex items-center px-md py-xs rounded-pill bg-surface-muted text-on-surface font-label text-label-sm';
      colorBadge.textContent = group.color;
      const groupSub = document.createElement('span');
      groupSub.setAttribute('data-group-sub', String(gIdx));
      groupSub.className = 'font-label text-label-sm text-on-surface-variant tabular-nums';
      titleWrap.appendChild(colorBadge);
      titleWrap.appendChild(groupSub);

      const removeColorBtn = document.createElement('button');
      removeColorBtn.type = 'button';
      removeColorBtn.className = 'w-7 h-7 rounded-full text-on-surface-variant hover:bg-negative/10 hover:text-negative inline-flex items-center justify-center shrink-0';
      removeColorBtn.setAttribute('aria-label', `Remove color ${group.color}`);
      removeColorBtn.appendChild(createIconSpan('close', 'text-[15px]'));
      removeColorBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDeleteConfirmPopover(removeColorBtn, `Remove ${group.color}?`, () => {
          modalColorGroups.splice(gIdx, 1);
          renderModalColorGroups();
        });
      });

      header.appendChild(titleWrap);
      header.appendChild(removeColorBtn);
      card.appendChild(header);

      const sizesWrap = document.createElement('div');
      sizesWrap.className = 'divide-y divide-divider';

      if (group.sizes.length === 0) {
        const noSize = document.createElement('div');
        noSize.className = 'px-md py-sm font-body text-body-sm text-on-surface-variant';
        noSize.textContent = 'No sizes added yet for this color.';
        sizesWrap.appendChild(noSize);
      } else {
        group.sizes.forEach((sz, sIdx) => {
          const rowEl = document.createElement('div');
          rowEl.className = 'px-md py-xs flex flex-wrap items-center justify-between gap-sm';

          const szLabel = document.createElement('span');
          szLabel.className = 'inline-flex items-center px-sm py-xs rounded-sm bg-surface border border-border-subtle font-label text-label-sm text-on-surface';
          szLabel.textContent = `Size ${sz.size}`;

          const right = document.createElement('div');
          right.className = 'flex items-center gap-sm';

          const pcsWrap = document.createElement('label');
          pcsWrap.className = 'inline-flex items-center gap-xs font-label text-label-sm text-on-surface-variant';
          pcsWrap.textContent = 'Pcs';
          const pcsInput = document.createElement('input');
          pcsInput.type = 'number';
          pcsInput.min = '0';
          pcsInput.value = String(sz.ordered);
          pcsInput.className = 'w-20 h-8 rounded-sm border border-border-subtle bg-surface px-sm font-body text-body-sm text-on-surface tabular-nums text-right focus:border-primary focus:ring-2 focus:ring-primary/20';
          pcsInput.addEventListener('input', () => {
            sz.ordered = Math.max(0, parseInt(pcsInput.value, 10) || 0);
            syncModalTotalsFromGroups();
          });
          pcsWrap.appendChild(pcsInput);

          const wtSpan = document.createElement('span');
          wtSpan.setAttribute('data-size-wt', `${gIdx}-${sIdx}`);
          wtSpan.className = 'font-label text-label-sm text-on-surface-variant tabular-nums w-16 text-right';
          wtSpan.textContent = `${((parseInt(sz.ordered, 10) || 0) * wtPerPc).toFixed(1)} g`;

          const delSizeBtn = document.createElement('button');
          delSizeBtn.type = 'button';
          delSizeBtn.className = 'w-7 h-7 rounded-full text-on-surface-variant hover:bg-negative/10 hover:text-negative inline-flex items-center justify-center';
          delSizeBtn.setAttribute('aria-label', `Remove ${group.color} size ${sz.size}`);
          delSizeBtn.appendChild(createIconSpan('close', 'text-[15px]'));
          delSizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openDeleteConfirmPopover(delSizeBtn, `Remove size ${sz.size}?`, () => {
              group.sizes.splice(sIdx, 1);
              renderModalColorGroups();
            });
          });

          right.appendChild(pcsWrap);
          right.appendChild(wtSpan);
          right.appendChild(delSizeBtn);
          rowEl.appendChild(szLabel);
          rowEl.appendChild(right);
          sizesWrap.appendChild(rowEl);
        });
      }

      const addSizeBar = document.createElement('div');
      addSizeBar.className = 'px-md py-sm bg-surface/60 border-t border-divider flex flex-wrap items-center gap-xs';

      const sizeInput = document.createElement('input');
      sizeInput.type = 'text';
      sizeInput.placeholder = 'Sizes (e.g. 30, 32, 34)';
      sizeInput.className = 'h-8 flex-1 min-w-[140px] rounded-sm border border-border-subtle bg-surface px-sm font-body text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20';

      const pcsAddInput = document.createElement('input');
      pcsAddInput.type = 'number';
      pcsAddInput.min = '1';
      pcsAddInput.placeholder = 'Pcs each';
      pcsAddInput.className = 'h-8 w-24 rounded-sm border border-border-subtle bg-surface px-sm font-body text-body-sm text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20';

      const addSizeBtn = document.createElement('button');
      addSizeBtn.type = 'button';
      addSizeBtn.className = 'inline-flex items-center gap-xs px-md py-xs rounded-pill bg-surface border border-border-subtle text-on-surface font-label text-label-sm hover:bg-surface-hover shrink-0';
      addSizeBtn.appendChild(createIconSpan('add', 'text-[14px]'));
      const addLabel = document.createElement('span');
      addLabel.textContent = 'Add size';
      addSizeBtn.appendChild(addLabel);

      const handleAddSize = () => {
        const rawSizes = (sizeInput.value || '').trim();
        if (!rawSizes) {
          sizeInput.focus();
          return;
        }
        const parsedSizes = rawSizes.split(',').map((s) => s.trim()).filter(Boolean);
        const pcsVal = Math.max(1, parseInt(pcsAddInput.value, 10) || 20);
        parsedSizes.forEach((szName) => {
          const existing = group.sizes.find((s) => s.size.toLowerCase() === szName.toLowerCase());
          if (existing) existing.ordered = pcsVal;
          else group.sizes.push({ size: szName, ordered: pcsVal, delivered: 0 });
        });
        renderModalColorGroups();
      };

      addSizeBtn.addEventListener('click', handleAddSize);
      [sizeInput, pcsAddInput].forEach((inp) => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleAddSize();
          }
        });
      });

      addSizeBar.appendChild(sizeInput);
      addSizeBar.appendChild(pcsAddInput);
      addSizeBar.appendChild(addSizeBtn);
      sizesWrap.appendChild(addSizeBar);

      card.appendChild(sizesWrap);
      modalColorGroupsEl.appendChild(card);
    });

    syncModalTotalsFromGroups();
  }

  function addColorGroupsFromInput() {
    if (!modalNewColorGroupInput) return;
    const raw = (modalNewColorGroupInput.value || '').trim();
    if (!raw) {
      modalNewColorGroupInput.focus();
      return;
    }
    raw
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .forEach((colorName) => {
        if (!modalColorGroups.some((g) => g.color.toLowerCase() === colorName.toLowerCase())) {
          modalColorGroups.push({ color: colorName, sizes: [] });
        }
      });
    modalNewColorGroupInput.value = '';
    renderModalColorGroups();
  }

  function createBlankProductDraft() {
    return {
      sku: '',
      product: '',
      metals: modalMetals.length > 0 ? modalMetals.slice() : ['925 Sterling Silver'],
      colorGroups: [
        {
          color: 'Silver',
          sizes: [
            { size: '30', ordered: 50, delivered: 0 },
            { size: '32', ordered: 50, delivered: 0 },
          ],
        },
      ],
      weight_per_pc: 3.5,
      actual_total_weight: '',
      images: [],
      notes: '',
    };
  }

  function orderProductToDraft(p) {
    const wt =
      Number(p.weight_per_pc) > 0
        ? Number(p.weight_per_pc)
        : Number(p.total_pcs) > 0
          ? Number(p.total_weight) / Number(p.total_pcs)
          : 3.5;
    const groupMap = new Map();
    const vars = Array.isArray(p.variants) ? p.variants : [];
    vars.forEach((v) => {
      const c = v.color || 'Silver';
      if (!groupMap.has(c)) groupMap.set(c, []);
      groupMap.get(c).push({
        size: v.size || 'Standard',
        ordered: Number(v.ordered) || 0,
        delivered: Number(v.delivered) || 0,
      });
    });
    return {
      sku: p.sku || '',
      product: p.product || '',
      metals: p.metal
        ? String(p.metal).split(',').map((m) => m.trim()).filter(Boolean)
        : ['925 Sterling Silver'],
      colorGroups:
        groupMap.size > 0
          ? Array.from(groupMap.entries()).map(([color, sizes]) => ({ color, sizes }))
          : [{ color: p.color || 'Silver', sizes: [{ size: p.sizes || 'Standard', ordered: Number(p.total_pcs) || 0, delivered: Number(p.delivered_pcs) || 0 }] }],
      weight_per_pc: Number(wt.toFixed(1)),
      actual_total_weight:
        p.actual_total_weight !== null && p.actual_total_weight !== undefined
          ? String(p.actual_total_weight)
          : '',
      images: Array.isArray(p.images) ? p.images.slice(0, 5) : (p.image_url ? [p.image_url] : []),
      notes: p.notes || '',
    };
  }

  function captureCurrentFormToDraft() {
    const wtPerPc = Math.max(0, parseFloat(modalWeightPc ? modalWeightPc.value : '0') || 0);
    return {
      sku: (modalSku ? modalSku.value : '').trim(),
      product: (modalProduct ? modalProduct.value : '').trim(),
      metals: modalMetals.slice(),
      colorGroups: modalColorGroups.map((g) => ({
        color: g.color,
        sizes: g.sizes.map((s) => ({
          size: s.size,
          ordered: parseInt(s.ordered, 10) || 0,
          delivered: parseInt(s.delivered, 10) || 0,
        })),
      })),
      weight_per_pc: wtPerPc,
      actual_total_weight: modalActualWeight ? modalActualWeight.value.trim() : '',
      images: pendingOrderImages.slice(0, 5),
      notes: (modalNotes ? modalNotes.value : '').trim(),
    };
  }

  function draftStats(draft) {
    const wt = Math.max(0, Number(draft.weight_per_pc) || 0);
    let pcs = 0;
    (draft.colorGroups || []).forEach((g) => {
      (g.sizes || []).forEach((s) => {
        pcs += parseInt(s.ordered, 10) || 0;
      });
    });
    return { pcs, weight: Number((pcs * wt).toFixed(1)) };
  }

  function draftToApiProduct(draft, idx) {
    const wtPerPc = Math.max(0, Number(draft.weight_per_pc) || 0);
    const flatVariants = [];
    (draft.colorGroups || []).forEach((group) => {
      (group.sizes || []).forEach((sz) => {
        flatVariants.push({
          color: group.color,
          size: sz.size,
          ordered: parseInt(sz.ordered, 10) || 0,
          delivered: parseInt(sz.delivered, 10) || 0,
          weightPp: wtPerPc,
        });
      });
    });
    const imgs = Array.isArray(draft.images) ? draft.images.slice(0, 5) : [];
    const totalPcs = flatVariants.reduce((s, v) => s + v.ordered, 0);
    const totalWeight = Number((totalPcs * wtPerPc).toFixed(1));
    const uniqueColors = [...new Set(flatVariants.map((v) => v.color).filter(Boolean))];
    const uniqueSizes = [...new Set(flatVariants.map((v) => v.size).filter(Boolean))];
    return {
      sku: (draft.sku || '').trim().toUpperCase() || `ITEM${idx + 1}`,
      product: (draft.product || '').trim() || 'Silver Jewellery Design',
      metal: (draft.metals || []).join(', ') || '925 Sterling Silver',
      color: uniqueColors.join(', ') || 'Silver',
      sizes: uniqueSizes.join(', ') || 'Standard',
      weight_per_pc: wtPerPc,
      total_pcs: totalPcs,
      total_weight: totalWeight,
      actual_total_weight:
        draft.actual_total_weight !== '' && draft.actual_total_weight !== undefined
          ? Math.max(0, parseFloat(draft.actual_total_weight) || 0)
          : null,
      delivered_pcs: flatVariants.reduce((s, v) => s + v.delivered, 0),
      images: imgs,
      image_url: imgs[0] || '',
      notes: (draft.notes || '').trim(),
      variants: flatVariants,
    };
  }

  function applyDraftToForm(draft) {
    if (modalSku) modalSku.value = draft.sku || '';
    if (modalProduct) modalProduct.value = draft.product || '';
    if (modalWeightPc) modalWeightPc.value = String(draft.weight_per_pc !== undefined ? draft.weight_per_pc : 3.5);
    if (modalActualWeight) modalActualWeight.value = draft.actual_total_weight || '';
    if (modalNotes) modalNotes.value = draft.notes || '';
    modalMetals = Array.isArray(draft.metals) && draft.metals.length > 0 ? draft.metals.slice() : ['925 Sterling Silver'];
    modalColorGroups = Array.isArray(draft.colorGroups)
      ? draft.colorGroups.map((g) => ({
          color: g.color,
          sizes: (g.sizes || []).map((s) => ({
            size: s.size,
            ordered: Number(s.ordered) || 0,
            delivered: Number(s.delivered) || 0,
          })),
        }))
      : [];
    pendingOrderImages = Array.isArray(draft.images) ? draft.images.slice(0, 5) : [];
    if (modalImageInput) modalImageInput.value = '';
    renderChipList(modalMetalChips, modalMetals, 'metal');
    renderModalColorGroups();
    renderModalImagesGrid();
  }

  function renderOrderProductsBar() {
    if (!modalOrderProductsBar || !modalOrderProductsTabs) return;
    if (orderProductDrafts.length <= 1) {
      modalOrderProductsBar.hidden = true;
      return;
    }
    modalOrderProductsBar.hidden = false;
    clearEl(modalOrderProductsTabs);

    let grandPcs = 0;
    let grandWeight = 0;
    orderProductDrafts.forEach((draft, idx) => {
      const st = draftStats(draft);
      grandPcs += st.pcs;
      grandWeight += st.weight;
      const isActive = idx === activeProductDraftIndex;
      const chip = document.createElement('div');
      chip.className = isActive
        ? 'inline-flex items-center gap-xs pl-md pr-xs py-1 rounded-pill bg-on-surface text-surface font-label text-label-sm'
        : 'inline-flex items-center gap-xs pl-md pr-xs py-1 rounded-pill bg-surface border border-border-subtle text-on-surface font-label text-label-sm hover:border-primary';

      const switchBtn = document.createElement('button');
      switchBtn.type = 'button';
      switchBtn.className = 'inline-flex items-center gap-1 cursor-pointer tabular-nums';
      const label = draft.sku || draft.product || `Product ${idx + 1}`;
      switchBtn.textContent = `#${idx + 1} · ${label}${st.pcs > 0 ? ` (${st.pcs})` : ''}`;
      switchBtn.addEventListener('click', () => {
        if (idx === activeProductDraftIndex) return;
        if (isOrderImageUploading) {
          showToast('Please wait for product photo upload to finish');
          return;
        }
        orderProductDrafts[activeProductDraftIndex] = captureCurrentFormToDraft();
        activeProductDraftIndex = idx;
        applyDraftToForm(orderProductDrafts[activeProductDraftIndex]);
        renderOrderProductsBar();
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.setAttribute('aria-label', `Remove product ${idx + 1}`);
      removeBtn.className = isActive
        ? 'w-5 h-5 rounded-full hover:bg-surface/20 inline-flex items-center justify-center'
        : 'w-5 h-5 rounded-full text-on-surface-variant hover:bg-negative/10 hover:text-negative inline-flex items-center justify-center';
      removeBtn.appendChild(createIconSpan('close', 'text-[13px]'));
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (orderProductDrafts.length <= 1) return;
        orderProductDrafts[activeProductDraftIndex] = captureCurrentFormToDraft();
        orderProductDrafts.splice(idx, 1);
        if (activeProductDraftIndex >= orderProductDrafts.length) {
          activeProductDraftIndex = orderProductDrafts.length - 1;
        }
        applyDraftToForm(orderProductDrafts[activeProductDraftIndex]);
        renderOrderProductsBar();
      });

      chip.appendChild(switchBtn);
      chip.appendChild(removeBtn);
      modalOrderProductsTabs.appendChild(chip);
    });

    if (modalOrderProductsSummary) {
      modalOrderProductsSummary.textContent = `${orderProductDrafts.length} products · ${grandPcs} pcs · ${grandWeight.toFixed(1)} g`;
    }
  }

  function openNewOrderModal() {
    activeEditOrderId = null;
    const today = new Date().toISOString().slice(0, 10);
    if (dialogTitle) dialogTitle.textContent = 'New order';
    if (modalStatusBadge) {
      modalStatusBadge.className = `inline-flex items-center px-md py-xs rounded-pill font-label text-label-sm ${STATUS_BADGE_MAP.Ordered}`;
      modalStatusBadge.textContent = 'Ordered';
    }
    if (modalOrderDate) modalOrderDate.value = today;
    if (modalDeadlineDate) modalDeadlineDate.value = addDaysIsoDate(today, 7);
    if (modalOrderCodeDisplay) modalOrderCodeDisplay.textContent = 'Auto-generated on save';
    if (modalOrderName) modalOrderName.value = '';
    if (modalManufacturer && manufacturersData.length > 0) {
      modalManufacturer.value = manufacturersData[0].name;
    }
    modalMetals = ['925 Sterling Silver'];
    const initialDraft = createBlankProductDraft();
    orderProductDrafts = [initialDraft];
    activeProductDraftIndex = 0;
    applyDraftToForm(initialDraft);
    renderOrderProductsBar();
    if (dialog) dialog.showModal();
  }

  function openEditOrderModal(order) {
    activeEditOrderId = order.id;
    if (dialogTitle) dialogTitle.textContent = 'Edit order';
    if (modalStatusBadge) {
      modalStatusBadge.className = `inline-flex items-center px-md py-xs rounded-pill font-label text-label-sm ${STATUS_BADGE_MAP[order.status] || STATUS_BADGE_MAP.Ordered}`;
      modalStatusBadge.textContent = order.status;
    }
    if (modalOrderDate) modalOrderDate.value = order.order_date || new Date().toISOString().slice(0, 10);
    if (modalDeadlineDate) modalDeadlineDate.value = order.deadline_date || '';
    if (modalOrderCodeDisplay) {
      modalOrderCodeDisplay.textContent = order.order_code || 'Auto-assigned on save';
    }
    if (modalOrderName) modalOrderName.value = order.order_name || order.product || '';
    if (modalManufacturer && order.manufacturer) modalManufacturer.value = order.manufacturer;

    const existingProducts = getOrderProductsList(order);
    orderProductDrafts = existingProducts.map(orderProductToDraft);
    if (orderProductDrafts.length === 0) {
      orderProductDrafts = [createBlankProductDraft()];
    }
    activeProductDraftIndex = 0;
    applyDraftToForm(orderProductDrafts[0]);
    renderOrderProductsBar();
    if (dialog) dialog.showModal();
  }

  // ---- Product Image Lightbox (Scrollable Gallery + Zoom) ----
  function applyLightboxZoom() {
    const pct = Math.round(lightboxZoom * 100);
    if (lightboxZoomResetBtn) lightboxZoomResetBtn.textContent = `${pct}%`;
    if (!lightboxScrollTrack) return;
    lightboxScrollTrack.querySelectorAll('img[data-lightbox-img]').forEach((img) => {
      img.style.transform = `scale(${lightboxZoom})`;
      img.style.cursor = lightboxZoom > 1 ? 'zoom-out' : 'zoom-in';
    });
  }

  function updateLightboxCounterAndThumbs() {
    const total = lightboxImages.length;
    if (lightboxCounterBadge) lightboxCounterBadge.textContent = `${lightboxIndex + 1} / ${total}`;
    if (lightboxPrevBtn) lightboxPrevBtn.classList.toggle('hidden', total <= 1);
    if (lightboxNextBtn) lightboxNextBtn.classList.toggle('hidden', total <= 1);
    if (lightboxThumbsStrip) {
      lightboxThumbsStrip.classList.toggle('hidden', total <= 1);
      Array.from(lightboxThumbsStrip.children).forEach((btn, idx) => {
        btn.classList.toggle('border-primary', idx === lightboxIndex);
        btn.classList.toggle('ring-2', idx === lightboxIndex);
        btn.classList.toggle('ring-primary/25', idx === lightboxIndex);
        btn.classList.toggle('border-border-subtle', idx !== lightboxIndex);
      });
    }
    if (lightboxSingleHint) {
      lightboxSingleHint.classList.toggle('hidden', total > 1);
    }
  }

  function scrollLightboxToIndex(idx) {
    if (!lightboxScrollTrack || lightboxImages.length === 0) return;
    const clamped = (idx + lightboxImages.length) % lightboxImages.length;
    lightboxIndex = clamped;
    lightboxZoom = 1;
    applyLightboxZoom();
    lightboxScrollTrack.scrollTo({
      left: clamped * lightboxScrollTrack.clientWidth,
      behavior: 'smooth',
    });
    updateLightboxCounterAndThumbs();
  }

  function openLightbox(order) {
    const imgs = getOrderImages(order);
    if (!lightboxDialog || imgs.length === 0) return;
    lightboxOrder = order;
    lightboxImages = imgs;
    lightboxIndex = 0;
    lightboxZoom = 1;

    if (lightboxTitle) lightboxTitle.textContent = `${order.sku} · ${order.product}`;
    if (lightboxMeta) {
      lightboxMeta.textContent = `${order.manufacturer} · ${order.total_pcs} pcs · ${imgs.length} ${imgs.length === 1 ? 'image' : 'images'}`;
    }

    if (lightboxScrollTrack) {
      clearEl(lightboxScrollTrack);
      imgs.forEach((url, idx) => {
        const slide = document.createElement('div');
        slide.className = 'w-full shrink-0 snap-center flex items-center justify-center h-[60vh] max-h-[520px] min-h-[280px] overflow-auto bg-surface-computed p-md';
        const img = document.createElement('img');
        img.src = url;
        img.alt = `${order.product} (${idx + 1})`;
        img.setAttribute('data-lightbox-img', String(idx));
        img.className = 'max-h-full max-w-full object-contain rounded-sm transition-transform duration-150 origin-center select-none';
        img.addEventListener('click', () => {
          lightboxZoom = lightboxZoom > 1 ? 1 : 2;
          applyLightboxZoom();
        });
        img.addEventListener('wheel', (e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.25 : -0.25;
          lightboxZoom = Math.max(1, Math.min(3, Number((lightboxZoom + delta).toFixed(2))));
          applyLightboxZoom();
        }, { passive: false });
        slide.appendChild(img);
        lightboxScrollTrack.appendChild(slide);
      });
      lightboxScrollTrack.scrollLeft = 0;
    }

    if (lightboxThumbsStrip) {
      clearEl(lightboxThumbsStrip);
      imgs.forEach((url, idx) => {
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = 'w-12 h-12 rounded-sm overflow-hidden border shrink-0 bg-thumb-placeholder transition-all';
        thumbBtn.setAttribute('aria-label', `View image ${idx + 1}`);
        const tImg = document.createElement('img');
        tImg.src = url;
        tImg.alt = `Thumbnail ${idx + 1}`;
        tImg.className = 'w-full h-full object-cover';
        thumbBtn.appendChild(tImg);
        thumbBtn.addEventListener('click', () => scrollLightboxToIndex(idx));
        lightboxThumbsStrip.appendChild(thumbBtn);
      });
    }

    applyLightboxZoom();
    updateLightboxCounterAndThumbs();
    lightboxDialog.showModal();
  }

  // ---- Delivery, Statement & Bills, and Order Audit History Modals ----
  function createBillChip(entry) {
    const wrap = document.createElement('div');
    wrap.className = 'inline-flex items-center gap-xs pl-md pr-xs py-xs rounded-pill bg-surface border border-border-subtle font-label text-label-sm text-on-surface shrink-0';
    wrap.appendChild(createIconSpan('receipt_long', 'text-[14px] text-primary'));

    const name = document.createElement('span');
    name.className = 'font-mono text-mono-sm text-on-surface max-w-[180px] truncate';
    name.textContent = entry.bill;
    wrap.appendChild(name);

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'w-6 h-6 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
    dlBtn.setAttribute('aria-label', `Download ${entry.bill}`);
    dlBtn.title = `Download ${entry.bill}`;
    dlBtn.appendChild(createIconSpan('download', 'text-[14px]'));
    dlBtn.addEventListener('click', () => {
      const targetUrl = safeUrl(entry.bill_url || '');
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        showToast('Bill file link not available');
      }
    });
    wrap.appendChild(dlBtn);
    return wrap;
  }

  function renderDeliveryLogEntries(container, entries) {
    if (!container) return;
    clearEl(container);
    if (!Array.isArray(entries) || entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'rounded-md border border-dashed border-border-subtle bg-surface-computed p-md text-center font-body text-body-sm text-on-surface-variant';
      empty.textContent = 'No deliveries or bills logged yet.';
      container.appendChild(empty);
      return;
    }

    entries.slice().reverse().forEach((entry) => {
      const item = document.createElement('div');
      item.className = 'rounded-md border border-divider bg-surface-computed px-md py-sm flex flex-wrap items-center justify-between gap-sm';

      const left = document.createElement('div');
      left.className = 'flex flex-col gap-xs min-w-0';

      const topLine = document.createElement('div');
      topLine.className = 'flex flex-wrap items-center gap-sm font-body text-body-sm text-on-surface tabular-nums';

      const dateSpan = document.createElement('span');
      dateSpan.className = 'font-medium';
      dateSpan.textContent = formatDisplayDate(entry.date);
      const sep1 = document.createElement('span');
      sep1.textContent = '·';
      const pcsSpan = document.createElement('span');
      pcsSpan.className = 'text-positive font-medium';
      pcsSpan.textContent = `+${entry.pcs} pcs`;
      const sep2 = document.createElement('span');
      sep2.textContent = '·';
      const wtSpan = document.createElement('span');
      wtSpan.textContent = `${(parseFloat(entry.weight) || 0).toFixed(1)} g`;

      topLine.appendChild(dateSpan);
      topLine.appendChild(sep1);
      topLine.appendChild(pcsSpan);
      topLine.appendChild(sep2);
      topLine.appendChild(wtSpan);
      left.appendChild(topLine);

      if (entry.note) {
        const noteEl = document.createElement('span');
        noteEl.className = 'font-label text-label-sm text-on-surface-variant truncate';
        noteEl.textContent = entry.note;
        left.appendChild(noteEl);
      }

      item.appendChild(left);
      if (entry.bill) item.appendChild(createBillChip(entry));
      container.appendChild(item);
    });
  }

  function getDeliveryTotalsFromProducts(order, products) {
    const entries = Array.isArray(order.delivery_logs) ? order.delivery_logs : [];
    const list = Array.isArray(products) && products.length > 0 ? products : getOrderProductsList(order);
    let totalPcs = 0;
    let deliveredPcs = 0;
    let totalWeight = 0;
    list.forEach((p) => {
      const vars = Array.isArray(p.variants) ? p.variants : [];
      const pWpp = Math.max(0, Number(p.weight_per_pc) || 0);
      if (vars.length > 0) {
        vars.forEach((v) => {
          const ord = parseInt(v.ordered, 10) || 0;
          const del = parseInt(v.delivered, 10) || 0;
          const wpp = v.weightPp !== undefined ? (Number(v.weightPp) || 0) : pWpp;
          totalPcs += ord;
          deliveredPcs += del;
          totalWeight += ord * wpp;
        });
      } else {
        const ord = parseInt(p.total_pcs, 10) || 0;
        const del = parseInt(p.delivered_pcs, 10) || 0;
        totalPcs += ord;
        deliveredPcs += del;
        totalWeight += Number(p.total_weight) || ord * pWpp;
      }
    });
    if (totalPcs === 0) totalPcs = Number(order.total_pcs) || 0;
    if (totalWeight <= 0) totalWeight = Number(order.total_weight) || 0;
    const deliveredWeight = entries.reduce((sum, e) => sum + (parseFloat(e.weight) || 0), 0);
    return { totalPcs, deliveredPcs, totalWeight, deliveredWeight };
  }

  function updateDeliveryProgressUI(order, products) {
    const { totalPcs, deliveredPcs, totalWeight, deliveredWeight } = getDeliveryTotalsFromProducts(order, products);

    const pcsPct = totalPcs > 0 ? Math.min(100, Math.round((deliveredPcs / totalPcs) * 100)) : 0;
    const remPcs = Math.max(0, totalPcs - deliveredPcs);
    if (deliveryPcsSummary) deliveryPcsSummary.textContent = `${deliveredPcs} / ${totalPcs} pcs`;
    if (deliveryPcsBar) deliveryPcsBar.style.width = `${pcsPct}%`;
    if (deliveryPcsRemaining) deliveryPcsRemaining.textContent = remPcs === 0 ? 'All pieces delivered' : `${remPcs} pcs remaining`;
    if (deliveryVariantTotals) deliveryVariantTotals.textContent = `${deliveredPcs} / ${totalPcs} pcs delivered`;

    const weightPct = totalWeight > 0 ? Math.min(100, Math.round((deliveredWeight / totalWeight) * 100)) : 0;
    const remWeight = Math.max(0, totalWeight - deliveredWeight);
    if (deliveryWeightSummary) deliveryWeightSummary.textContent = `${deliveredWeight.toFixed(1)} / ${totalWeight.toFixed(1)} g`;
    if (deliveryWeightBar) deliveryWeightBar.style.width = `${weightPct}%`;
    if (deliveryWeightRemaining) deliveryWeightRemaining.textContent = remWeight <= 0 ? 'Target weight completed' : `${remWeight.toFixed(1)} g remaining`;
  }

  function buildDeliveryVariantRow(v, onChange) {
    const item = document.createElement('div');
    item.className = 'px-md py-sm flex flex-wrap items-center justify-between gap-sm bg-surface-computed';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-sm min-w-0';
    const badge = document.createElement('span');
    badge.className = 'inline-flex items-center px-sm py-xs rounded-sm bg-surface border border-border-subtle font-label text-label-sm text-on-surface';
    badge.textContent = `${v.color} · ${v.size}`;
    const orderedMeta = document.createElement('span');
    orderedMeta.className = 'font-body text-body-sm text-on-surface-variant tabular-nums';
    orderedMeta.textContent = `Ordered: ${v.ordered} pcs`;
    left.appendChild(badge);
    left.appendChild(orderedMeta);

    const right = document.createElement('div');
    right.className = 'flex items-center gap-sm';
    const inputLabel = document.createElement('label');
    inputLabel.className = 'inline-flex items-center gap-xs font-label text-label-sm text-on-surface-variant';
    inputLabel.textContent = 'Delivered';

    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.max = String(v.ordered);
    input.value = String(v.delivered);
    input.className = 'w-20 h-8 rounded-sm border border-border-subtle bg-surface px-sm font-body text-body-sm text-on-surface tabular-nums text-right focus:border-primary focus:ring-2 focus:ring-primary/20';

    const remTag = document.createElement('span');
    const updateRemTag = () => {
      const rem = Math.max(0, (parseInt(v.ordered, 10) || 0) - (parseInt(v.delivered, 10) || 0));
      remTag.className = rem === 0
        ? 'font-label text-label-sm text-positive tabular-nums w-20 text-right'
        : 'font-label text-label-sm text-on-surface-variant tabular-nums w-20 text-right';
      remTag.textContent = rem === 0 ? 'Complete' : `${rem} left`;
    };
    updateRemTag();

    input.addEventListener('input', () => {
      v.delivered = Math.max(0, parseInt(input.value, 10) || 0);
      updateRemTag();
      onChange();
    });

    inputLabel.appendChild(input);
    right.appendChild(inputLabel);
    right.appendChild(remTag);
    item.appendChild(left);
    item.appendChild(right);
    return item;
  }

  function renderDeliveryVariants(order, products) {
    if (!deliveryVariantList) return;
    clearEl(deliveryVariantList);
    const list = Array.isArray(products) ? products : [];
    const showProductHeaders = list.length > 1;

    list.forEach((prod, pIdx) => {
      const vars = Array.isArray(prod.variants) ? prod.variants : [];
      if (showProductHeaders) {
        const groupWrap = document.createElement('div');
        groupWrap.className = 'bg-surface';

        const header = document.createElement('div');
        header.className = 'px-md py-xs bg-surface-muted/70 border-b border-divider/70 flex flex-wrap items-center justify-between gap-sm';

        const headLeft = document.createElement('div');
        headLeft.className = 'flex items-center gap-xs min-w-0';
        const numBadge = document.createElement('span');
        numBadge.className = 'inline-flex items-center px-xs py-0.5 rounded-sm bg-on-surface text-surface font-mono text-[10px] font-semibold leading-none shrink-0';
        numBadge.textContent = `#${pIdx + 1}`;
        const skuTag = document.createElement('span');
        skuTag.className = 'font-label text-label-sm font-semibold text-on-surface tabular-nums shrink-0';
        skuTag.textContent = prod.sku || `ITEM${pIdx + 1}`;
        const nameTag = document.createElement('span');
        nameTag.className = 'font-body text-body-sm text-on-surface-variant truncate';
        nameTag.textContent = prod.product || '';
        headLeft.appendChild(numBadge);
        headLeft.appendChild(skuTag);
        if (prod.product) headLeft.appendChild(nameTag);

        const headRight = document.createElement('span');
        const updateProdSummary = () => {
          const pOrd = vars.reduce((s, v) => s + (parseInt(v.ordered, 10) || 0), 0);
          const pDel = vars.reduce((s, v) => s + (parseInt(v.delivered, 10) || 0), 0);
          prod.delivered_pcs = pDel;
          const isDone = pOrd > 0 && pDel >= pOrd;
          headRight.className = isDone
            ? 'font-label text-label-sm font-semibold text-positive tabular-nums shrink-0'
            : 'font-label text-label-sm text-on-surface-variant tabular-nums shrink-0';
          headRight.textContent = `${pDel} / ${pOrd} pcs`;
        };
        updateProdSummary();

        header.appendChild(headLeft);
        header.appendChild(headRight);
        groupWrap.appendChild(header);

        const rowsWrap = document.createElement('div');
        rowsWrap.className = 'divide-y divide-divider/70';
        vars.forEach((v) => {
          rowsWrap.appendChild(
            buildDeliveryVariantRow(v, () => {
              updateProdSummary();
              updateDeliveryProgressUI(order, list);
            })
          );
        });
        groupWrap.appendChild(rowsWrap);
        deliveryVariantList.appendChild(groupWrap);
      } else {
        vars.forEach((v) => {
          deliveryVariantList.appendChild(
            buildDeliveryVariantRow(v, () => {
              prod.delivered_pcs = vars.reduce((s, x) => s + (parseInt(x.delivered, 10) || 0), 0);
              updateDeliveryProgressUI(order, list);
            })
          );
        });
      }
    });
  }

  function openDeliveryModal(order) {
    activeDeliveryOrder = order;
    const rawProducts = getOrderProductsList(order);
    draftDeliveryProducts = rawProducts.map((p) => {
      const pWpp = Math.max(0, Number(p.weight_per_pc) || 0);
      const rawVars = Array.isArray(p.variants) && p.variants.length > 0
        ? p.variants
        : [{ color: p.color || 'Silver', size: p.sizes || 'Standard', ordered: Number(p.total_pcs) || 0, delivered: Number(p.delivered_pcs) || 0, weightPp: pWpp }];
      return {
        ...p,
        images: Array.isArray(p.images) ? p.images.slice() : (p.image_url ? [p.image_url] : []),
        variants: rawVars.map((v) => ({
          ...v,
          ordered: parseInt(v.ordered, 10) || 0,
          delivered: parseInt(v.delivered, 10) || 0,
          weightPp: v.weightPp !== undefined ? (Number(v.weightPp) || 0) : pWpp,
        })),
      };
    });
    draftDeliveryVariants = draftDeliveryProducts[0] ? draftDeliveryProducts[0].variants : [];

    uploadedBillName = '';
    uploadedBillUrl = '';
    if (deliveryBillInput) deliveryBillInput.value = '';
    if (deliveryBillName) deliveryBillName.textContent = 'Upload manufacturer bill';
    if (deliveryPcsInput) deliveryPcsInput.value = '';
    if (deliveryWeightInput) deliveryWeightInput.value = '';
    if (deliveryNoteInput) deliveryNoteInput.value = '';
    if (deliveryDateInput) deliveryDateInput.value = new Date().toISOString().slice(0, 10);

    const entries = Array.isArray(order.delivery_logs) ? order.delivery_logs : [];
    const prodTag = draftDeliveryProducts.length > 1 ? ` · ${draftDeliveryProducts.length} products` : '';
    if (deliveryDialogSubtitle) deliveryDialogSubtitle.textContent = `${getOrderDisplayId(order)} · ${getOrderDisplayName(order)}${prodTag} · ${order.manufacturer}`;
    if (deliveryModalStatusBadge) {
      deliveryModalStatusBadge.textContent = order.status;
      deliveryModalStatusBadge.className = `inline-flex items-center px-md py-xs rounded-pill font-label text-label-sm ${STATUS_BADGE_MAP[order.status] || STATUS_BADGE_MAP.Ordered}`;
    }
    if (deliveryStatusSelect) {
      deliveryStatusSelect.value =
        order.status === 'Ordered' || order.status === 'Pending' ? 'Partial Delivered' : order.status;
    }

    renderDeliveryVariants(order, draftDeliveryProducts);
    updateDeliveryProgressUI(order, draftDeliveryProducts);
    if (deliveryHistoryCount) deliveryHistoryCount.textContent = `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`;
    renderDeliveryLogEntries(deliveryHistoryList, entries);
    if (deliveryDialog) deliveryDialog.showModal();
  }

  function mkSummaryCard(label, value, sub, valueClass) {
    const card = document.createElement('div');
    card.className = 'rounded-md border border-border-subtle bg-surface-computed px-lg py-md flex flex-col gap-0.5';
    const lbl = document.createElement('span');
    lbl.className = 'font-label text-label-sm text-on-surface-variant';
    lbl.textContent = label;
    const val = document.createElement('span');
    val.className = `font-title text-title-sm ${valueClass || 'text-on-surface'} truncate`;
    val.textContent = value;
    card.appendChild(lbl);
    card.appendChild(val);
    if (sub) {
      const subEl = document.createElement('span');
      subEl.className = 'font-label text-label-sm text-on-surface-variant truncate';
      subEl.textContent = sub;
      card.appendChild(subEl);
    }
    return card;
  }

  function openHistoryModal(order) {
    const entries = Array.isArray(order.delivery_logs) ? order.delivery_logs : [];
    const { totalPcs, deliveredPcs, totalWeight: totalWt, deliveredWeight } = getDeliveryTotalsFromProducts(order, getOrderProductsList(order));
    const remPcs = Math.max(0, totalPcs - deliveredPcs);
    const billCount = entries.filter((e) => e && (e.bill || e.bill_url)).length;

    if (historyDialogSubtitle) historyDialogSubtitle.textContent = `${getOrderDisplayId(order)} · ${getOrderDisplayName(order)} · ${order.manufacturer}`;
    if (historyModalStatusBadge) {
      historyModalStatusBadge.textContent = order.status;
      historyModalStatusBadge.className = `inline-flex items-center px-md py-xs rounded-pill font-label text-label-sm ${STATUS_BADGE_MAP[order.status] || STATUS_BADGE_MAP.Ordered}`;
    }
    if (historySummaryBar) {
      clearEl(historySummaryBar);
      historySummaryBar.appendChild(mkSummaryCard('Ordered', `${totalPcs} pcs`, `${totalWt.toFixed(1)} g approx`, 'text-on-surface'));
      historySummaryBar.appendChild(mkSummaryCard('Delivered', `${deliveredPcs} pcs`, `${deliveredWeight.toFixed(1)} g received`, 'text-positive'));
      historySummaryBar.appendChild(
        mkSummaryCard(
          'Remaining & bills',
          remPcs === 0 ? 'All received' : `${remPcs} pcs left`,
          `${billCount} ${billCount === 1 ? 'bill' : 'bills'} · ${entries.length} ${entries.length === 1 ? 'batch' : 'batches'}`,
          remPcs === 0 ? 'text-positive' : 'text-on-surface'
        )
      );
    }

    renderDeliveryLogEntries(historyTimelineList, entries);
    if (historyDialog) historyDialog.showModal();
  }

  function openOrderAuditModal(order) {
    if (!orderAuditDialog) return;
    const history = Array.isArray(order.audit_history) ? order.audit_history : [];
    const createdEntry = history[0] || null;
    const lastEntry = history.length > 0 ? history[history.length - 1] : null;
    const editCount = Math.max(0, history.length - (createdEntry && createdEntry.action === 'Created' ? 1 : 0));

    if (orderAuditSubtitle) orderAuditSubtitle.textContent = `${getOrderDisplayId(order)} · ${getOrderDisplayName(order)} · ${order.manufacturer}`;
    if (orderAuditStatusBadge) {
      orderAuditStatusBadge.textContent = order.status;
      orderAuditStatusBadge.className = `inline-flex items-center px-md py-xs rounded-pill font-label text-label-sm ${STATUS_BADGE_MAP[order.status] || STATUS_BADGE_MAP.Ordered}`;
    }
    if (orderAuditSummaryBar) {
      clearEl(orderAuditSummaryBar);
      orderAuditSummaryBar.appendChild(
        mkSummaryCard(
          'Created by',
          createdEntry ? (createdEntry.userName || 'System') : '—',
          createdEntry ? `${createdEntry.dateStr || ''} ${createdEntry.timeStr || ''}`.trim() : 'No record yet'
        )
      );
      orderAuditSummaryBar.appendChild(
        mkSummaryCard(
          'Last updated',
          lastEntry ? (lastEntry.userName || 'System') : '—',
          lastEntry ? `${lastEntry.dateStr || ''} ${lastEntry.timeStr || ''}`.trim() : formatDisplayDate(order.order_date)
        )
      );
      orderAuditSummaryBar.appendChild(
        mkSummaryCard(
          'Total edits',
          `${editCount} ${editCount === 1 ? 'edit' : 'edits'}`,
          `${history.length} total ${history.length === 1 ? 'event' : 'events'}`
        )
      );
    }

    if (orderAuditTimelineList) {
      clearEl(orderAuditTimelineList);
      if (history.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'rounded-md border border-dashed border-border-subtle bg-surface-computed p-xl text-center font-body text-body-sm text-on-surface-variant';
        empty.textContent = 'No edit history recorded yet for this order. Future updates will appear here with user, time, and field changes.';
        orderAuditTimelineList.appendChild(empty);
      } else {
        history.slice().reverse().forEach((entry) => {
          const card = document.createElement('div');
          card.className = 'rounded-md border border-divider bg-surface-computed p-md flex flex-col gap-sm';

          const top = document.createElement('div');
          top.className = 'flex flex-wrap items-center justify-between gap-sm';

          const leftTop = document.createElement('div');
          leftTop.className = 'flex flex-wrap items-center gap-sm';
          const badge = document.createElement('span');
          badge.className = `inline-flex items-center px-sm py-0.5 rounded-pill font-label text-label-sm ${AUDIT_ACTION_BADGE_MAP[entry.action] || 'bg-surface-muted text-on-surface'}`;
          badge.textContent = entry.action || 'Updated';
          const actorName = document.createElement('span');
          actorName.className = 'font-title text-title-sm text-on-surface';
          actorName.textContent = entry.userName || 'System';
          leftTop.appendChild(badge);
          leftTop.appendChild(actorName);

          const ts = document.createElement('span');
          ts.className = 'font-label text-label-sm text-on-surface-variant tabular-nums';
          ts.textContent = [entry.dateStr, entry.timeStr].filter(Boolean).join(' · ') || '—';

          top.appendChild(leftTop);
          top.appendChild(ts);
          card.appendChild(top);

          if (entry.summary) {
            const sumEl = document.createElement('p');
            sumEl.className = 'font-body text-body-sm text-on-surface-variant';
            sumEl.textContent = entry.summary;
            card.appendChild(sumEl);
          }

          if (Array.isArray(entry.changes) && entry.changes.length > 0) {
            const diffTable = document.createElement('div');
            diffTable.className = 'rounded-sm border border-border-subtle bg-surface divide-y divide-divider overflow-hidden';
            entry.changes.forEach((ch) => {
              const row = document.createElement('div');
              row.className = 'px-md py-xs grid grid-cols-[120px_1fr] sm:grid-cols-[140px_1fr] items-baseline gap-sm font-body text-body-sm';
              const fieldEl = document.createElement('span');
              fieldEl.className = 'font-label text-label-sm text-on-surface-variant';
              fieldEl.textContent = ch.field || 'Field';

              const valWrap = document.createElement('div');
              valWrap.className = 'flex flex-wrap items-center gap-xs tabular-nums min-w-0';
              const fromEl = document.createElement('span');
              fromEl.className = 'line-through text-on-surface-variant break-all';
              fromEl.textContent = ch.from || '—';
              const arrow = createIconSpan('arrow_forward', 'text-[13px] text-on-surface-variant shrink-0');
              const toEl = document.createElement('span');
              toEl.className = 'font-semibold text-on-surface break-all';
              toEl.textContent = ch.to || '—';

              valWrap.appendChild(fromEl);
              valWrap.appendChild(arrow);
              valWrap.appendChild(toEl);
              row.appendChild(fieldEl);
              row.appendChild(valWrap);
              diffTable.appendChild(row);
            });
            card.appendChild(diffTable);
          }

          orderAuditTimelineList.appendChild(card);
        });
      }
    }

    orderAuditDialog.showModal();
  }

  // ---- A4 Landscape Order Sheet (EXACT FORMAT PRESERVED — NO BLANK ROW) ----
  function buildOrderSheetTable(order) {
    const wtPerPc =
      Number(order.weight_per_pc) > 0
        ? Number(order.weight_per_pc)
        : Number(order.total_pcs) > 0
          ? Number(order.total_weight) / Number(order.total_pcs)
          : 0;
    const variants = Array.isArray(order.variants) && order.variants.length > 0
      ? order.variants
      : [{ color: order.color || 'Silver', size: order.sizes || 'Standard', ordered: order.total_pcs, weightPp: wtPerPc }];

    const colorGroups = [];
    const groupMap = new Map();
    variants.forEach((v) => {
      const key = String(v.color || 'Silver').toUpperCase();
      if (!groupMap.has(key)) {
        const g = { color: key, items: [] };
        groupMap.set(key, g);
        colorGroups.push(g);
      }
      groupMap.get(key).items.push(v);
    });

    const totalDataRows = variants.length;
    const grandTotal = colorGroups.reduce(
      (sum, g) => sum + g.items.reduce((s, it) => s + (parseInt(it.ordered, 10) || 0) * (it.weightPp !== undefined ? parseFloat(it.weightPp) : wtPerPc), 0),
      0
    );

    const page = document.createElement('div');
    page.className = 'order-sheet-page bg-[#FFFFFF] border border-[#000000]/25 p-5 shadow-sm';
    page.style.backgroundColor = '#FFFFFF';
    page.style.border = '1px solid #C8CDD5';
    page.style.padding = '20px';
    page.style.boxSizing = 'border-box';
    page.style.fontFamily = '"Inter", Arial, sans-serif';

    const meta = document.createElement('div');
    meta.className = 'flex flex-wrap items-center justify-between gap-sm mb-3 text-[12px] font-label text-on-surface-variant tabular-nums';
    meta.style.display = 'flex';
    meta.style.flexWrap = 'wrap';
    meta.style.alignItems = 'center';
    meta.style.justifyContent = 'space-between';
    meta.style.gap = '8px';
    meta.style.marginBottom = '12px';
    meta.style.fontSize = '12px';
    meta.style.color = '#646882';
    const metaLeft = document.createElement('span');
    const skuStrong = document.createElement('strong');
    skuStrong.className = 'text-on-surface';
    skuStrong.style.color = '#181824';
    skuStrong.style.fontWeight = '700';
    skuStrong.textContent = order.sku;
    metaLeft.appendChild(skuStrong);
    metaLeft.appendChild(document.createTextNode(` · ${order.product}`));
    const metaRight = document.createElement('span');
    metaRight.appendChild(document.createTextNode('Manufacturer: '));
    const mfrStrong = document.createElement('strong');
    mfrStrong.className = 'text-on-surface';
    mfrStrong.style.color = '#181824';
    mfrStrong.style.fontWeight = '700';
    mfrStrong.textContent = order.manufacturer;
    metaRight.appendChild(mfrStrong);
    metaRight.appendChild(document.createTextNode(' · A4 Landscape'));
    meta.appendChild(metaLeft);
    meta.appendChild(metaRight);
    page.appendChild(meta);

    const table = document.createElement('table');
    table.className = 'w-full border-collapse text-center text-[13px] text-[#000000] tabular-nums';
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    table.style.textAlign = 'center';
    table.style.fontSize = '13px';
    table.style.color = '#000000';
    table.style.backgroundColor = '#FFFFFF';
    table.style.border = '1px solid #000000';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    headRow.style.backgroundColor = '#FFFF00';
    headRow.style.color = '#000000';
    headRow.style.fontWeight = '700';
    ['IMAGE', 'COLOR', 'SIZE', 'PIECE', 'APX WEIGHT PP', 'APX TOTAL WEIGHT', 'TOTAL'].forEach((label, idx) => {
      const th = document.createElement('th');
      th.style.border = '1px solid #000000';
      th.style.backgroundColor = '#FFFF00';
      th.style.color = '#000000';
      th.style.fontWeight = '700';
      th.style.fontSize = '12px';
      th.style.padding = '7px 10px';
      if (idx === 0) th.style.width = '130px';
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    let renderedImageCell = false;
    let renderedGrandTotalCell = false;
    const imgSrc = getOrderImages(order)[0] || '';

    colorGroups.forEach((group) => {
      const groupRows = group.items.length;
      const groupWpp =
        group.items[0] && group.items[0].weightPp !== undefined
          ? parseFloat(group.items[0].weightPp)
          : wtPerPc;
      const groupWeight = group.items.reduce(
        (s, it) => s + (parseInt(it.ordered, 10) || 0) * (it.weightPp !== undefined ? parseFloat(it.weightPp) : wtPerPc),
        0
      );

      group.items.forEach((item, itemIdx) => {
        const tr = document.createElement('tr');
        if (!renderedImageCell) {
          const tdImg = document.createElement('td');
          tdImg.rowSpan = totalDataRows;
          tdImg.style.border = '1px solid #000000';
          tdImg.style.padding = '4px';
          tdImg.style.verticalAlign = 'middle';
          if (imgSrc) {
            const im = document.createElement('img');
            im.src = getHighResImageUrl(imgSrc);
            im.alt = order.product;
            im.decoding = 'sync';
            im.loading = 'eager';
            im.style.width = '116px';
            im.style.height = '116px';
            im.style.objectFit = 'cover';
            im.style.imageRendering = 'high-quality';
            im.style.display = 'block';
            im.style.margin = '0 auto';
            tdImg.appendChild(im);
          } else {
            const noImg = document.createElement('div');
            noImg.style.width = '112px';
            noImg.style.height = '112px';
            noImg.style.display = 'flex';
            noImg.style.alignItems = 'center';
            noImg.style.justifyContent = 'center';
            noImg.style.margin = '0 auto';
            noImg.style.background = '#EEE8DD';
            noImg.style.color = '#646882';
            noImg.style.fontSize = '11px';
            noImg.textContent = 'NO IMAGE';
            tdImg.appendChild(noImg);
          }
          tr.appendChild(tdImg);
          renderedImageCell = true;
        }

        if (itemIdx === 0) {
          const tdColor = document.createElement('td');
          tdColor.rowSpan = groupRows;
          tdColor.style.border = '1px solid #000000';
          tdColor.style.padding = '5px 10px';
          tdColor.style.verticalAlign = 'middle';
          tdColor.textContent = group.color;
          tr.appendChild(tdColor);
        }

        const tdSize = document.createElement('td');
        tdSize.style.border = '1px solid #000000';
        tdSize.style.padding = '4px 10px';
        tdSize.textContent = item.size;
        tr.appendChild(tdSize);

        const tdPiece = document.createElement('td');
        tdPiece.style.border = '1px solid #000000';
        tdPiece.style.padding = '4px 10px';
        tdPiece.textContent = String(item.ordered);
        tr.appendChild(tdPiece);

        if (itemIdx === 0) {
          const tdWpp = document.createElement('td');
          tdWpp.rowSpan = groupRows;
          tdWpp.style.border = '1px solid #000000';
          tdWpp.style.padding = '5px 10px';
          tdWpp.style.verticalAlign = 'middle';
          tdWpp.textContent = groupWpp.toFixed(1);
          tr.appendChild(tdWpp);

          const tdTotalW = document.createElement('td');
          tdTotalW.rowSpan = groupRows;
          tdTotalW.style.border = '1px solid #000000';
          tdTotalW.style.padding = '5px 10px';
          tdTotalW.style.verticalAlign = 'middle';
          tdTotalW.textContent = groupWeight.toFixed(1);
          tr.appendChild(tdTotalW);
        }

        if (!renderedGrandTotalCell) {
          const tdGrand = document.createElement('td');
          tdGrand.rowSpan = totalDataRows;
          tdGrand.style.border = '1px solid #000000';
          tdGrand.style.padding = '5px 10px';
          tdGrand.style.verticalAlign = 'middle';
          tdGrand.style.fontWeight = '600';
          tdGrand.textContent = grandTotal.toFixed(1);
          tr.appendChild(tdGrand);
          renderedGrandTotalCell = true;
        }
        tbody.appendChild(tr);
      });
    });

    table.appendChild(tbody);
    page.appendChild(table);
    return page;
  }

  function loadCorsImageFromSrc(src, timeoutMs) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => resolve(null), timeoutMs || 8000);
      img.onload = () => {
        clearTimeout(timer);
        resolve(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        resolve(null);
      };
      img.src = src;
    });
  }

  async function loadCorsImage(src) {
    const clean = safeUrl(src);
    if (!clean) return null;

    // Fetch with CORS mode first to bypass non-CORS HTTP cache entries from normal <img> tags
    if (/^https?:/i.test(clean) || clean.startsWith('/')) {
      try {
        const res = await fetch(clean, { mode: 'cors', credentials: 'omit' });
        if (res.ok) {
          const blob = await res.blob();
          if (blob && blob.size > 0) {
            const objUrl = URL.createObjectURL(blob);
            const loaded = await new Promise((resolve) => {
              const img = new Image();
              const timer = setTimeout(() => resolve(null), 8000);
              img.onload = () => {
                clearTimeout(timer);
                resolve(img);
              };
              img.onerror = () => {
                clearTimeout(timer);
                resolve(null);
              };
              img.src = objUrl;
            });
            setTimeout(() => URL.revokeObjectURL(objUrl), 15000);
            if (loaded) return loaded;
          }
        }
      } catch {
        // Fallback to cache-busted anonymous <img> load below
      }
    }

    const direct = await loadCorsImageFromSrc(clean, 8000);
    if (direct) return direct;

    if (/^https?:/i.test(clean)) {
      const sep = clean.includes('?') ? '&' : '?';
      return await loadCorsImageFromSrc(`${clean}${sep}_vb_cors=1`, 8000);
    }
    return null;
  }

  function drawCoverImage(ctx, img, x, y, size) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const ratio = Math.max(size / iw, size / ih);
    const nw = iw * ratio;
    const nh = ih * ratio;
    const ox = x + (size - nw) / 2;
    const oy = y + (size - nh) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, size, size);
    ctx.clip();
    ctx.drawImage(img, ox, oy, nw, nh);
    ctx.restore();
  }

  async function renderOrdersSheetPngBlob(orders) {
    const scale = 2;
    const outerPad = 20;
    const cardPad = 20;
    const cardGap = 20;
    const metaH = 26;
    const headH = 34;
    const colWidths = [136, 128, 92, 96, 148, 184, 136];
    const tableW = colWidths.reduce((s, w) => s + w, 0);
    const cardW = tableW + cardPad * 2;
    const canvasW = cardW + outerPad * 2;

    const sheetItems = expandOrdersToProductSheets(orders);
    const prepared = await Promise.all(
      sheetItems.map(async (order) => {
        const wtPerPc =
          Number(order.weight_per_pc) > 0
            ? Number(order.weight_per_pc)
            : Number(order.total_pcs) > 0
              ? Number(order.total_weight) / Number(order.total_pcs)
              : 0;
        const variants =
          Array.isArray(order.variants) && order.variants.length > 0
            ? order.variants
            : [{ color: order.color || 'Silver', size: order.sizes || 'Standard', ordered: order.total_pcs, weightPp: wtPerPc }];

        const colorGroups = [];
        const groupMap = new Map();
        variants.forEach((v) => {
          const key = String(v.color || 'Silver').toUpperCase();
          if (!groupMap.has(key)) {
            const g = { color: key, items: [] };
            groupMap.set(key, g);
            colorGroups.push(g);
          }
          groupMap.get(key).items.push(v);
        });
        const grandTotal = colorGroups.reduce(
          (sum, g) =>
            sum +
            g.items.reduce(
              (s, it) => s + (parseInt(it.ordered, 10) || 0) * (it.weightPp !== undefined ? parseFloat(it.weightPp) : wtPerPc),
              0
            ),
          0
        );
        const bodyH = Math.max(variants.length * 36, 128);
        const cardH = cardPad * 2 + metaH + headH + bodyH;
        const imgUrl = getOrderImages(order)[0] || '';
        const img = imgUrl ? await loadCorsImage(imgUrl) : null;
        return { order, variants, colorGroups, wtPerPc, grandTotal, bodyH, cardH, img };
      })
    );

    const canvasH =
      outerPad * 2 +
      prepared.reduce((sum, p) => sum + p.cardH, 0) +
      Math.max(0, prepared.length - 1) * cardGap;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW * scale;
    canvas.height = canvasH * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');
    ctx.scale(scale, scale);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasW, canvasH);

    let y = outerPad;
    const headers = ['IMAGE', 'COLOR', 'SIZE', 'PIECE', 'APX WEIGHT PP', 'APX TOTAL WEIGHT', 'TOTAL'];

    prepared.forEach((item) => {
      const xCard = outerPad;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(xCard, y, cardW, item.cardH);
      ctx.strokeStyle = '#C8CDD5';
      ctx.lineWidth = 1;
      ctx.strokeRect(xCard + 0.5, y + 0.5, cardW - 1, item.cardH - 1);

      const xTable = xCard + cardPad;
      const yMeta = y + cardPad + 14;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = '700 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#181824';
      ctx.fillText(item.order.sku || '', xTable, yMeta);
      const skuW = ctx.measureText(item.order.sku || '').width;
      ctx.font = '500 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#646882';
      ctx.fillText(` · ${item.order.product || ''}`, xTable + skuW, yMeta);

      const rightPrefix = 'Manufacturer: ';
      const rightMfr = item.order.manufacturer || '';
      const rightSuffix = ' · A4 Landscape';
      ctx.textAlign = 'right';
      ctx.font = '500 13px Inter, Arial, sans-serif';
      const sufW = ctx.measureText(rightSuffix).width;
      ctx.fillStyle = '#646882';
      ctx.fillText(rightSuffix, xTable + tableW, yMeta);
      ctx.font = '700 13px Inter, Arial, sans-serif';
      const mfrW = ctx.measureText(rightMfr).width;
      ctx.fillStyle = '#181824';
      ctx.fillText(rightMfr, xTable + tableW - sufW, yMeta);
      ctx.font = '500 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#646882';
      ctx.fillText(rightPrefix, xTable + tableW - sufW - mfrW, yMeta);

      const yHead = y + cardPad + metaH;
      const yBody = yHead + headH;

      ctx.fillStyle = '#FFFF00';
      ctx.fillRect(xTable, yHead, tableW, headH);
      ctx.font = '700 12px Inter, Arial, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      let cx = xTable;
      headers.forEach((label, idx) => {
        const cw = colWidths[idx];
        ctx.fillText(label, cx + cw / 2, yHead + headH / 2);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx + 0.5, yHead + 0.5, cw, headH);
        cx += cw;
      });

      const colX = (i) => xTable + colWidths.slice(0, i).reduce((s, w) => s + w, 0);

      ctx.strokeStyle = '#000000';
      ctx.strokeRect(colX(0) + 0.5, yBody + 0.5, colWidths[0], item.bodyH);
      const imgSize = 112;
      const imgX = colX(0) + (colWidths[0] - imgSize) / 2;
      const imgY = yBody + (item.bodyH - imgSize) / 2;
      if (item.img) {
        drawCoverImage(ctx, item.img, imgX, imgY, imgSize);
      } else {
        ctx.fillStyle = '#EEE8DD';
        ctx.fillRect(imgX, imgY, imgSize, imgSize);
        ctx.font = '500 11px Inter, Arial, sans-serif';
        ctx.fillStyle = '#646882';
        ctx.textAlign = 'center';
        ctx.fillText('NO IMAGE', imgX + imgSize / 2, imgY + imgSize / 2);
      }

      ctx.strokeStyle = '#000000';
      ctx.strokeRect(colX(6) + 0.5, yBody + 0.5, colWidths[6], item.bodyH);
      ctx.font = '700 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      ctx.fillText(item.grandTotal.toFixed(1), colX(6) + colWidths[6] / 2, yBody + item.bodyH / 2);

      const rowH = item.bodyH / Math.max(1, item.variants.length);
      let ry = yBody;
      item.colorGroups.forEach((grp) => {
        const gh = grp.items.length * rowH;
        const gWpp = grp.items[0] && grp.items[0].weightPp !== undefined ? parseFloat(grp.items[0].weightPp) : item.wtPerPc;
        const gWt = grp.items.reduce(
          (s, it) => s + (parseInt(it.ordered, 10) || 0) * (it.weightPp !== undefined ? parseFloat(it.weightPp) : item.wtPerPc),
          0
        );

        ctx.strokeRect(colX(1) + 0.5, ry + 0.5, colWidths[1], gh);
        ctx.font = '500 13px Inter, Arial, sans-serif';
        ctx.fillStyle = '#000000';
        ctx.fillText(grp.color, colX(1) + colWidths[1] / 2, ry + gh / 2);

        ctx.strokeRect(colX(4) + 0.5, ry + 0.5, colWidths[4], gh);
        ctx.fillText(gWpp.toFixed(1), colX(4) + colWidths[4] / 2, ry + gh / 2);

        ctx.strokeRect(colX(5) + 0.5, ry + 0.5, colWidths[5], gh);
        ctx.fillText(gWt.toFixed(1), colX(5) + colWidths[5] / 2, ry + gh / 2);

        grp.items.forEach((it, idx) => {
          const yRow = ry + idx * rowH;
          ctx.strokeRect(colX(2) + 0.5, yRow + 0.5, colWidths[2], rowH);
          ctx.fillText(String(it.size), colX(2) + colWidths[2] / 2, yRow + rowH / 2);

          ctx.strokeRect(colX(3) + 0.5, yRow + 0.5, colWidths[3], rowH);
          ctx.fillText(String(it.ordered), colX(3) + colWidths[3] / 2, yRow + rowH / 2);
        });

        ry += gh;
      });

      y += item.cardH + cardGap;
    });

    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create order sheet image'));
      }, 'image/png');
    });
  }

  function drawContainImage(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const ratio = Math.min(w / iw, h / ih);
    const nw = iw * ratio;
    const nh = ih * ratio;
    const ox = x + (w - nw) / 2;
    const oy = y + (h - nh) / 2;
    ctx.drawImage(img, ox, oy, nw, nh);
  }

  async function renderWhatsappDispatchPngBlob(orders) {
    const scale = 2;
    const outerPad = 20;
    const cardPad = 20;
    const cardGap = 20;
    const metaH = 26;
    const headH = 34;
    const colWidths = [136, 128, 92, 96, 148, 184, 136];
    const tableW = colWidths.reduce((s, w) => s + w, 0);
    const cardW = tableW + cardPad * 2;
    const canvasW = cardW + outerPad * 2;

    const sheetItems = expandOrdersToProductSheets(orders);
    const prepared = await Promise.all(
      sheetItems.map(async (order) => {
        const wtPerPc =
          Number(order.weight_per_pc) > 0
            ? Number(order.weight_per_pc)
            : Number(order.total_pcs) > 0
              ? Number(order.total_weight) / Number(order.total_pcs)
              : 0;
        const variants =
          Array.isArray(order.variants) && order.variants.length > 0
            ? order.variants
            : [{ color: order.color || 'Silver', size: order.sizes || 'Standard', ordered: order.total_pcs, weightPp: wtPerPc }];

        const colorGroups = [];
        const groupMap = new Map();
        variants.forEach((v) => {
          const key = String(v.color || 'Silver').toUpperCase();
          if (!groupMap.has(key)) {
            const g = { color: key, items: [] };
            groupMap.set(key, g);
            colorGroups.push(g);
          }
          groupMap.get(key).items.push(v);
        });
        const grandTotal = colorGroups.reduce(
          (sum, g) =>
            sum +
            g.items.reduce(
              (s, it) => s + (parseInt(it.ordered, 10) || 0) * (it.weightPp !== undefined ? parseFloat(it.weightPp) : wtPerPc),
              0
            ),
          0
        );
        const bodyH = Math.max(variants.length * 36, 128);
        const cardH = cardPad * 2 + metaH + headH + bodyH;
        const urls = getOrderImages(order);
        const loadedImages = await Promise.all(
          urls.map(async (url, idx) => ({
            sku: order.sku || 'ITEM',
            product: order.product || '',
            idx,
            img: await loadCorsImage(url),
          }))
        );
        const firstImg = loadedImages.find((x) => x.img)?.img || null;
        return { order, variants, colorGroups, wtPerPc, grandTotal, bodyH, cardH, img: firstImg, loadedImages };
      })
    );

    const galleryItems = [];
    prepared.forEach((p) => {
      p.loadedImages.forEach((entry) => {
        if (entry.img) galleryItems.push(entry);
      });
    });

    const colsPerRow = galleryItems.length === 1 ? 1 : galleryItems.length === 2 ? 2 : galleryItems.length === 3 ? 3 : 4;
    const galleryGap = 14;
    const galleryHeaderH = 34;
    const galleryPad = 18;
    const galleryLabelH = 26;
    const photoCardW =
      galleryItems.length === 1
        ? 360
        : Math.floor((tableW - (colsPerRow - 1) * galleryGap) / colsPerRow);
    const photoBoxH = galleryItems.length === 1 ? 300 : galleryItems.length <= 2 ? 260 : 210;
    const photoCardH = photoBoxH + galleryLabelH;
    const galleryRows = galleryItems.length > 0 ? Math.ceil(galleryItems.length / colsPerRow) : 0;
    const gallerySectionH =
      galleryItems.length > 0
        ? galleryPad * 2 + galleryHeaderH + galleryRows * photoCardH + Math.max(0, galleryRows - 1) * galleryGap
        : 0;

    const sheetTotalH =
      prepared.reduce((sum, p) => sum + p.cardH, 0) +
      Math.max(0, prepared.length - 1) * cardGap;
    const canvasH =
      outerPad * 2 +
      sheetTotalH +
      (gallerySectionH > 0 ? cardGap + gallerySectionH : 0);

    const canvas = document.createElement('canvas');
    canvas.width = canvasW * scale;
    canvas.height = canvasH * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');
    ctx.scale(scale, scale);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasW, canvasH);

    let y = outerPad;
    const headers = ['IMAGE', 'COLOR', 'SIZE', 'PIECE', 'APX WEIGHT PP', 'APX TOTAL WEIGHT', 'TOTAL'];

    prepared.forEach((item) => {
      const xCard = outerPad;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(xCard, y, cardW, item.cardH);
      ctx.strokeStyle = '#C8CDD5';
      ctx.lineWidth = 1;
      ctx.strokeRect(xCard + 0.5, y + 0.5, cardW - 1, item.cardH - 1);

      const xTable = xCard + cardPad;
      const yMeta = y + cardPad + 14;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = '700 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#181824';
      ctx.fillText(item.order.sku || '', xTable, yMeta);
      const skuW = ctx.measureText(item.order.sku || '').width;
      ctx.font = '500 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#646882';
      ctx.fillText(` · ${item.order.product || ''}`, xTable + skuW, yMeta);

      const rightPrefix = 'Manufacturer: ';
      const rightMfr = item.order.manufacturer || '';
      const rightSuffix = ' · Order Sheet';
      ctx.textAlign = 'right';
      ctx.font = '500 13px Inter, Arial, sans-serif';
      const sufW = ctx.measureText(rightSuffix).width;
      ctx.fillStyle = '#646882';
      ctx.fillText(rightSuffix, xTable + tableW, yMeta);
      ctx.font = '700 13px Inter, Arial, sans-serif';
      const mfrW = ctx.measureText(rightMfr).width;
      ctx.fillStyle = '#181824';
      ctx.fillText(rightMfr, xTable + tableW - sufW, yMeta);
      ctx.font = '500 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#646882';
      ctx.fillText(rightPrefix, xTable + tableW - sufW - mfrW, yMeta);

      const yHead = y + cardPad + metaH;
      const yBody = yHead + headH;

      ctx.fillStyle = '#FFFF00';
      ctx.fillRect(xTable, yHead, tableW, headH);
      ctx.font = '700 12px Inter, Arial, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      let cx = xTable;
      headers.forEach((label, idx) => {
        const cw = colWidths[idx];
        ctx.fillText(label, cx + cw / 2, yHead + headH / 2);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx + 0.5, yHead + 0.5, cw, headH);
        cx += cw;
      });

      const colX = (i) => xTable + colWidths.slice(0, i).reduce((s, w) => s + w, 0);

      ctx.strokeStyle = '#000000';
      ctx.strokeRect(colX(0) + 0.5, yBody + 0.5, colWidths[0], item.bodyH);
      const imgSize = 112;
      const imgX = colX(0) + (colWidths[0] - imgSize) / 2;
      const imgY = yBody + (item.bodyH - imgSize) / 2;
      if (item.img) {
        drawCoverImage(ctx, item.img, imgX, imgY, imgSize);
      } else {
        ctx.fillStyle = '#EEE8DD';
        ctx.fillRect(imgX, imgY, imgSize, imgSize);
        ctx.font = '500 11px Inter, Arial, sans-serif';
        ctx.fillStyle = '#646882';
        ctx.textAlign = 'center';
        ctx.fillText('NO IMAGE', imgX + imgSize / 2, imgY + imgSize / 2);
      }

      ctx.strokeStyle = '#000000';
      ctx.strokeRect(colX(6) + 0.5, yBody + 0.5, colWidths[6], item.bodyH);
      ctx.font = '700 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      ctx.fillText(item.grandTotal.toFixed(1), colX(6) + colWidths[6] / 2, yBody + item.bodyH / 2);

      const rowH = item.bodyH / Math.max(1, item.variants.length);
      let ry = yBody;
      item.colorGroups.forEach((grp) => {
        const gh = grp.items.length * rowH;
        const gWpp = grp.items[0] && grp.items[0].weightPp !== undefined ? parseFloat(grp.items[0].weightPp) : item.wtPerPc;
        const gWt = grp.items.reduce(
          (s, it) => s + (parseInt(it.ordered, 10) || 0) * (it.weightPp !== undefined ? parseFloat(it.weightPp) : item.wtPerPc),
          0
        );

        ctx.strokeRect(colX(1) + 0.5, ry + 0.5, colWidths[1], gh);
        ctx.font = '500 13px Inter, Arial, sans-serif';
        ctx.fillStyle = '#000000';
        ctx.fillText(grp.color, colX(1) + colWidths[1] / 2, ry + gh / 2);

        ctx.strokeRect(colX(4) + 0.5, ry + 0.5, colWidths[4], gh);
        ctx.fillText(gWpp.toFixed(1), colX(4) + colWidths[4] / 2, ry + gh / 2);

        ctx.strokeRect(colX(5) + 0.5, ry + 0.5, colWidths[5], gh);
        ctx.fillText(gWt.toFixed(1), colX(5) + colWidths[5] / 2, ry + gh / 2);

        grp.items.forEach((it, idx) => {
          const yRow = ry + idx * rowH;
          ctx.strokeRect(colX(2) + 0.5, yRow + 0.5, colWidths[2], rowH);
          ctx.fillText(String(it.size), colX(2) + colWidths[2] / 2, yRow + rowH / 2);

          ctx.strokeRect(colX(3) + 0.5, yRow + 0.5, colWidths[3], rowH);
          ctx.fillText(String(it.ordered), colX(3) + colWidths[3] / 2, yRow + rowH / 2);
        });

        ry += gh;
      });

      y += item.cardH + cardGap;
    });

    if (galleryItems.length > 0) {
      const gx = outerPad;
      ctx.fillStyle = '#F7F8FA';
      ctx.fillRect(gx, y, cardW, gallerySectionH);
      ctx.strokeStyle = '#C8CDD5';
      ctx.lineWidth = 1;
      ctx.strokeRect(gx + 0.5, y + 0.5, cardW - 1, gallerySectionH - 1);

      const xInner = gx + cardPad;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = '700 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#181824';
      ctx.fillText(
        `PRODUCT PHOTOS · ${galleryItems.length} ${galleryItems.length === 1 ? 'IMAGE' : 'IMAGES'}`,
        xInner,
        y + galleryPad + 11
      );
      ctx.textAlign = 'right';
      ctx.font = '500 12px Inter, Arial, sans-serif';
      ctx.fillStyle = '#646882';
      ctx.fillText('Reference photos for manufacturing', xInner + tableW, y + galleryPad + 11);

      const rowWidthTotal =
        galleryItems.length === 1
          ? photoCardW
          : colsPerRow * photoCardW + (colsPerRow - 1) * galleryGap;
      const startX = xInner + Math.max(0, (tableW - rowWidthTotal) / 2);
      const gridTopY = y + galleryPad + galleryHeaderH;

      galleryItems.forEach((entry, i) => {
        const row = Math.floor(i / colsPerRow);
        const col = i % colsPerRow;
        const px = startX + col * (photoCardW + galleryGap);
        const py = gridTopY + row * (photoCardH + galleryGap);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px, py, photoCardW, photoCardH);
        ctx.strokeStyle = '#D1D5DB';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, photoCardW - 1, photoCardH - 1);

        drawContainImage(ctx, entry.img, px + 8, py + 8, photoCardW - 16, photoBoxH - 16);

        ctx.fillStyle = '#F3F4F6';
        ctx.fillRect(px + 1, py + photoBoxH, photoCardW - 2, galleryLabelH - 1);
        ctx.beginPath();
        ctx.moveTo(px, py + photoBoxH + 0.5);
        ctx.lineTo(px + photoCardW, py + photoBoxH + 0.5);
        ctx.strokeStyle = '#E5E7EB';
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '600 11px Inter, Arial, sans-serif';
        ctx.fillStyle = '#181824';
        const tag = entry.idx === 0 ? `${entry.sku} · Photo #1 (Main)` : `${entry.sku} · Photo #${entry.idx + 1}`;
        ctx.fillText(tag, px + photoCardW / 2, py + photoBoxH + galleryLabelH / 2);
      });
    }

    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create combined WhatsApp image'));
      }, 'image/png');
    });
  }

  async function copyPngBlobPromiseToClipboard(blobPromise) {
    if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') {
      return false;
    }
    try {
      // Pass Promise<Blob> directly so Chrome/Edge/Safari preserve user-activation during async image fetches
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blobPromise })]);
      return true;
    } catch {
      try {
        const blob = await blobPromise;
        if (!blob) return false;
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        return true;
      } catch {
        return false;
      }
    }
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---- Zero-Dependency PKZIP Builder (STORE method with CRC32, UTF-8 filenames) ----
  const ZIP_CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function zipCrc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = ZIP_CRC32_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function sanitizeZipFileName(name, fallback) {
    const cleaned = String(name || '')
      .replace(/[\\/:"*?<>|]+/g, '_')
      .replace(/\.{2,}/g, '.')
      .replace(/[^\w.-]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[_.-]+|[_.-]+$/g, '')
      .slice(0, 96);
    return cleaned || fallback || 'file';
  }

  function buildZipBlob(entries) {
    const encoder = new TextEncoder();
    const now = new Date();
    const dosTime = ((now.getHours() & 0x1F) << 11) | ((now.getMinutes() & 0x3F) << 5) | ((Math.floor(now.getSeconds() / 2)) & 0x1F);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7F) << 9) | (((now.getMonth() + 1) & 0x0F) << 5) | (now.getDate() & 0x1F);

    const localParts = [];
    const centralParts = [];
    let offset = 0;

    entries.forEach((entry) => {
      const nameBytes = encoder.encode(entry.name);
      const dataBytes = entry.bytes instanceof Uint8Array ? entry.bytes : new Uint8Array(entry.bytes);
      const crc = zipCrc32(dataBytes);
      const size = dataBytes.length;

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034B50, true); // Local file header signature
      lv.setUint16(4, 20, true);         // Version needed (2.0)
      lv.setUint16(6, 0x0800, true);     // UTF-8 filename flag
      lv.setUint16(8, 0, true);          // Method: 0 = STORE (no recompression)
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014B50, true); // Central directory header signature
      cv.setUint16(4, 20, true);         // Version made by
      cv.setUint16(6, 20, true);         // Version needed
      cv.setUint16(8, 0x0800, true);     // UTF-8 filename flag
      cv.setUint16(10, 0, true);         // Method: STORE
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + size;
    });

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true); // End of central directory signature
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  function guessImageExtension(mimeType, url) {
    const mime = String(mimeType || '').toLowerCase();
    if (mime.includes('webp')) return 'webp';
    if (mime.includes('png')) return 'png';
    if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
    if (mime.includes('gif')) return 'gif';
    const match = String(url || '').split('?')[0].match(/\.(webp|png|jpe?g|gif)$/i);
    if (match) {
      const ext = match[1].toLowerCase();
      return ext === 'jpeg' ? 'jpg' : ext;
    }
    return 'webp';
  }

  async function fetchImageBlobForBundle(url) {
    const clean = safeUrl(url);
    if (!clean) return null;
    try {
      const res = await fetch(clean, { mode: 'cors', credentials: 'omit' });
      if (res.ok) {
        const blob = await res.blob();
        if (blob && blob.size > 0) {
          const mime = blob.type || res.headers.get('content-type') || 'image/webp';
          return { blob, mime, ext: guessImageExtension(mime, clean) };
        }
      }
    } catch {
      // Fallback to canvas export below
    }
    const img = await loadCorsImage(clean);
    if (!img) return null;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width || 800;
      canvas.height = img.naturalHeight || img.height || 800;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/webp', 0.85);
      });
      if (blob && blob.size > 0) {
        return { blob, mime: blob.type || 'image/webp', ext: guessImageExtension(blob.type, clean) };
      }
      const pngBlob = await new Promise((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/png');
      });
      if (pngBlob && pngBlob.size > 0) {
        return { blob: pngBlob, mime: 'image/png', ext: 'png' };
      }
    } catch {
      return null;
    }
    return null;
  }

  async function buildWhatsappDispatchBundle(orders, msgText) {
    const sheetBlob = await renderOrdersSheetPngBlob(orders);
    const baseTag = orders.length === 1
      ? sanitizeZipFileName(orders[0].sku || 'order', 'order')
      : `velvetbox_${orders.length}_orders`;
    const sheetFileName = orders.length === 1
      ? `${baseTag}_order_sheet.png`
      : `${baseTag}_sheet.png`;
    const zipFileName = `${baseTag}_whatsapp_bundle.zip`;

    const imageTasks = [];
    expandOrdersToProductSheets(orders).forEach((o) => {
      const skuPart = sanitizeZipFileName(o.sku || 'item', 'item');
      getOrderImages(o).forEach((url, idx) => {
        imageTasks.push({ skuPart, url, idx });
      });
    });

    const fetchedResults = await Promise.all(
      imageTasks.map(async (task) => {
        const res = await fetchImageBlobForBundle(task.url);
        return res ? { ...task, ...res } : null;
      })
    );
    const productImages = fetchedResults.filter(Boolean);

    const zipEntries = [];
    const sheetBytes = new Uint8Array(await sheetBlob.arrayBuffer());
    zipEntries.push({
      name: `00_${sheetFileName}`,
      bytes: sheetBytes,
    });

    const productFiles = [];
    for (let i = 0; i < productImages.length; i++) {
      const item = productImages[i];
      const seq = String(i + 1).padStart(2, '0');
      const role = item.idx === 0 ? '1st' : `photo${item.idx + 1}`;
      const fname = sanitizeZipFileName(`${seq}_${item.skuPart}_${role}.${item.ext}`, `product_${seq}.${item.ext}`);
      const bytes = new Uint8Array(await item.blob.arrayBuffer());
      zipEntries.push({ name: fname, bytes });
      productFiles.push(new File([item.blob], fname, { type: item.mime || 'image/webp' }));
    }

    if (msgText) {
      zipEntries.push({
        name: 'order_details.txt',
        bytes: new TextEncoder().encode(msgText),
      });
    }

    const zipBlob = buildZipBlob(zipEntries);
    return {
      sheetBlob,
      sheetFileName,
      zipBlob,
      zipFileName,
      productFiles,
      expectedImagesCount: imageTasks.length,
      bundledImagesCount: productImages.length,
      missingImagesCount: Math.max(0, imageTasks.length - productImages.length),
    };
  }

  // ---- WhatsApp Dispatch & WebP Images Bundle ----
  function buildWhatsappOrderText(selectedOrders, karigarName) {
    const mfrs = [...new Set(selectedOrders.map((o) => o.manufacturer).filter(Boolean))];
    const targetName = karigarName || (mfrs.length === 1 ? mfrs[0] : 'Team');
    const expanded = expandOrdersToProductSheets(selectedOrders);
    const itemLines = expanded.map((o, idx) => {
      const items = Array.isArray(o.variants) ? o.variants : [];
      const breakdown = items.map((it) => `${it.color} (${it.size}: ${it.ordered} pcs)`).join(', ');
      const imgs = getOrderImages(o);
      const imgTag = imgs.length > 0 ? ` (${imgs.length} ${imgs.length === 1 ? 'photo' : 'photos'})` : '';
      return `${idx + 1}. ${o.sku} · ${o.product}${imgTag} — ${o.total_pcs} pcs (~${Number(o.total_weight).toFixed(1)} g)${breakdown ? `\n   ${breakdown}` : ''}`;
    });
    const totalImagesCount = expanded.reduce((s, o) => s + getOrderImages(o).length, 0);
    const grandPcs = expanded.reduce((s, o) => s + (Number(o.total_pcs) || 0), 0);
    const grandWt = expanded.reduce((s, o) => s + (Number(o.total_weight) || 0), 0);
    const attachLine = totalImagesCount > 0
      ? `Please find the Order Sheet & Product Photos (${totalImagesCount} ${totalImagesCount === 1 ? 'photo' : 'photos'}) from The Velvet Box:`
      : 'Please find the Order Sheet image from The Velvet Box:';
    return `Hello ${targetName},\n\n${attachLine}\n\n${itemLines.join('\n')}\n\nTotal: ${grandPcs} pcs · ~${grandWt.toFixed(1)} g (925 Sterling Silver)\nPlease confirm production timeline.`;
  }

  function renderWhatsappImagesBundle(selectedOrders) {
    if (!whatsappImagesBundleGrid || !whatsappImagesBundleCount) return;
    clearEl(whatsappImagesBundleGrid);
    const entries = [];
    expandOrdersToProductSheets(selectedOrders).forEach((o) => {
      getOrderImages(o).forEach((url, idx) => {
        entries.push({ sku: o.sku, product: o.product, url, index: idx });
      });
    });
    whatsappImagesBundleCount.textContent = `${entries.length} ${entries.length === 1 ? 'image' : 'images'}`;
    if (whatsappImagesBundleWrap) {
      whatsappImagesBundleWrap.hidden = false;
    }
    if (entries.length === 0) {
      const msg = document.createElement('span');
      msg.className = 'font-body text-body-sm text-on-surface-variant';
      msg.textContent = 'No product photos attached to the selected orders.';
      whatsappImagesBundleGrid.appendChild(msg);
      return;
    }
    entries.forEach((item) => {
      const chip = document.createElement('div');
      chip.className = 'relative w-16 h-16 rounded-sm overflow-hidden border border-border-subtle bg-thumb-placeholder shrink-0';
      chip.title = `${item.sku} · ${item.product}`;
      const img = document.createElement('img');
      img.src = item.url;
      img.alt = `${item.sku} photo ${item.index + 1}`;
      img.className = 'w-full h-full object-cover';
      chip.appendChild(img);

      const badge = document.createElement('span');
      badge.className = 'absolute bottom-0.5 left-0.5 px-1 py-0.5 rounded-sm bg-on-surface/85 text-surface font-mono text-[9px] leading-none font-semibold';
      badge.textContent = item.index === 0 ? '1st' : `#${item.index + 1}`;
      chip.appendChild(badge);
      whatsappImagesBundleGrid.appendChild(chip);
    });
  }

  function renderKarigarSelector() {
    if (!karigarSelectorGrid) return;
    clearEl(karigarSelectorGrid);
    manufacturersData.forEach((k) => {
      const isSelected = Boolean(selectedKarigar && selectedKarigar.id === k.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected
        ? 'text-left rounded-md bg-status-delivered-bg/60 border-2 border-whatsapp-green px-md py-sm flex items-center justify-between gap-sm transition-colors duration-state-change'
        : 'text-left rounded-md bg-surface border border-border-subtle px-md py-sm flex items-center justify-between gap-sm hover:bg-surface-hover transition-colors duration-state-change';

      const inner = document.createElement('div');
      inner.className = 'flex items-center gap-sm min-w-0';

      const initBadge = document.createElement('span');
      initBadge.className = `w-8 h-8 rounded-full ${isSelected ? 'bg-whatsapp-green text-surface' : 'bg-surface-muted text-on-surface'} font-title text-title-sm inline-flex items-center justify-center shrink-0`;
      initBadge.textContent = (k.name || 'K').charAt(0).toUpperCase();

      const meta = document.createElement('div');
      meta.className = 'flex flex-col min-w-0';
      const nameEl = document.createElement('span');
      nameEl.setAttribute('data-design-text-token', 'label-md');
      nameEl.className = 'font-label text-label-md text-on-surface truncate';
      nameEl.textContent = k.name;
      const phoneEl = document.createElement('span');
      phoneEl.setAttribute('data-design-text-token', 'label-sm');
      phoneEl.className = 'font-label text-label-sm text-on-surface-variant tabular-nums truncate';
      phoneEl.textContent = k.phone;
      meta.appendChild(nameEl);
      meta.appendChild(phoneEl);

      inner.appendChild(initBadge);
      inner.appendChild(meta);

      const checkIcon = createIconSpan(
        isSelected ? 'check_circle' : 'radio_button_unchecked',
        `text-[18px] ${isSelected ? 'text-whatsapp-green' : 'text-border-subtle'} shrink-0`
      );

      btn.appendChild(inner);
      btn.appendChild(checkIcon);
      btn.addEventListener('click', () => {
        selectedKarigar = k;
        if (selectedKarigarHint) {
          selectedKarigarHint.textContent = `Sending to ${k.name} (${k.phone})`;
          selectedKarigarHint.className = 'font-label text-label-sm text-whatsapp-green';
        }
        if (whatsappSheetMessage) {
          whatsappSheetMessage.value = buildWhatsappOrderText(currentWhatsappOrders, k.name);
        }
        renderKarigarSelector();
      });
      karigarSelectorGrid.appendChild(btn);
    });
  }

  // ---- Inline Dashboard & Deadline Alerts ----
  function renderDashboardAlerts() {
    if (!inlineDashAlertsList || !inlineDashAlertCountBadge) return;
    clearEl(inlineDashAlertsList);

    const alertItems = ordersData
      .map((order) => ({ order, state: getOrderDeadlineState(order) }))
      .filter((x) => x.state.isAlert)
      .sort((a, b) => {
        if (a.state.isExpired !== b.state.isExpired) return a.state.isExpired ? -1 : 1;
        return a.state.msRemaining - b.state.msRemaining;
      });

    inlineDashAlertCountBadge.textContent = `${alertItems.length} ${alertItems.length === 1 ? 'alert' : 'alerts'}`;
    inlineDashAlertCountBadge.className = alertItems.length > 0
      ? 'inline-flex items-center px-md py-xs rounded-pill bg-negative/10 text-negative font-label text-label-sm tabular-nums'
      : 'inline-flex items-center px-md py-xs rounded-pill bg-status-delivered-bg text-status-delivered-text font-label text-label-sm tabular-nums';

    if (alertItems.length === 0) {
      const calm = document.createElement('div');
      calm.className = 'rounded-md border border-dashed border-border-subtle bg-surface-computed px-lg py-md flex items-center gap-sm font-body text-body-sm text-on-surface-variant';
      calm.appendChild(createIconSpan('check_circle', 'text-[18px] text-positive shrink-0'));
      const txt = document.createElement('span');
      txt.textContent = 'All active orders are safely on schedule. No upcoming 2-day or 8-hour alerts.';
      calm.appendChild(txt);
      inlineDashAlertsList.appendChild(calm);
      return;
    }

    alertItems.forEach(({ order, state }) => {
      const card = document.createElement('div');
      card.className = `rounded-md border ${state.isExpired ? 'border-negative/30 bg-negative/5' : 'border-border-subtle bg-surface-computed'} px-lg py-md flex flex-wrap items-center justify-between gap-md`;

      const left = document.createElement('div');
      left.className = 'flex items-center gap-md min-w-0';
      const iconBox = document.createElement('span');
      iconBox.className = `w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 ${state.badgeCls}`;
      iconBox.appendChild(createIconSpan(state.isExpired ? 'error' : 'alarm', 'text-[18px]'));

      const info = document.createElement('div');
      info.className = 'flex flex-col gap-0.5 min-w-0';
      const top = document.createElement('div');
      top.className = 'flex flex-wrap items-center gap-sm';
      const sku = document.createElement('span');
      sku.className = 'font-title text-title-sm text-on-surface tabular-nums';
      sku.textContent = order.sku;
      const prod = document.createElement('span');
      prod.className = 'font-body text-body-md text-on-surface truncate';
      prod.textContent = order.product;
      const tag = document.createElement('span');
      tag.className = `inline-flex items-center px-sm py-0.5 rounded-pill font-label text-label-sm whitespace-nowrap ${state.badgeCls}`;
      tag.textContent = state.label;
      top.appendChild(sku);
      top.appendChild(prod);
      top.appendChild(tag);

      const sub = document.createElement('span');
      sub.className = 'font-label text-label-sm text-on-surface-variant truncate';
      sub.textContent = `${order.manufacturer} · ${state.detail}`;
      info.appendChild(top);
      info.appendChild(sub);

      left.appendChild(iconBox);
      left.appendChild(info);

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'inline-flex items-center gap-xs px-lg py-xs rounded-full bg-surface border border-border-subtle text-on-surface font-label text-label-sm hover:border-primary hover:text-primary transition-colors shrink-0';
      openBtn.textContent = 'Open order';
      openBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = order.sku || '';
        switchToOrders('all', false);
        openDeliveryModal(order);
      });

      card.appendChild(left);
      card.appendChild(openBtn);
      inlineDashAlertsList.appendChild(card);
    });
  }

  function renderInlineDashboard() {
    const pending = ordersData.filter((o) => o.status === 'Pending');
    const ordered = ordersData.filter((o) => o.status === 'Ordered');
    const partial = ordersData.filter((o) => o.status === 'Partial Delivered');
    const openOrders = ordersData.filter((o) => o.status !== 'Full Delivered');

    const pendingPcs = pending.reduce((s, o) => s + (Number(o.total_pcs) || 0), 0);
    const orderedPcs = ordered.reduce((s, o) => s + (Number(o.total_pcs) || 0), 0);
    const orderedWt = ordered.reduce((s, o) => s + (Number(o.total_weight) || 0), 0);
    const partialDelPcs = partial.reduce((s, o) => s + (Number(o.delivered_pcs) || 0), 0);
    const partialTotPcs = partial.reduce((s, o) => s + (Number(o.total_pcs) || 0), 0);
    const totalWt = ordersData.reduce((s, o) => s + (Number(o.total_weight) || 0), 0);
    const openWt = openOrders.reduce((s, o) => s + (Number(o.total_weight) || 0), 0);
    const totalPcs = ordersData.reduce((s, o) => s + (Number(o.total_pcs) || 0), 0);

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setText('inlineDashPendingCount', String(pending.length));
    setText('inlineDashPendingSub', `${pendingPcs} pcs awaiting WhatsApp`);
    setText('inlineDashOrderedCount', String(ordered.length));
    setText('inlineDashOrderedSub', `${orderedPcs} pcs · ${orderedWt.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} g`);
    setText('inlineDashPartialCount', String(partial.length));
    setText('inlineDashPartialSub', `${partialDelPcs} / ${partialTotPcs} pcs delivered`);
    setText('inlineDashTotalWeight', `${totalWt.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} g`);
    setText('inlineDashTotalWeightSub', `${openWt.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} g open · ${totalPcs} pcs`);

    renderDashboardAlerts();

    const recentEl = document.getElementById('inlineDashRecentOrders');
    if (recentEl) {
      clearEl(recentEl);
      ordersData.slice(0, 4).forEach((o) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full text-left rounded-md bg-surface border border-divider/80 shadow-[0_2px_10px_rgba(30,20,60,0.04)] px-lg py-md flex items-center justify-between gap-md hover:bg-surface-hover transition-colors duration-state-change';

        const left = document.createElement('div');
        left.className = 'flex flex-col gap-xs min-w-0';
        const top = document.createElement('div');
        top.className = 'flex items-center gap-sm';
        const sku = document.createElement('span');
        sku.setAttribute('data-design-text-token', 'title-sm');
        sku.className = 'font-title text-title-sm text-on-surface tabular-nums';
        sku.textContent = o.sku;
        const prod = document.createElement('span');
        prod.setAttribute('data-design-text-token', 'body-md');
        prod.className = 'font-body text-body-md text-on-surface truncate';
        prod.textContent = o.product;
        top.appendChild(sku);
        top.appendChild(prod);
        const sub = document.createElement('span');
        sub.setAttribute('data-design-text-token', 'label-md');
        sub.className = 'font-label text-label-md text-on-surface-variant truncate';
        sub.textContent = `${o.manufacturer} · ${o.total_pcs} pcs`;
        left.appendChild(top);
        left.appendChild(sub);

        const badge = document.createElement('span');
        badge.setAttribute('role', 'status');
        badge.className = `inline-flex items-center px-md py-xs rounded-pill ${STATUS_BADGE_MAP[o.status] || STATUS_BADGE_MAP.Ordered} whitespace-nowrap shrink-0`;
        const bText = document.createElement('span');
        bText.setAttribute('data-design-text-token', 'label-sm');
        bText.className = 'font-label text-label-sm';
        bText.textContent = o.status;
        badge.appendChild(bText);

        btn.appendChild(left);
        btn.appendChild(badge);
        btn.addEventListener('click', () => switchToOrders(o.status, false));
        recentEl.appendChild(btn);
      });
    }

    const batchesEl = document.getElementById('inlineDashRecentBatches');
    if (batchesEl) {
      const icons = ['inventory_2', 'diamond', 'scale', 'check_circle'];
      clearEl(batchesEl);
      ordersData.slice(0, 4).forEach((o, idx) => {
        const row = document.createElement('div');
        row.className = 'rounded-md bg-surface border border-divider/80 shadow-[0_2px_10px_rgba(30,20,60,0.04)] px-lg py-md flex items-center justify-between gap-md hover:bg-surface-hover transition-colors duration-state-change';

        const left = document.createElement('div');
        left.className = 'flex items-center gap-md min-w-0';
        const iconWrap = document.createElement('span');
        iconWrap.className = 'w-9 h-9 rounded-sm bg-status-delivered-bg text-positive inline-flex items-center justify-center shrink-0';
        iconWrap.setAttribute('aria-hidden', 'true');
        iconWrap.appendChild(createIconSpan(icons[idx % icons.length], 'text-[18px]'));

        const info = document.createElement('div');
        info.className = 'flex flex-col gap-xs min-w-0';
        const prod = document.createElement('span');
        prod.setAttribute('data-design-text-token', 'title-sm');
        prod.className = 'font-title text-title-sm text-on-surface truncate';
        prod.textContent = o.product;
        const sub = document.createElement('span');
        sub.setAttribute('data-design-text-token', 'label-md');
        sub.className = 'font-label text-label-md text-on-surface-variant truncate';
        sub.textContent = `${o.total_pcs} pcs · ${o.manufacturer}`;
        info.appendChild(prod);
        info.appendChild(sub);
        left.appendChild(iconWrap);
        left.appendChild(info);

        const wt = document.createElement('span');
        wt.setAttribute('data-design-text-token', 'title-sm');
        wt.className = 'font-title text-title-sm text-positive tabular-nums shrink-0';
        wt.textContent = `${Number(o.total_weight).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} g`;

        row.appendChild(left);
        row.appendChild(wt);
        batchesEl.appendChild(row);
      });
    }
  }

  // ---- Manufacturers (Karigar Hub) + Trust & Time Management Score ----
  function syncManufacturerSelects() {
    if (manufacturerFilter) {
      const prev = manufacturerFilter.value || 'all';
      clearEl(manufacturerFilter);
      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = 'All manufacturers';
      manufacturerFilter.appendChild(allOpt);
      manufacturersData.forEach((k) => {
        const opt = document.createElement('option');
        opt.value = k.name;
        opt.textContent = k.name;
        manufacturerFilter.appendChild(opt);
      });
      if ([...manufacturerFilter.options].some((o) => o.value === prev)) {
        manufacturerFilter.value = prev;
      }
    }
    if (modalManufacturer) {
      const prevModal = modalManufacturer.value;
      clearEl(modalManufacturer);
      manufacturersData.forEach((k) => {
        const opt = document.createElement('option');
        opt.value = k.name;
        opt.textContent = k.name;
        modalManufacturer.appendChild(opt);
      });
      if ([...modalManufacturer.options].some((o) => o.value === prevModal)) {
        modalManufacturer.value = prevModal;
      }
    }
  }

  function openManufacturerModal(mfr) {
    editingManufacturerId = mfr ? mfr.id : null;
    if (mfr) {
      if (manufacturerDialogTitle) manufacturerDialogTitle.textContent = 'Edit manufacturer profile';
      if (mfrNameInput) mfrNameInput.value = mfr.name || '';
      if (mfrPhoneInput) mfrPhoneInput.value = mfr.phone || '';
      if (mfrLocationInput) mfrLocationInput.value = mfr.location || '';
      if (mfrSpecialtyInput) mfrSpecialtyInput.value = mfr.specialty || '';
    } else {
      if (manufacturerDialogTitle) manufacturerDialogTitle.textContent = 'Add manufacturer';
      if (mfrNameInput) mfrNameInput.value = '';
      if (mfrPhoneInput) mfrPhoneInput.value = '';
      if (mfrLocationInput) mfrLocationInput.value = '';
      if (mfrSpecialtyInput) mfrSpecialtyInput.value = '';
    }
    if (manufacturerDialog) manufacturerDialog.showModal();
  }

  function openManufacturerHistoryModal(mfr) {
    if (!mfrHistoryDialog || !mfr) return;
    const stats = computeManufacturerStats(mfr.name);
    if (mfrHistoryDialogTitle) mfrHistoryDialogTitle.textContent = mfr.name;
    if (mfrHistorySubtitle) {
      mfrHistorySubtitle.textContent = [mfr.phone, mfr.location].filter(Boolean).join(' · ');
    }
    if (mfrHistoryScoreSummary) {
      clearEl(mfrHistoryScoreSummary);
      mfrHistoryScoreSummary.appendChild(mkSummaryCard('Trust rating', `${stats.trustRating} ★`, 'Out of 5.0', 'text-on-surface'));
      mfrHistoryScoreSummary.appendChild(
        mkSummaryCard(
          'Time mgmt',
          `${stats.timeScore}%`,
          stats.expired > 0 ? `${stats.expired} expired` : 'On schedule',
          stats.timeScore >= 80 ? 'text-positive' : stats.timeScore >= 55 ? 'text-status-partial-text' : 'text-negative'
        )
      );
      mfrHistoryScoreSummary.appendChild(mkSummaryCard('On-time', String(stats.onTime), `of ${stats.total} orders`, 'text-positive'));
      mfrHistoryScoreSummary.appendChild(
        mkSummaryCard(
          'Expired / Alerts',
          `${stats.expired} / ${stats.alerts}`,
          'Overdue / upcoming',
          stats.expired > 0 ? 'text-negative' : 'text-on-surface'
        )
      );
    }

    if (mfrHistoryOrderList) {
      clearEl(mfrHistoryOrderList);
      if (stats.orders.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'rounded-md border border-dashed border-border-subtle bg-surface-computed p-xl text-center font-body text-body-sm text-on-surface-variant';
        empty.textContent = 'No orders assigned to this manufacturer yet.';
        mfrHistoryOrderList.appendChild(empty);
      } else {
        stats.orders.forEach((o) => {
          const dState = getOrderDeadlineState(o);
          const item = document.createElement('div');
          item.className = 'rounded-md border border-divider bg-surface-computed px-lg py-md flex flex-wrap items-center justify-between gap-sm';
          const left = document.createElement('div');
          left.className = 'flex flex-col gap-0.5 min-w-0';
          const top = document.createElement('div');
          top.className = 'flex flex-wrap items-center gap-sm';
          const sku = document.createElement('span');
          sku.className = 'font-title text-title-sm text-on-surface tabular-nums';
          sku.textContent = o.sku;
          const prod = document.createElement('span');
          prod.className = 'font-body text-body-sm text-on-surface truncate';
          prod.textContent = o.product;
          const stBadge = document.createElement('span');
          stBadge.className = `inline-flex items-center px-sm py-0.5 rounded-pill font-label text-label-sm ${STATUS_BADGE_MAP[o.status] || STATUS_BADGE_MAP.Ordered}`;
          stBadge.textContent = o.status;
          top.appendChild(sku);
          top.appendChild(prod);
          top.appendChild(stBadge);

          const sub = document.createElement('span');
          sub.className = 'font-label text-label-sm text-on-surface-variant tabular-nums';
          sub.textContent = `${o.total_pcs} pcs · Ordered ${formatDisplayDate(o.order_date)}${o.deadline_date ? ` · Due ${formatDisplayDate(o.deadline_date)}` : ''}`;
          left.appendChild(top);
          left.appendChild(sub);

          item.appendChild(left);
          if (dState.state !== 'none' && dState.label) {
            const dl = document.createElement('span');
            dl.className = `inline-flex items-center px-sm py-0.5 rounded-pill font-label text-label-sm whitespace-nowrap ${dState.badgeCls}`;
            dl.textContent = dState.label;
            item.appendChild(dl);
          }
          mfrHistoryOrderList.appendChild(item);
        });
      }
    }

    mfrHistoryDialog.showModal();
  }

  function renderManufacturersList() {
    if (!manufacturersList) return;
    clearEl(manufacturersList);
    manufacturersData.forEach((k) => {
      const stats = computeManufacturerStats(k.name);
      const row = document.createElement('div');
      row.className = 'mfr-card rounded-md bg-surface border border-divider/80 shadow-[0_2px_12px_rgba(30,20,60,0.04)] px-xl py-lg flex flex-wrap items-center justify-between gap-lg hover:bg-surface-hover transition-colors duration-state-change';

      const info = document.createElement('div');
      info.className = 'flex flex-col gap-xs min-w-[240px] flex-1';
      const nameRow = document.createElement('div');
      nameRow.className = 'flex flex-wrap items-center gap-sm';
      const nameEl = document.createElement('span');
      nameEl.setAttribute('data-design-text-token', 'title-sm');
      nameEl.className = 'font-title text-title-sm text-on-surface';
      nameEl.textContent = k.name;

      const trustBadge = document.createElement('span');
      trustBadge.className = 'inline-flex items-center px-sm py-0.5 rounded-pill bg-status-partial-bg text-status-partial-text font-label text-label-sm tabular-nums';
      trustBadge.textContent = `${stats.trustRating} ★ Trust`;

      const scoreBadge = document.createElement('span');
      const scoreCls = stats.timeScore >= 80
        ? 'bg-status-delivered-bg text-status-delivered-text'
        : stats.timeScore >= 55
          ? 'bg-status-partial-bg text-status-partial-text'
          : 'bg-negative/10 text-negative';
      scoreBadge.className = `inline-flex items-center px-sm py-0.5 rounded-pill font-label text-label-sm tabular-nums ${scoreCls}`;
      scoreBadge.textContent = `${stats.timeScore}% Time Mgmt`;

      nameRow.appendChild(nameEl);
      nameRow.appendChild(trustBadge);
      nameRow.appendChild(scoreBadge);

      if (stats.expired > 0) {
        const expBadge = document.createElement('span');
        expBadge.className = 'inline-flex items-center px-sm py-0.5 rounded-pill bg-negative/10 text-negative font-label text-label-sm tabular-nums';
        expBadge.textContent = `${stats.expired} expired`;
        nameRow.appendChild(expBadge);
      }

      const metaRow = document.createElement('div');
      metaRow.className = 'flex flex-wrap items-center gap-md';
      const phoneEl = document.createElement('span');
      phoneEl.setAttribute('data-design-text-token', 'mono-sm');
      phoneEl.className = 'font-mono text-mono-sm text-on-surface-variant tabular-nums';
      phoneEl.textContent = k.phone;
      metaRow.appendChild(phoneEl);
      if (k.location) {
        const locWrap = document.createElement('span');
        locWrap.className = 'inline-flex items-center gap-xs font-label text-label-sm text-on-surface-variant';
        locWrap.appendChild(createIconSpan('location_on', 'text-[14px] text-primary'));
        const locText = document.createElement('span');
        locText.textContent = k.location;
        locWrap.appendChild(locText);
        metaRow.appendChild(locWrap);
      }

      const specEl = document.createElement('p');
      specEl.setAttribute('data-design-text-token', 'body-sm');
      specEl.className = 'font-body text-body-sm text-on-surface-variant';
      specEl.textContent = k.specialty || '925 Sterling Silver manufacturer';

      info.appendChild(nameRow);
      info.appendChild(metaRow);
      info.appendChild(specEl);

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-sm shrink-0';

      const recordBtn = document.createElement('button');
      recordBtn.type = 'button';
      recordBtn.className = 'inline-flex items-center gap-xs px-md py-xs rounded-full bg-surface-muted text-on-surface font-label text-label-sm hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
      recordBtn.appendChild(createIconSpan('history', 'text-[15px]'));
      const recLabel = document.createElement('span');
      recLabel.textContent = `Record (${stats.total})`;
      recordBtn.appendChild(recLabel);
      recordBtn.addEventListener('click', () => openManufacturerHistoryModal(k));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
      editBtn.setAttribute('aria-label', `Edit ${k.name}`);
      editBtn.appendChild(createIconSpan('edit', 'text-[16px]'));
      editBtn.addEventListener('click', () => openManufacturerModal(k));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-negative/10 hover:text-negative transition-colors duration-state-change';
      delBtn.setAttribute('aria-label', `Delete ${k.name}`);
      delBtn.appendChild(createIconSpan('delete', 'text-[16px]'));
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDeleteConfirmPopover(delBtn, `Remove ${k.name}?`, async () => {
          try {
            await apiFetch(`/api/manufacturers/${encodeURIComponent(k.id)}`, { method: 'DELETE' });
            await refreshManufacturers();
            showToast(`Removed ${k.name}`);
          } catch (err) {
            showToast(err.message || 'Could not remove manufacturer');
          }
        });
      });

      actions.appendChild(recordBtn);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      manufacturersList.appendChild(row);
    });
  }

  // ---- Navigation ----
  const activeNavClass = 'px-lg py-sm rounded-pill bg-nav-hover text-primary-hover font-semibold whitespace-nowrap transition-colors duration-state-change cursor-pointer';
  const inactiveNavClass = 'px-lg py-sm rounded-pill text-on-surface-variant hover:bg-nav-hover whitespace-nowrap transition-colors duration-state-change cursor-pointer';

  function setActiveNav(target) {
    [navDashboardLink, navOrdersLink, navManufacturersLink].forEach((link) => {
      if (!link) return;
      if (link === target) {
        link.className = activeNavClass;
        link.setAttribute('aria-current', 'page');
      } else {
        link.className = inactiveNavClass;
        link.removeAttribute('aria-current');
      }
    });
  }

  function hideAllViews() {
    if (ordersView) ordersView.classList.add('hidden');
    if (dashboardView) {
      dashboardView.classList.add('hidden');
      dashboardView.classList.remove('flex');
    }
    if (manufacturersView) {
      manufacturersView.classList.add('hidden');
      manufacturersView.classList.remove('flex');
    }
  }

  function switchToDashboard() {
    openMakingOrderMenu();
    renderInlineDashboard();
    hideAllViews();
    if (dashboardView) {
      dashboardView.classList.remove('hidden');
      dashboardView.classList.add('flex');
    }
    setActiveNav(navDashboardLink);
  }

  function switchToOrders(statusFilter, openNew) {
    openMakingOrderMenu();
    hideAllViews();
    if (ordersView) ordersView.classList.remove('hidden');
    setActiveNav(navOrdersLink);
    if (statusFilter) {
      activeStatus = statusFilter;
      if (statusFilterEl) {
        const matchOpt = Array.from(statusFilterEl.options).find(
          (o) => o.value.toLowerCase() === statusFilter.toLowerCase()
        );
        if (matchOpt) {
          activeStatus = matchOpt.value;
          statusFilterEl.value = matchOpt.value;
        }
      }
      renderOrdersList();
    }
    if (openNew) openNewOrderModal();
  }

  function switchToManufacturers() {
    openMakingOrderMenu();
    renderManufacturersList();
    hideAllViews();
    if (manufacturersView) {
      manufacturersView.classList.remove('hidden');
      manufacturersView.classList.add('flex');
    }
    setActiveNav(navManufacturersLink);
  }

  // ---- Settings Hub ↔ Team Access Modal (Edit, Deactivate, Delete & Password Eye preserved) ----
  function resetUserForm() {
    editingUserId = null;
    pendingUserPhotoUrl = '';
    if (createUserFormTitle) createUserFormTitle.textContent = 'Create Employee Profile';
    if (createUserSubmitIcon) createUserSubmitIcon.textContent = 'person_add';
    if (createUserSubmitLabel) createUserSubmitLabel.textContent = 'Create User Profile';
    if (userEditCancelBtn) userEditCancelBtn.hidden = true;
    if (userPasswordHint) userPasswordHint.hidden = true;
    if (userNameInput) userNameInput.value = '';
    if (userEmailInput) userEmailInput.value = '';
    if (userPasswordInput) {
      userPasswordInput.value = '';
      userPasswordInput.placeholder = 'Create password';
      userPasswordInput.required = true;
      userPasswordInput.type = 'password';
    }
    if (userPasswordToggleBtn) {
      userPasswordToggleBtn.setAttribute('aria-label', 'Show password');
      const icon = userPasswordToggleBtn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = 'visibility';
    }
    if (userPhotoPreview) {
      userPhotoPreview.removeAttribute('src');
      userPhotoPreview.hidden = true;
    }
    if (userPhotoInitial) {
      userPhotoInitial.textContent = 'E';
      userPhotoInitial.hidden = false;
    }
    if (userPhotoInput) userPhotoInput.value = '';
  }

  function startEditUser(u) {
    editingUserId = u.id;
    pendingUserPhotoUrl = safeUrl(u.photo_url || '');
    if (createUserFormTitle) createUserFormTitle.textContent = `Edit Profile · ${u.name}`;
    if (createUserSubmitIcon) createUserSubmitIcon.textContent = 'save';
    if (createUserSubmitLabel) createUserSubmitLabel.textContent = 'Save Changes';
    if (userEditCancelBtn) userEditCancelBtn.hidden = false;
    if (userPasswordHint) userPasswordHint.hidden = false;
    if (userNameInput) userNameInput.value = u.name || '';
    if (userEmailInput) userEmailInput.value = u.email || '';
    if (userPasswordInput) {
      userPasswordInput.value = '';
      userPasswordInput.placeholder = 'New password (optional)';
      userPasswordInput.required = false;
    }
    if (pendingUserPhotoUrl && userPhotoPreview && userPhotoInitial) {
      userPhotoPreview.src = pendingUserPhotoUrl;
      userPhotoPreview.hidden = false;
      userPhotoInitial.hidden = true;
    } else {
      if (userPhotoPreview) {
        userPhotoPreview.removeAttribute('src');
        userPhotoPreview.hidden = true;
      }
      if (userPhotoInitial) {
        userPhotoInitial.textContent = (u.name || 'E').trim().charAt(0).toUpperCase() || 'E';
        userPhotoInitial.hidden = false;
      }
    }
    if (createUserForm && createUserForm.scrollIntoView) {
      createUserForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (userNameInput) userNameInput.focus();
  }

  function bindPasswordToggle(btn, input) {
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      const icon = btn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = show ? 'visibility_off' : 'visibility';
    });
  }

  function renderUsersList() {
    const countLabel = `${usersData.length} ${usersData.length === 1 ? 'user' : 'users'}`;
    if (usersCountBadge) usersCountBadge.textContent = countLabel;
    if (hubUsersCountBadge) hubUsersCountBadge.textContent = countLabel;
    if (!usersListEl) return;
    clearEl(usersListEl);

    usersData.forEach((u) => {
      const isLogged = Boolean(currentUser && currentUser.email.toLowerCase() === u.email.toLowerCase());
      const isActive = u.is_active !== false;
      const row = document.createElement('div');
      row.className = `rounded-md border border-divider bg-surface px-lg py-md flex flex-wrap items-center justify-between gap-md${isActive ? '' : ' opacity-75'}`;

      const left = document.createElement('div');
      left.className = 'flex items-center gap-md min-w-0';
      const av = document.createElement('div');
      av.className = 'w-10 h-10 rounded-full bg-nav-hover text-primary font-title text-title-sm inline-flex items-center justify-center overflow-hidden shrink-0';
      renderAvatarInto(av, u);

      const meta = document.createElement('div');
      meta.className = 'flex flex-col min-w-0';
      const nameLine = document.createElement('div');
      nameLine.className = 'flex flex-wrap items-center gap-sm';
      const nSpan = document.createElement('span');
      nSpan.className = 'font-title text-title-sm text-on-surface truncate';
      nSpan.textContent = u.name;
      nameLine.appendChild(nSpan);
      if (isLogged) {
        const badge = document.createElement('span');
        badge.className = 'inline-flex items-center px-sm py-0.5 rounded-pill bg-status-delivered-bg text-status-delivered-text font-label text-label-sm';
        badge.textContent = 'Active';
        nameLine.appendChild(badge);
      } else if (!isActive) {
        const offBadge = document.createElement('span');
        offBadge.className = 'inline-flex items-center px-sm py-0.5 rounded-pill bg-status-pending-bg text-status-pending-text font-label text-label-sm';
        offBadge.textContent = 'Deactivated';
        nameLine.appendChild(offBadge);
      }
      const eSpan = document.createElement('span');
      eSpan.className = 'font-body text-body-sm text-on-surface-variant truncate';
      eSpan.textContent = u.email;
      meta.appendChild(nameLine);
      meta.appendChild(eSpan);
      left.appendChild(av);
      left.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'flex flex-wrap items-center gap-xs shrink-0';
      if (!isLogged && isActive) {
        const switchBtn = document.createElement('button');
        switchBtn.type = 'button';
        switchBtn.className = 'px-md py-xs rounded-full bg-surface-muted text-on-surface font-label text-label-sm hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
        switchBtn.textContent = 'Login';
        switchBtn.addEventListener('click', () => {
          switchSettingsTab('login');
          if (loginEmailInput) loginEmailInput.value = u.email;
          if (loginPasswordInput) {
            loginPasswordInput.value = '';
            loginPasswordInput.focus();
          }
        });
        actions.appendChild(switchBtn);
      }

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary transition-colors duration-state-change';
      editBtn.setAttribute('aria-label', `Edit ${u.name}`);
      editBtn.title = `Edit ${u.name}`;
      editBtn.appendChild(createIconSpan('edit', 'text-[16px]'));
      editBtn.addEventListener('click', () => startEditUser(u));
      actions.appendChild(editBtn);

      if (!isLogged) {
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = isActive
          ? 'px-md py-xs rounded-full bg-surface-muted text-on-surface-variant font-label text-label-sm hover:bg-status-pending-bg hover:text-status-pending-text transition-colors duration-state-change'
          : 'px-md py-xs rounded-full bg-status-delivered-bg text-status-delivered-text font-label text-label-sm hover:opacity-90 transition-colors duration-state-change';
        toggleBtn.textContent = isActive ? 'Deactivate' : 'Activate';
        toggleBtn.addEventListener('click', async () => {
          try {
            await apiFetch(`/api/users/${encodeURIComponent(u.id)}`, {
              method: 'PATCH',
              body: { is_active: !isActive },
            });
            await refreshUsers();
            showToast(`${u.name} ${!isActive ? 'activated' : 'deactivated'}`);
          } catch (err) {
            showToast(err.message || 'Could not update user status');
          }
        });
        actions.appendChild(toggleBtn);
      }

      if (usersData.length > 1) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-negative/10 hover:text-negative transition-colors duration-state-change';
        delBtn.setAttribute('aria-label', `Remove ${u.name}`);
        delBtn.title = `Delete ${u.name}`;
        delBtn.appendChild(createIconSpan('delete', 'text-[16px]'));
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openDeleteConfirmPopover(delBtn, `Delete ${u.name}?`, async () => {
            try {
              await apiFetch(`/api/users/${encodeURIComponent(u.id)}`, { method: 'DELETE' });
              if (editingUserId === u.id) resetUserForm();
              await refreshUsers();
              showToast(`Removed user ${u.name}`);
              if (currentUser && currentUser.id === u.id) {
                await handleSignOut('hero');
              }
            } catch (err) {
              showToast(err.message || 'Could not remove user');
            }
          });
        });
        actions.appendChild(delBtn);
      }

      row.appendChild(left);
      row.appendChild(actions);
      usersListEl.appendChild(row);
    });
  }

  function renderActivityLog() {
    if (!activityLogList) return;
    if (activityCountBadge) {
      activityCountBadge.textContent = `${activityData.length} ${activityData.length === 1 ? 'event' : 'events'}`;
    }
    clearEl(activityLogList);
    if (activityData.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'rounded-md border border-divider bg-surface-computed p-xl text-center font-body text-body-sm text-on-surface-variant';
      empty.textContent = 'No user activity recorded yet. Create, edit, or dispatch an order to see it logged with user name, date, and time.';
      activityLogList.appendChild(empty);
      return;
    }

    activityData.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'rounded-md border border-divider bg-surface px-lg py-md flex flex-wrap items-center justify-between gap-md';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-md min-w-0';
      const av = document.createElement('div');
      av.className = 'w-9 h-9 rounded-full bg-nav-hover text-primary font-title text-title-sm inline-flex items-center justify-center overflow-hidden shrink-0';
      renderAvatarInto(av, { name: item.user_name, photo_url: item.user_photo });

      const info = document.createElement('div');
      info.className = 'flex flex-col gap-0.5 min-w-0';
      const top = document.createElement('div');
      top.className = 'flex flex-wrap items-center gap-sm';
      const uName = document.createElement('span');
      uName.className = 'font-title text-title-sm text-on-surface';
      uName.textContent = item.user_name;
      const badge = document.createElement('span');
      badge.className = 'inline-flex items-center px-sm py-0.5 rounded-pill bg-surface-muted text-on-surface font-label text-label-sm';
      badge.textContent = item.action_type;
      top.appendChild(uName);
      top.appendChild(badge);

      const desc = document.createElement('span');
      desc.className = 'font-body text-body-sm text-on-surface-variant';
      desc.textContent = item.details;

      info.appendChild(top);
      info.appendChild(desc);
      left.appendChild(av);
      left.appendChild(info);

      const right = document.createElement('div');
      right.className = 'flex flex-col items-end font-label text-label-sm text-on-surface-variant tabular-nums shrink-0';
      const dEl = document.createElement('span');
      dEl.className = 'text-on-surface font-medium';
      dEl.textContent = item.date_str;
      const tEl = document.createElement('span');
      tEl.textContent = item.time_str;
      right.appendChild(dEl);
      right.appendChild(tEl);

      card.appendChild(left);
      card.appendChild(right);
      activityLogList.appendChild(card);
    });
  }

  function showSettingsHub() {
    if (settingsHubView) settingsHubView.hidden = false;
    if (settingsTeamAccessView) settingsTeamAccessView.hidden = true;
    if (settingsBackToHubBtn) settingsBackToHubBtn.hidden = true;
    if (settingsDialogTitle) settingsDialogTitle.textContent = 'Settings';
    if (settingsDialogSubtitle) settingsDialogSubtitle.textContent = 'Manage workspace preferences, team access, and account controls';
    refreshUsers().catch(() => {});
  }

  function openTeamAccessSection(tabName) {
    if (settingsHubView) settingsHubView.hidden = true;
    if (settingsTeamAccessView) settingsTeamAccessView.hidden = false;
    if (settingsBackToHubBtn) settingsBackToHubBtn.hidden = false;
    if (settingsDialogTitle) settingsDialogTitle.textContent = 'Team Access';
    if (settingsDialogSubtitle) settingsDialogSubtitle.textContent = 'Create employee profiles, sign in with email & password, and track all user activity';
    switchSettingsTab(tabName || 'users');
  }

  function switchSettingsTab(tabName) {
    settingsTabBtns.forEach((btn) => {
      const isActive = btn.dataset.settingsTab === tabName;
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.className = isActive
        ? 'settings-tab-btn px-lg py-sm rounded-full bg-on-surface text-surface font-label text-label-md transition-colors duration-state-change'
        : 'settings-tab-btn px-lg py-sm rounded-full bg-surface-muted text-on-surface-variant font-label text-label-md hover:bg-surface-hover transition-colors duration-state-change';
    });
    if (settingsPanelUsers) settingsPanelUsers.hidden = tabName !== 'users';
    if (settingsPanelLogin) settingsPanelLogin.hidden = tabName !== 'login';
    if (settingsPanelActivity) settingsPanelActivity.hidden = tabName !== 'activity';
    if (tabName === 'users') refreshUsers().catch(() => {});
    if (tabName === 'login') renderActiveUserHeader();
    if (tabName === 'activity') refreshActivity().catch(() => {});
  }

  function openSettingsModal(initialMode) {
    closeProfileDropdown();
    if (!initialMode || initialMode === 'hub') {
      showSettingsHub();
    } else {
      openTeamAccessSection(initialMode);
    }
    if (settingsDialog) settingsDialog.showModal();
  }

  // ---- Login Gate & Session Control ----
  function goToGateStep(step) {
    ['hero', 'form', 'fail', 'welcome'].forEach((s) => {
      const el = document.getElementById(`login-view-${s}`);
      if (el) el.hidden = s !== step;
    });
    if (step === 'form') {
      setTimeout(() => {
        if (gateEmailInput) gateEmailInput.focus();
      }, 50);
    }
  }

  function openLoginGate(step) {
    closeProfileDropdown();
    closeDeleteConfirmPopover();
    if (ambientLayer) ambientLayer.classList.remove('login-nodes-fallen');
    if (loginGate) loginGate.hidden = false;
    if (appShell) appShell.hidden = true;
    goToGateStep(step || 'hero');
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function closeLoginGate() {
    if (loginGate) loginGate.hidden = true;
    if (appShell) appShell.hidden = false;
  }

  async function handleSignOut(startStep) {
    closeProfileDropdown();
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local UI state even if session already expired
    }
    currentUser = null;
    ordersData = [];
    usersData = [];
    activityData = [];
    selectedOrderIds.clear();
    renderActiveUserHeader();
    if (settingsDialog && settingsDialog.open) settingsDialog.close();
    openLoginGate(startStep || 'hero');
    showToast('Signed out');
  }

  async function handleGateSignIn() {
    const email = (gateEmailInput ? gateEmailInput.value : '').trim();
    const password = gatePasswordInput ? gatePasswordInput.value : '';
    if (!email || !password) {
      if (ambientLayer) ambientLayer.classList.add('login-nodes-fallen');
      goToGateStep('fail');
      return;
    }

    if (gateSubmitBtn) gateSubmitBtn.disabled = true;
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      currentUser = res.user;
      if (gateEmailInput) gateEmailInput.value = '';
      if (gatePasswordInput) gatePasswordInput.value = '';
      const roleLabel = currentUser.role === 'Admin' ? 'Admin' : 'Employee';
      if (gateWelcomeTitle) gateWelcomeTitle.textContent = `Welcome, ${currentUser.name}`;
      if (gateWelcomeSubtitle) {
        gateWelcomeSubtitle.textContent = `Signed in as ${roleLabel}. Your jewellery orders, karigar sheets, and delivery history are ready.`;
      }
      await hydrateWorkspace();
      showToast(`Signed in as ${currentUser.name}`);
      closeLoginGate();
      switchToDashboard();
    } catch (err) {
      if (ambientLayer) ambientLayer.classList.add('login-nodes-fallen');
      goToGateStep('fail');
      if (err && err.status === 403 && err.message) {
        showToast(err.message);
      }
    } finally {
      if (gateSubmitBtn) gateSubmitBtn.disabled = false;
    }
  }

  // ---- Wire Event Listeners ----
  initThemePreference();

  // Header Making-Order menu & Profile dropdown
  if (navMakingOrderBtn) navMakingOrderBtn.addEventListener('click', openMakingOrderMenu);
  if (navBackToMakingOrderBtn) navBackToMakingOrderBtn.addEventListener('click', closeMakingOrderMenu);
  if (activeUserChip) {
    activeUserChip.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleProfileDropdown();
    });
  }
  if (themeLightBtn) themeLightBtn.addEventListener('click', () => setAppTheme('light'));
  if (themeDarkBtn) themeDarkBtn.addEventListener('click', () => setAppTheme('dark'));
  if (openSettingsBtn) openSettingsBtn.addEventListener('click', () => openSettingsModal('hub'));
  if (headerSignOutBtn) headerSignOutBtn.addEventListener('click', () => handleSignOut('hero'));

  // Anchored Delete Confirm Popover handlers
  if (deleteConfirmNoBtn) deleteConfirmNoBtn.addEventListener('click', closeDeleteConfirmPopover);
  if (deleteConfirmYesBtn) {
    deleteConfirmYesBtn.addEventListener('click', async () => {
      const cb = pendingDeleteConfirmCb;
      closeDeleteConfirmPopover();
      if (cb) await cb();
    });
  }
  document.addEventListener('click', (e) => {
    if (profileDropdownMenu && !profileDropdownMenu.hidden && profileMenuWrap && !profileMenuWrap.contains(e.target)) {
      closeProfileDropdown();
    }
    if (deleteConfirmPopover && !deleteConfirmPopover.hidden && !deleteConfirmPopover.contains(e.target)) {
      if (!pendingDeleteAnchor || !pendingDeleteAnchor.contains(e.target)) {
        closeDeleteConfirmPopover();
      }
    }
  });
  window.addEventListener('resize', positionDeleteConfirmPopover);
  window.addEventListener('scroll', positionDeleteConfirmPopover, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProfileDropdown();
      closeDeleteConfirmPopover();
    }
    if (lightboxDialog && lightboxDialog.open) {
      if (e.key === 'ArrowRight') scrollLightboxToIndex(lightboxIndex + 1);
      else if (e.key === 'ArrowLeft') scrollLightboxToIndex(lightboxIndex - 1);
      else if (e.key === '+' || e.key === '=') {
        lightboxZoom = Math.min(3, Number((lightboxZoom + 0.25).toFixed(2)));
        applyLightboxZoom();
      } else if (e.key === '-') {
        lightboxZoom = Math.max(1, Number((lightboxZoom - 0.25).toFixed(2)));
        applyLightboxZoom();
      } else if (e.key === '0') {
        lightboxZoom = 1;
        applyLightboxZoom();
      }
    }
  });

  // Lightbox controls
  if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', () => lightboxDialog.close());
  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', () => scrollLightboxToIndex(lightboxIndex - 1));
  if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', () => scrollLightboxToIndex(lightboxIndex + 1));
  if (lightboxZoomInBtn) {
    lightboxZoomInBtn.addEventListener('click', () => {
      lightboxZoom = Math.min(3, Number((lightboxZoom + 0.25).toFixed(2)));
      applyLightboxZoom();
    });
  }
  if (lightboxZoomOutBtn) {
    lightboxZoomOutBtn.addEventListener('click', () => {
      lightboxZoom = Math.max(1, Number((lightboxZoom - 0.25).toFixed(2)));
      applyLightboxZoom();
    });
  }
  if (lightboxZoomResetBtn) {
    lightboxZoomResetBtn.addEventListener('click', () => {
      lightboxZoom = 1;
      applyLightboxZoom();
    });
  }
  if (lightboxScrollTrack) {
    let scrollDebounce = null;
    lightboxScrollTrack.addEventListener('scroll', () => {
      if (scrollDebounce) clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(() => {
        if (!lightboxScrollTrack.clientWidth) return;
        const idx = Math.round(lightboxScrollTrack.scrollLeft / lightboxScrollTrack.clientWidth);
        if (idx !== lightboxIndex && idx >= 0 && idx < lightboxImages.length) {
          lightboxIndex = idx;
          updateLightboxCounterAndThumbs();
        }
      }, 60);
    }, { passive: true });
  }
  if (lightboxEditOrderBtn) {
    lightboxEditOrderBtn.addEventListener('click', () => {
      const target = lightboxOrder;
      if (lightboxDialog && lightboxDialog.open) lightboxDialog.close();
      if (target) openEditOrderModal(target);
    });
  }

  // Orders filters
  bindChipInput(modalNewMetalInput, modalAddMetalBtn, modalMetals, modalMetalChips, 'metal');

  if (statusFilterEl) {
    statusFilterEl.addEventListener('change', () => {
      activeStatus = statusFilterEl.value || 'all';
      renderOrdersList();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', renderOrdersList);
    searchInput.addEventListener('search', renderOrdersList);
  }
  if (manufacturerFilter) manufacturerFilter.addEventListener('change', renderOrdersList);
  if (modalWeightPc) modalWeightPc.addEventListener('input', syncModalTotalsFromGroups);
  if (modalAddColorGroupBtn) modalAddColorGroupBtn.addEventListener('click', addColorGroupsFromInput);
  if (modalNewColorGroupInput) {
    modalNewColorGroupInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addColorGroupsFromInput();
      }
    });
  }

  // Multi-image WebP conversion & ImageKit upload (max 5)
  if (modalImageInput) {
    modalImageInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      const remainingSlots = Math.max(0, 5 - pendingOrderImages.length);
      if (remainingSlots === 0) {
        showToast('Maximum 5 product images allowed');
        modalImageInput.value = '';
        return;
      }
      const batch = files.slice(0, remainingSlots);
      isOrderImageUploading = true;
      renderModalImagesGrid(`Converting & uploading ${batch.length} WebP ${batch.length === 1 ? 'image' : 'images'}…`);
      let uploadedCount = 0;
      try {
        for (const file of batch) {
          const webpFile = await convertImageFileToWebP(file);
          const cdnUrl = await uploadToImageKit(webpFile);
          const clean = safeUrl(cdnUrl);
          if (clean && !pendingOrderImages.includes(clean) && pendingOrderImages.length < 5) {
            pendingOrderImages.push(clean);
            uploadedCount += 1;
          }
        }
        renderModalImagesGrid();
        if (uploadedCount > 0) {
          showToast(`${uploadedCount} WebP ${uploadedCount === 1 ? 'image' : 'images'} uploaded`);
        }
        if (files.length > remainingSlots) {
          showToast('Only the first 5 product images were kept');
        }
      } catch (err) {
        renderModalImagesGrid();
        showToast(err.message || 'Image upload failed');
      } finally {
        isOrderImageUploading = false;
        modalImageInput.value = '';
      }
    });
  }

  if (newOrderBtn) newOrderBtn.addEventListener('click', openNewOrderModal);
  if (emptyAddBtn) emptyAddBtn.addEventListener('click', openNewOrderModal);
  if (closeOrderDialogBtn) closeOrderDialogBtn.addEventListener('click', () => dialog.close());
  if (cancelOrderDialogBtn) cancelOrderDialogBtn.addEventListener('click', () => dialog.close());

  if (addAnotherProductBtn) {
    addAnotherProductBtn.addEventListener('click', () => {
      if (isOrderImageUploading) {
        showToast('Please wait for product photo upload to finish');
        return;
      }
      const currentDraft = captureCurrentFormToDraft();
      if (!currentDraft.sku && !currentDraft.product) {
        showToast('Enter SKU or product name before adding another product');
        if (modalSku) modalSku.focus();
        return;
      }
      orderProductDrafts[activeProductDraftIndex] = currentDraft;
      const freshDraft = createBlankProductDraft();
      orderProductDrafts.push(freshDraft);
      activeProductDraftIndex = orderProductDrafts.length - 1;
      applyDraftToForm(freshDraft);
      renderOrderProductsBar();
      if (dialog) dialog.scrollTo({ top: 0, behavior: 'smooth' });
      if (modalSku) modalSku.focus();
      showToast(`Product #${activeProductDraftIndex} added · Now fill Product #${activeProductDraftIndex + 1}`);
    });
  }

  if (orderDialogForm) {
    orderDialogForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isOrderImageUploading) {
        showToast('Please wait for product photo upload to finish');
        return;
      }
      orderProductDrafts[activeProductDraftIndex] = captureCurrentFormToDraft();

      // Drop completely blank extra product slots if user clicked "Add new product" then saved immediately
      let finalDrafts = orderProductDrafts.slice();
      if (finalDrafts.length > 1) {
        const nonBlank = finalDrafts.filter((d) => (d.sku && d.sku.trim()) || (d.product && d.product.trim()) || (d.images && d.images.length > 0));
        if (nonBlank.length > 0) finalDrafts = nonBlank;
      }
      const apiProducts = finalDrafts.map((d, idx) => draftToApiProduct(d, idx));
      const primary = apiProducts[0];

      const manufacturer = modalManufacturer ? modalManufacturer.value : '';
      const orderDate = modalOrderDate ? modalOrderDate.value : new Date().toISOString().slice(0, 10);
      const deadlineDate = modalDeadlineDate ? modalDeadlineDate.value : '';
      const orderNameVal = (modalOrderName ? modalOrderName.value : '').trim();

      const payload = {
        order_name: orderNameVal || primary.product || 'Jewellery Order',
        sku: primary.sku || undefined,
        product: primary.product || 'Silver Jewellery Design',
        manufacturer: manufacturer || (manufacturersData[0] ? manufacturersData[0].name : ''),
        order_date: orderDate,
        deadline_date: deadlineDate,
        weight_per_pc: primary.weight_per_pc,
        metal: [...new Set(apiProducts.map((p) => p.metal).filter(Boolean))].join(', ') || '925 Sterling Silver',
        images: primary.images,
        image_url: primary.image_url || '',
        notes: primary.notes,
        variants: primary.variants,
        products: apiProducts,
      };
      if (primary.actual_total_weight !== null && primary.actual_total_weight !== undefined) {
        payload.actual_total_weight = primary.actual_total_weight;
      }

      if (saveOrderBtn) saveOrderBtn.disabled = true;
      if (addAnotherProductBtn) addAnotherProductBtn.disabled = true;
      try {
        let savedOrder = null;
        if (activeEditOrderId) {
          const res = await apiFetch(`/api/orders/${encodeURIComponent(activeEditOrderId)}`, {
            method: 'PATCH',
            body: payload,
          });
          savedOrder = res && res.order;
        } else {
          const res = await apiFetch('/api/orders', { method: 'POST', body: payload });
          savedOrder = res && res.order;
        }
        await refreshOrders();
        if (dialog) dialog.close();
        const displayId = savedOrder ? getOrderDisplayId(savedOrder) : 'Order';
        const displayName = savedOrder ? getOrderDisplayName(savedOrder) : payload.order_name;
        showToast(
          apiProducts.length > 1
            ? `${displayId} · ${displayName} saved (${apiProducts.length} products)`
            : `${displayId} · ${displayName} saved`
        );
      } catch (err) {
        showToast(err.message || 'Could not save order');
      } finally {
        if (saveOrderBtn) saveOrderBtn.disabled = false;
        if (addAnotherProductBtn) addAnotherProductBtn.disabled = false;
      }
    });
  }

  // Bill Upload + Save persistence fix (preserved verbatim)
  if (deliveryBillInput) {
    deliveryBillInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      isBillUploading = true;
      if (deliveryBillName) deliveryBillName.textContent = 'Uploading bill…';
      try {
        const cdnUrl = await uploadToImageKit(file);
        uploadedBillName = file.name;
        uploadedBillUrl = cdnUrl;
        if (deliveryBillName) deliveryBillName.textContent = `${file.name} (ready — click Save)`;
        showToast('Bill uploaded — click Save to record in history');
      } catch (err) {
        uploadedBillName = '';
        uploadedBillUrl = '';
        if (deliveryBillName) deliveryBillName.textContent = 'Upload manufacturer bill';
        showToast(err.message || 'Bill upload failed');
      } finally {
        isBillUploading = false;
      }
    });
  }

  function buildPendingDeliveryEntry() {
    const pcs = parseInt(deliveryPcsInput ? deliveryPcsInput.value : '0', 10) || 0;
    const weight = parseFloat(deliveryWeightInput ? deliveryWeightInput.value : '0') || 0;
    const date = (deliveryDateInput ? deliveryDateInput.value : '') || new Date().toISOString().slice(0, 10);
    const note = (deliveryNoteInput ? deliveryNoteInput.value : '').trim();
    if (!(pcs > 0 || weight > 0 || uploadedBillName || uploadedBillUrl || note)) {
      return null;
    }
    return {
      id: `del-${Date.now()}`,
      date,
      pcs,
      weight,
      bill: uploadedBillName || '',
      bill_url: uploadedBillUrl || '',
      note,
    };
  }

  if (deliveryEntryForm) {
    deliveryEntryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!activeDeliveryOrder) return;
      if (isBillUploading) {
        showToast('Please wait for bill upload to finish');
        return;
      }
      const nextStatus = (deliveryStatusSelect ? deliveryStatusSelect.value : '') || 'Partial Delivered';
      const pending = buildPendingDeliveryEntry();
      const nextLogs = Array.isArray(activeDeliveryOrder.delivery_logs)
        ? activeDeliveryOrder.delivery_logs.slice()
        : [];
      if (pending) nextLogs.push(pending);
      const billNote = pending && pending.bill ? ` · Bill: ${pending.bill}` : '';
      const dispId = getOrderDisplayId(activeDeliveryOrder);
      const primaryVariants = draftDeliveryProducts[0] ? draftDeliveryProducts[0].variants : draftDeliveryVariants;

      try {
        const res = await apiFetch(`/api/orders/${encodeURIComponent(activeDeliveryOrder.id)}`, {
          method: 'PATCH',
          body: {
            status: nextStatus,
            variants: primaryVariants,
            products: draftDeliveryProducts,
            delivery_logs: nextLogs,
            activityAction: 'Delivery Updated',
            activityDetails: `${dispId} · +${pending ? pending.pcs : 0} pcs (${pending ? pending.weight : 0} g)${billNote} · ${nextStatus}`,
          },
        });
        activeDeliveryOrder = res.order;
        await refreshOrders();
        openDeliveryModal(activeDeliveryOrder);
        showToast(
          pending && pending.bill
            ? `${dispId} bill & delivery saved · ${nextStatus}`
            : `${dispId} batch added · ${nextStatus}`
        );
      } catch (err) {
        showToast(err.message || 'Could not update delivery');
      }
    });
  }

  if (saveDeliveryDialogBtn) {
    saveDeliveryDialogBtn.addEventListener('click', async () => {
      if (!activeDeliveryOrder) return;
      if (isBillUploading) {
        showToast('Please wait for bill upload to finish');
        return;
      }
      const nextStatus = (deliveryStatusSelect ? deliveryStatusSelect.value : '') || 'Partial Delivered';
      const pending = buildPendingDeliveryEntry();
      const nextLogs = Array.isArray(activeDeliveryOrder.delivery_logs)
        ? activeDeliveryOrder.delivery_logs.slice()
        : [];
      if (pending) nextLogs.push(pending);
      const billNote = pending && pending.bill ? ` · Bill: ${pending.bill}` : '';
      const dispId = getOrderDisplayId(activeDeliveryOrder);
      const primaryVariants = draftDeliveryProducts[0] ? draftDeliveryProducts[0].variants : draftDeliveryVariants;

      try {
        const res = await apiFetch(`/api/orders/${encodeURIComponent(activeDeliveryOrder.id)}`, {
          method: 'PATCH',
          body: {
            status: nextStatus,
            variants: primaryVariants,
            products: draftDeliveryProducts,
            delivery_logs: nextLogs,
            activityAction: pending && pending.bill ? 'Bill Uploaded' : 'Delivery Saved',
            activityDetails: `${dispId} · ${pending ? `+${pending.pcs} pcs (${pending.weight} g)${billNote} · ` : ''}Status set to ${nextStatus}`,
          },
        });
        activeDeliveryOrder = res.order;
        uploadedBillName = '';
        uploadedBillUrl = '';
        if (deliveryBillInput) deliveryBillInput.value = '';
        if (deliveryBillName) deliveryBillName.textContent = 'Upload manufacturer bill';
        await refreshOrders();
        if (deliveryDialog) deliveryDialog.close();
        showToast(
          pending && pending.bill
            ? `${dispId} bill saved to history`
            : `${dispId} delivery saved · ${nextStatus}`
        );
      } catch (err) {
        showToast(err.message || 'Could not save delivery');
      }
    });
  }

  if (closeDeliveryDialogBtn) closeDeliveryDialogBtn.addEventListener('click', () => deliveryDialog.close());
  if (cancelDeliveryDialogBtn) cancelDeliveryDialogBtn.addEventListener('click', () => deliveryDialog.close());
  if (closeHistoryDialogBtn) closeHistoryDialogBtn.addEventListener('click', () => historyDialog.close());
  if (doneHistoryDialogBtn) doneHistoryDialogBtn.addEventListener('click', () => historyDialog.close());
  if (closeOrderAuditDialogBtn) closeOrderAuditDialogBtn.addEventListener('click', () => orderAuditDialog.close());
  if (doneOrderAuditDialogBtn) doneOrderAuditDialogBtn.addEventListener('click', () => orderAuditDialog.close());

  if (toggleSelectModeCheckbox) {
    toggleSelectModeCheckbox.addEventListener('change', () => {
      if (!toggleSelectModeCheckbox.checked) {
        selectedOrderIds.clear();
      }
      renderOrdersList();
      syncSelectionUI();
    });
  }

  // ---- Exact A4 Landscape PDF Print Handlers (preserved verbatim) ----
  let currentOrderSheetOrders = [];
  let pendingOrderSheetCleanup = false;
  let closeDialogAfterPrint = false;

  function populatePrintOrderSheetRoot(orders) {
    if (!printOrderSheetRoot) return;
    clearEl(printOrderSheetRoot);
    const sheetItems = expandOrdersToProductSheets(orders);
    sheetItems.forEach((item) => {
      const wrap = document.createElement('div');
      wrap.className = 'order-sheet-print-wrap';
      wrap.appendChild(buildOrderSheetTable(item));
      printOrderSheetRoot.appendChild(wrap);
    });
  }

  function waitForImages(container, timeoutMs) {
    if (!container) return Promise.resolve();
    const imgs = Array.from(container.querySelectorAll('img'));
    if (imgs.length === 0) return Promise.resolve();
    return new Promise((resolve) => {
      let remaining = imgs.length;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve();
      };
      const timer = setTimeout(finish, timeoutMs);
      imgs.forEach((img) => {
        const markDone = () => {
          remaining -= 1;
          if (remaining <= 0) {
            clearTimeout(timer);
            finish();
          }
        };
        if (img.complete) markDone();
        else {
          img.addEventListener('load', markDone, { once: true });
          img.addEventListener('error', markDone, { once: true });
        }
      });
    });
  }

  function cleanupPrintOrderSheet() {
    document.body.classList.remove('printing-order-sheet');
    if (printOrderSheetRoot) clearEl(printOrderSheetRoot);
    if (closeDialogAfterPrint) {
      closeDialogAfterPrint = false;
      if (orderSheetDialog && orderSheetDialog.open) orderSheetDialog.close();
      showToast('Successfully downloaded');
    }
    pendingOrderSheetCleanup = false;
  }

  window.addEventListener('beforeprint', () => {
    if (document.body.classList.contains('printing-order-sheet')) return;
    let targetOrders = [];
    if (orderSheetDialog && orderSheetDialog.open && currentOrderSheetOrders.length > 0) {
      targetOrders = currentOrderSheetOrders;
    } else if (whatsappSheetDialog && whatsappSheetDialog.open && currentWhatsappOrders.length > 0) {
      targetOrders = currentWhatsappOrders;
    } else {
      targetOrders = getSelectedOrders();
    }
    if (targetOrders.length > 0) {
      populatePrintOrderSheetRoot(targetOrders);
      document.body.classList.add('printing-order-sheet');
      pendingOrderSheetCleanup = true;
    }
  });

  window.addEventListener('afterprint', () => {
    if (pendingOrderSheetCleanup || document.body.classList.contains('printing-order-sheet')) {
      cleanupPrintOrderSheet();
    }
  });

  if (downloadOrderSheetBtn) {
    downloadOrderSheetBtn.addEventListener('click', () => {
      const selected = getSelectedOrders();
      if (selected.length === 0) {
        showToast('Select at least one order to download the A4 Order Sheet');
        return;
      }
      currentOrderSheetOrders = selected;
      const sheetItems = expandOrdersToProductSheets(selected);
      if (orderSheetCountBadge) {
        orderSheetCountBadge.textContent =
          sheetItems.length !== selected.length
            ? `${selected.length} ${selected.length === 1 ? 'order' : 'orders'} · ${sheetItems.length} products`
            : `${selected.length} ${selected.length === 1 ? 'order' : 'orders'} selected`;
      }
      if (orderSheetPages) {
        clearEl(orderSheetPages);
        sheetItems.forEach((item) => orderSheetPages.appendChild(buildOrderSheetTable(item)));
      }
      if (orderSheetDialog) orderSheetDialog.showModal();
    });
  }

  if (closeOrderSheetBtn) closeOrderSheetBtn.addEventListener('click', () => orderSheetDialog.close());
  if (cancelOrderSheetBtn) cancelOrderSheetBtn.addEventListener('click', () => orderSheetDialog.close());
  if (confirmOrderSheetPdfBtn) {
    confirmOrderSheetPdfBtn.addEventListener('click', async () => {
      const targetOrders = currentOrderSheetOrders.length > 0 ? currentOrderSheetOrders : getSelectedOrders();
      if (targetOrders.length === 0) {
        showToast('Select at least one order to download the A4 Order Sheet');
        return;
      }
      populatePrintOrderSheetRoot(targetOrders);
      document.body.classList.add('printing-order-sheet');
      pendingOrderSheetCleanup = true;
      closeDialogAfterPrint = true;
      await waitForImages(printOrderSheetRoot, 6000);
      try {
        window.print();
      } catch {
        cleanupPrintOrderSheet();
      }
    });
  }

  // ---- WhatsApp Modal Handlers (Preserves Direct Desktop WhatsApp Web Flow) ----
  if (sendWhatsappSheetBtn) {
    sendWhatsappSheetBtn.addEventListener('click', () => {
      const selected = getSelectedOrders();
      if (selected.length === 0) {
        showToast('Select at least one order to send via WhatsApp');
        return;
      }
      currentWhatsappOrders = selected;
      const uniqueMfrs = [...new Set(selected.map((o) => o.manufacturer).filter(Boolean))];
      selectedKarigar =
        uniqueMfrs.length === 1
          ? (manufacturersData.find((k) => k.name === uniqueMfrs[0]) || null)
          : null;
      if (selectedKarigarHint) {
        if (selectedKarigar) {
          selectedKarigarHint.textContent = `Sending to ${selectedKarigar.name} (${selectedKarigar.phone})`;
          selectedKarigarHint.className = 'font-label text-label-sm text-whatsapp-green';
        } else {
          selectedKarigarHint.textContent = 'Choose a karigar to send the sheet image & order text';
          selectedKarigarHint.className = 'font-label text-label-sm text-on-surface-variant';
        }
      }
      if (whatsappSheetCountBadge) {
        whatsappSheetCountBadge.textContent = `${selected.length} ${selected.length === 1 ? 'order' : 'orders'} selected`;
      }
      renderKarigarSelector();
      if (whatsappSheetMessage) {
        whatsappSheetMessage.value = buildWhatsappOrderText(
          selected,
          selectedKarigar ? selectedKarigar.name : null
        );
      }
      renderWhatsappImagesBundle(selected);
      if (whatsappSheetPages) {
        clearEl(whatsappSheetPages);
        expandOrdersToProductSheets(selected).forEach((item) => whatsappSheetPages.appendChild(buildOrderSheetTable(item)));
      }
      lastWhatsappDispatch = null;
      if (whatsappDispatchBanner) whatsappDispatchBanner.hidden = true;
      if (shareWhatsappAppBtn) {
        shareWhatsappAppBtn.hidden = !(typeof navigator.canShare === 'function');
      }
      if (whatsappSheetDialog) whatsappSheetDialog.showModal();
    });
  }

  if (closeWhatsappSheetBtn) closeWhatsappSheetBtn.addEventListener('click', () => whatsappSheetDialog.close());
  if (cancelWhatsappSheetBtn) cancelWhatsappSheetBtn.addEventListener('click', () => whatsappSheetDialog.close());
  if (downloadWhatsappSheetPngBtn) {
    downloadWhatsappSheetPngBtn.addEventListener('click', async () => {
      if (currentWhatsappOrders.length === 0) return;
      const fileBaseName =
        currentWhatsappOrders.length === 1
          ? `${sanitizeZipFileName(currentWhatsappOrders[0].sku || 'order', 'order')}_order_sheet.png`
          : `velvetbox_${currentWhatsappOrders.length}_orders_sheet.png`;
      downloadWhatsappSheetPngBtn.disabled = true;
      try {
        const blob = await renderOrdersSheetPngBlob(currentWhatsappOrders);
        triggerBlobDownload(blob, fileBaseName);
        showToast('Order sheet image downloaded');
      } catch {
        showToast('Could not generate order sheet image');
      } finally {
        downloadWhatsappSheetPngBtn.disabled = false;
      }
    });
  }
  if (downloadWhatsappZipBtn) {
    downloadWhatsappZipBtn.addEventListener('click', async () => {
      if (currentWhatsappOrders.length === 0) return;
      const msg = (whatsappSheetMessage ? whatsappSheetMessage.value : '').trim();
      downloadWhatsappZipBtn.disabled = true;
      try {
        showToast('Preparing ZIP (order sheet + product photos)…');
        const bundle = await buildWhatsappDispatchBundle(currentWhatsappOrders, msg);
        triggerBlobDownload(bundle.zipBlob, bundle.zipFileName);
        if (bundle.missingImagesCount > 0) {
          showToast(`ZIP downloaded: sheet + ${bundle.bundledImagesCount}/${bundle.expectedImagesCount} photos`);
        } else {
          showToast(`ZIP downloaded: sheet + ${bundle.bundledImagesCount} ${bundle.bundledImagesCount === 1 ? 'photo' : 'photos'}`);
        }
      } catch {
        showToast('Could not create ZIP bundle');
      } finally {
        downloadWhatsappZipBtn.disabled = false;
      }
    });
  }
  if (copyWhatsappCombinedBtn) {
    copyWhatsappCombinedBtn.addEventListener('click', async () => {
      if (currentWhatsappOrders.length === 0) return;
      const combinedPromise = lastWhatsappDispatch && lastWhatsappDispatch.combinedBlob
        ? Promise.resolve(lastWhatsappDispatch.combinedBlob)
        : renderWhatsappDispatchPngBlob(currentWhatsappOrders);
      copyWhatsappCombinedBtn.disabled = true;
      try {
        const copied = await copyPngBlobPromiseToClipboard(combinedPromise);
        const combinedBlob = await combinedPromise;
        if (lastWhatsappDispatch) lastWhatsappDispatch.combinedBlob = combinedBlob;
        if (copied) {
          showToast('Sheet + Product Photos image copied! Press Ctrl+V in WhatsApp chat.');
        } else {
          const baseTag = currentWhatsappOrders.length === 1
            ? sanitizeZipFileName(currentWhatsappOrders[0].sku || 'order', 'order')
            : `velvetbox_${currentWhatsappOrders.length}_orders`;
          triggerBlobDownload(combinedBlob, `${baseTag}_whatsapp_sheet_and_photos.png`);
          showToast('Clipboard blocked — Sheet + Photos PNG downloaded instead!');
        }
      } catch {
        showToast('Could not copy combined image');
      } finally {
        copyWhatsappCombinedBtn.disabled = false;
      }
    });
  }
  if (whatsappBannerCopyBtn) {
    whatsappBannerCopyBtn.addEventListener('click', async () => {
      if (currentWhatsappOrders.length === 0) return;
      const combinedPromise = lastWhatsappDispatch && lastWhatsappDispatch.combinedBlob
        ? Promise.resolve(lastWhatsappDispatch.combinedBlob)
        : renderWhatsappDispatchPngBlob(currentWhatsappOrders);
      whatsappBannerCopyBtn.disabled = true;
      try {
        const copied = await copyPngBlobPromiseToClipboard(combinedPromise);
        if (copied) {
          showToast('Sheet + Product Photos copied! Click WhatsApp chat & press Ctrl+V.');
        } else {
          const combinedBlob = await combinedPromise;
          const baseTag = currentWhatsappOrders.length === 1
            ? sanitizeZipFileName(currentWhatsappOrders[0].sku || 'order', 'order')
            : `velvetbox_${currentWhatsappOrders.length}_orders`;
          triggerBlobDownload(combinedBlob, `${baseTag}_whatsapp_sheet_and_photos.png`);
          showToast('Clipboard blocked — downloaded Sheet + Photos PNG instead.');
        }
      } catch {
        showToast('Could not copy image');
      } finally {
        whatsappBannerCopyBtn.disabled = false;
      }
    });
  }
  if (whatsappBannerReopenWaBtn) {
    whatsappBannerReopenWaBtn.addEventListener('click', () => {
      const msg = (whatsappSheetMessage ? whatsappSheetMessage.value : '').trim();
      const phoneDigits = selectedKarigar ? String(selectedKarigar.phone || '').replace(/\D/g, '') : '';
      const waUrl = (lastWhatsappDispatch && lastWhatsappDispatch.waUrl) || (phoneDigits ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}` : '');
      if (waUrl) {
        try {
          window.open(waUrl, '_blank', 'noopener,noreferrer');
        } catch {
          // Ignore popup blockers
        }
      } else {
        showToast('Select a karigar with a phone number first');
      }
    });
  }
  async function runNativeWhatsappShare(orders, msg, karigarName) {
    if (typeof navigator.canShare !== 'function') return false;
    const bundle = await buildWhatsappDispatchBundle(orders, msg);
    const combinedBlob = await renderWhatsappDispatchPngBlob(orders);
    const baseTag = orders.length === 1
      ? sanitizeZipFileName(orders[0].sku || 'order', 'order')
      : `velvetbox_${orders.length}_orders`;
    const sheetFile = new File([bundle.sheetBlob], bundle.sheetFileName, { type: 'image/png' });
    const combinedFile = new File([combinedBlob], `${baseTag}_sheet_and_photos.png`, { type: 'image/png' });
    const allImageFiles = [sheetFile, ...bundle.productFiles];

    if (navigator.canShare({ files: allImageFiles })) {
      try {
        await navigator.share({ files: allImageFiles, text: msg });
        whatsappSheetDialog.close();
        await postActivity(
          'Sent to WhatsApp',
          `Shared order sheet + ${bundle.bundledImagesCount} photos to ${karigarName}`
        );
        showToast(`Shared sheet + ${bundle.bundledImagesCount} photos to ${karigarName}`);
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return true;
      }
    }
    if (navigator.canShare({ files: [combinedFile] })) {
      try {
        await navigator.share({ files: [combinedFile], text: msg });
        whatsappSheetDialog.close();
        await postActivity(
          'Sent to WhatsApp',
          `Shared combined sheet + ${bundle.bundledImagesCount} photos image to ${karigarName}`
        );
        showToast(`Shared combined image + text to ${karigarName}`);
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return true;
      }
    }
    const zipFile = new File([bundle.zipBlob], bundle.zipFileName, { type: 'application/zip' });
    if (navigator.canShare({ files: [zipFile] })) {
      try {
        await navigator.share({ files: [zipFile], text: msg });
        whatsappSheetDialog.close();
        await postActivity(
          'Sent to WhatsApp',
          `Shared ZIP bundle (sheet + ${bundle.bundledImagesCount} photos) to ${karigarName}`
        );
        showToast(`Shared ZIP bundle to ${karigarName}`);
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return true;
      }
    }
    if (navigator.canShare({ files: [sheetFile] })) {
      try {
        await navigator.share({ files: [sheetFile], text: msg });
        if (bundle.bundledImagesCount > 0) {
          triggerBlobDownload(bundle.zipBlob, bundle.zipFileName);
        }
        whatsappSheetDialog.close();
        await postActivity(
          'Sent to WhatsApp',
          `Shared order sheet to ${karigarName} (${bundle.bundledImagesCount} photos in ZIP)`
        );
        showToast(
          bundle.bundledImagesCount > 0
            ? `Shared sheet & downloaded ZIP (${bundle.bundledImagesCount} photos)`
            : `Shared to ${karigarName} on WhatsApp`
        );
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return true;
      }
    }
    return false;
  }
  if (shareWhatsappAppBtn) {
    shareWhatsappAppBtn.addEventListener('click', async () => {
      if (!selectedKarigar) {
        if (selectedKarigarHint) {
          selectedKarigarHint.textContent = 'Please select a karigar first';
          selectedKarigarHint.className = 'font-label text-label-sm text-negative font-semibold';
        }
        showToast('Please select a karigar first');
        return;
      }
      const msg = (whatsappSheetMessage ? whatsappSheetMessage.value : '').trim();
      shareWhatsappAppBtn.disabled = true;
      try {
        showToast('Preparing images for app share…');
        const shared = await runNativeWhatsappShare(currentWhatsappOrders, msg, selectedKarigar.name);
        if (!shared) {
          showToast('Your browser does not support direct multi-file share — use Send on WhatsApp (Ctrl+V)');
        }
      } catch {
        showToast('Could not open app share');
      } finally {
        shareWhatsappAppBtn.disabled = false;
      }
    });
  }
  if (confirmWhatsappSheetBtn) {
    confirmWhatsappSheetBtn.addEventListener('click', async () => {
      if (!selectedKarigar) {
        if (selectedKarigarHint) {
          selectedKarigarHint.textContent = 'Please select a karigar first';
          selectedKarigarHint.className = 'font-label text-label-sm text-negative font-semibold';
        }
        showToast('Please select a karigar first');
        return;
      }
      const msg = (whatsappSheetMessage ? whatsappSheetMessage.value : '').trim();
      const phoneDigits = String(selectedKarigar.phone || '').replace(/\D/g, '');
      const karigarName = selectedKarigar.name;
      const waUrl = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`;
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

      confirmWhatsappSheetBtn.disabled = true;
      if (downloadWhatsappZipBtn) downloadWhatsappZipBtn.disabled = true;
      if (copyWhatsappCombinedBtn) copyWhatsappCombinedBtn.disabled = true;
      try {
        // Mobile only: share separate real files (Order Sheet PNG + ALL product photos) + text directly to WhatsApp app
        if (isMobile && typeof navigator.canShare === 'function') {
          showToast('Preparing order sheet & jewellery photos…');
          const shared = await runNativeWhatsappShare(currentWhatsappOrders, msg, karigarName);
          if (shared) return;
        }

        // Desktop: start combined image generation & clipboard copy SYNCHRONOUSLY to preserve Chrome user-activation
        showToast('Copying Order Sheet + Product Photos image…');
        const combinedPngPromise = renderWhatsappDispatchPngBlob(currentWhatsappOrders);
        const copiedPromise = copyPngBlobPromiseToClipboard(combinedPngPromise);
        const bundlePromise = buildWhatsappDispatchBundle(currentWhatsappOrders, msg);

        const [copiedImage, combinedBlob, bundle] = await Promise.all([
          copiedPromise,
          combinedPngPromise,
          bundlePromise,
        ]);

        const baseTag = currentWhatsappOrders.length === 1
          ? sanitizeZipFileName(currentWhatsappOrders[0].sku || 'order', 'order')
          : `velvetbox_${currentWhatsappOrders.length}_orders`;
        lastWhatsappDispatch = {
          combinedBlob,
          sheetBlob: bundle.sheetBlob,
          zipBlob: bundle.zipBlob,
          waUrl,
          karigarName,
          fileBaseName: `${baseTag}_whatsapp_sheet_and_photos.png`,
        };

        // Always download the full ZIP bundle (sheet + individual product photos + order text) for direct drag-drop/archive
        triggerBlobDownload(bundle.zipBlob, bundle.zipFileName);
        if (!copiedImage) {
          triggerBlobDownload(combinedBlob, lastWhatsappDispatch.fileBaseName);
        }

        if (phoneDigits) {
          try {
            window.open(waUrl, '_blank', 'noopener,noreferrer');
          } catch {
            // Ignore popup blockers
          }
        }

        // Keep modal open with clear step-by-step banner so user immediately sees Ctrl+V instruction
        if (whatsappDispatchBanner) {
          whatsappDispatchBanner.hidden = false;
          if (whatsappDispatchBannerTitle) {
            whatsappDispatchBannerTitle.textContent = copiedImage
              ? 'Image copied! Just press Ctrl + V in WhatsApp Web'
              : 'Combined image downloaded — drag into WhatsApp Web';
          }
          if (whatsappDispatchBannerText) {
            const pCount = bundle.bundledImagesCount;
            const photoWord = pCount === 1 ? 'photo' : 'photos';
            whatsappDispatchBannerText.textContent = copiedImage
              ? `Order Sheet + ${pCount} product ${photoWord} are copied together on your clipboard. Click the ${karigarName} chat box in WhatsApp Web, press Ctrl + V, and hit Send — everything goes together with the order text!`
              : `Order Sheet + ${pCount} product ${photoWord} PNG & ZIP were downloaded. Drag the PNG into the ${karigarName} WhatsApp Web chat box above the pre-filled text and hit Send.`;
          }
          whatsappDispatchBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        await postActivity(
          'Sent to WhatsApp',
          `Prepared Order Sheet + ${bundle.bundledImagesCount} photos for ${karigarName}`
        );
        const photoSummary = bundle.missingImagesCount > 0
          ? `${bundle.bundledImagesCount}/${bundle.expectedImagesCount} photos`
          : `${bundle.bundledImagesCount} ${bundle.bundledImagesCount === 1 ? 'photo' : 'photos'}`;
        showToast(
          copiedImage
            ? `WhatsApp Web opened · Press Ctrl+V to attach Sheet + ${photoSummary}!`
            : `WhatsApp Web opened · Drag downloaded Sheet + ${photoSummary} PNG into chat!`
        );
      } catch {
        if (phoneDigits) {
          try {
            window.open(waUrl, '_blank', 'noopener,noreferrer');
          } catch {
            // Ignore popup blockers
          }
        }
        await postActivity('Sent to WhatsApp', `Opened WhatsApp Web for ${karigarName}`);
        showToast(`Opened WhatsApp Web for ${karigarName}`);
      } finally {
        confirmWhatsappSheetBtn.disabled = false;
        if (downloadWhatsappZipBtn) downloadWhatsappZipBtn.disabled = false;
        if (copyWhatsappCombinedBtn) copyWhatsappCombinedBtn.disabled = false;
      }
    });
  }

  // Manufacturers Handlers
  if (addManufacturerBtn) addManufacturerBtn.addEventListener('click', () => openManufacturerModal(null));
  if (closeManufacturerDialogBtn) closeManufacturerDialogBtn.addEventListener('click', () => manufacturerDialog.close());
  if (cancelManufacturerDialogBtn) cancelManufacturerDialogBtn.addEventListener('click', () => manufacturerDialog.close());
  if (closeMfrHistoryDialogBtn) closeMfrHistoryDialogBtn.addEventListener('click', () => mfrHistoryDialog.close());

  if (manufacturerForm) {
    manufacturerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = (mfrNameInput ? mfrNameInput.value : '').trim();
      const phone = (mfrPhoneInput ? mfrPhoneInput.value : '').trim();
      const location = (mfrLocationInput ? mfrLocationInput.value : '').trim();
      const specialty = (mfrSpecialtyInput ? mfrSpecialtyInput.value : '').trim();
      if (!name || !phone) {
        showToast('Enter manufacturer name and WhatsApp number');
        return;
      }
      try {
        if (editingManufacturerId) {
          await apiFetch(`/api/manufacturers/${encodeURIComponent(editingManufacturerId)}`, {
            method: 'PATCH',
            body: { name, phone, location, specialty },
          });
        } else {
          await apiFetch('/api/manufacturers', {
            method: 'POST',
            body: { name, phone, location, specialty },
          });
        }
        await refreshManufacturers();
        if (manufacturerDialog) manufacturerDialog.close();
        showToast(editingManufacturerId ? 'Manufacturer profile updated' : 'Manufacturer added');
      } catch (err) {
        showToast(err.message || 'Could not save manufacturer');
      }
    });
  }

  // Navigation Handlers
  if (navDashboardLink) {
    navDashboardLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchToDashboard();
    });
  }
  if (navOrdersLink) {
    navOrdersLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchToOrders('all', false);
    });
  }
  if (navManufacturersLink) {
    navManufacturersLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchToManufacturers();
    });
  }
  if (dashboardView) {
    dashboardView.querySelectorAll('[data-dash-status]').forEach((el) => {
      el.addEventListener('click', () => switchToOrders(el.dataset.dashStatus || 'all', false));
    });
    dashboardView.querySelectorAll('[data-dash-action="orders"]').forEach((el) => {
      el.addEventListener('click', () => switchToOrders('all', false));
    });
    dashboardView.querySelectorAll('[data-dash-action="new"]').forEach((el) => {
      el.addEventListener('click', () => switchToOrders(null, true));
    });
  }

  // Settings Hub & Team Access Handlers
  if (openTeamAccessBtn) openTeamAccessBtn.addEventListener('click', () => openTeamAccessSection('users'));
  if (settingsBackToHubBtn) settingsBackToHubBtn.addEventListener('click', showSettingsHub);
  if (closeSettingsDialogBtn) closeSettingsDialogBtn.addEventListener('click', () => settingsDialog.close());
  settingsTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchSettingsTab(btn.dataset.settingsTab || 'users'));
  });

  if (userNameInput) {
    userNameInput.addEventListener('input', () => {
      if (!pendingUserPhotoUrl && userPhotoInitial) {
        userPhotoInitial.textContent = (userNameInput.value || 'E').trim().charAt(0).toUpperCase() || 'E';
      }
    });
  }

  if (userPhotoInput) {
    userPhotoInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      isUserPhotoUploading = true;
      try {
        const webpFile = await convertImageFileToWebP(file);
        const cdnUrl = await uploadToImageKit(webpFile);
        pendingUserPhotoUrl = cdnUrl;
        if (userPhotoPreview && userPhotoInitial) {
          userPhotoPreview.src = cdnUrl;
          userPhotoPreview.hidden = false;
          userPhotoInitial.hidden = true;
        }
        showToast('Profile photo uploaded');
      } catch (err) {
        pendingUserPhotoUrl = '';
        showToast(err.message || 'Photo upload failed');
      } finally {
        isUserPhotoUploading = false;
      }
    });
  }

  bindPasswordToggle(userPasswordToggleBtn, userPasswordInput);
  bindPasswordToggle(loginPasswordToggleBtn, loginPasswordInput);

  if (userEditCancelBtn) {
    userEditCancelBtn.addEventListener('click', resetUserForm);
  }

  if (createUserForm) {
    createUserForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isUserPhotoUploading) {
        showToast('Please wait for profile photo upload to finish');
        return;
      }
      const name = (userNameInput ? userNameInput.value : '').trim();
      const email = (userEmailInput ? userEmailInput.value : '').trim();
      const password = userPasswordInput ? userPasswordInput.value : '';
      if (editingUserId) {
        if (!name || !email) {
          showToast('Enter employee name and email');
          return;
        }
        try {
          const payload = {
            name,
            email,
            photo_url: pendingUserPhotoUrl,
          };
          if (password) payload.password = password;
          const res = await apiFetch(`/api/users/${encodeURIComponent(editingUserId)}`, {
            method: 'PATCH',
            body: payload,
          });
          if (currentUser && res.user && currentUser.id === res.user.id) {
            currentUser = res.user;
            renderActiveUserHeader();
          }
          await refreshUsers();
          resetUserForm();
          showToast(`Profile updated for ${name}`);
        } catch (err) {
          showToast(err.message || 'Could not update profile');
        }
        return;
      }
      if (!name || !email || !password) {
        showToast('Enter employee name, email, and password');
        return;
      }
      try {
        await apiFetch('/api/users', {
          method: 'POST',
          body: {
            name,
            email,
            password,
            photo_url: pendingUserPhotoUrl,
          },
        });
        await refreshUsers();
        resetUserForm();
        showToast(`Employee profile created for ${name}`);
      } catch (err) {
        showToast(err.message || 'Could not create employee');
      }
    });
  }

  if (userLoginForm) {
    userLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (loginEmailInput ? loginEmailInput.value : '').trim();
      const password = loginPasswordInput ? loginPasswordInput.value : '';
      try {
        const res = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        if (loginErrorText) loginErrorText.hidden = true;
        currentUser = res.user;
        await hydrateWorkspace();
        if (loginEmailInput) loginEmailInput.value = '';
        if (loginPasswordInput) loginPasswordInput.value = '';
        if (settingsDialog) settingsDialog.close();
        showToast(`Signed in as ${currentUser.name}`);
      } catch (err) {
        if (loginErrorText) {
          loginErrorText.textContent = err.message || 'Invalid email or password. Please check and try again.';
          loginErrorText.hidden = false;
        }
      }
    });
  }

  if (activitySearchInput) {
    activitySearchInput.addEventListener('input', () => {
      if (activitySearchTimer) clearTimeout(activitySearchTimer);
      activitySearchTimer = setTimeout(() => {
        refreshActivity(activitySearchInput.value).catch(() => {});
      }, 220);
    });
  }

  if (logoutBtn) logoutBtn.addEventListener('click', () => handleSignOut('hero'));
  if (loginHeroBtn) loginHeroBtn.addEventListener('click', () => goToGateStep('form'));
  if (gateBackBtn) gateBackBtn.addEventListener('click', () => goToGateStep('hero'));
  if (gateTogglePasswordBtn && gatePasswordInput) {
    gateTogglePasswordBtn.addEventListener('click', () => {
      const show = gatePasswordInput.type === 'password';
      gatePasswordInput.type = show ? 'text' : 'password';
      gateTogglePasswordBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  }
  if (gateSubmitBtn) gateSubmitBtn.addEventListener('click', handleGateSignIn);
  [gateEmailInput, gatePasswordInput].forEach((inp) => {
    if (!inp) return;
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleGateSignIn();
      }
    });
  });
  if (gateLoginForm) {
    gateLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleGateSignIn();
    });
  }
  if (gateRetryBtn) {
    gateRetryBtn.addEventListener('click', () => {
      if (ambientLayer) ambientLayer.classList.remove('login-nodes-fallen');
      goToGateStep('form');
    });
  }
  if (gateOpenOrdersBtn) {
    gateOpenOrdersBtn.addEventListener('click', () => closeLoginGate());
  }

  // ---- Ambient cursor-reactive stickers on Login Gate ----
  (function initLoginGateStickers() {
    const aura = document.getElementById('login-cursor-aura');
    if (!ambientLayer) return;
    const nodes = Array.from(ambientLayer.querySelectorAll('.login-floating-node'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let pointerPxX = -9999;
    let pointerPxY = -9999;

    if (prefersReduced) {
      nodes.forEach((node) => {
        const tilt = parseFloat(node.dataset.tilt || '0');
        node.style.transform = `rotate(${tilt}deg)`;
      });
      return;
    }

    window.addEventListener(
      'mousemove',
      (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        pointerPxX = e.clientX;
        pointerPxY = e.clientY;
        if (aura) {
          aura.style.setProperty('--mx', `${e.clientX}px`);
          aura.style.setProperty('--my', `${e.clientY}px`);
        }
      },
      { passive: true }
    );
    window.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      pointerPxX = -9999;
      pointerPxY = -9999;
    });

    function tick(now) {
      if (loginGate && !loginGate.hidden && !ambientLayer.classList.contains('login-nodes-fallen')) {
        const t = now * 0.001;
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        nodes.forEach((node) => {
          const depth = parseFloat(node.dataset.depth || '20');
          const rot = parseFloat(node.dataset.rot || '6');
          const tilt = parseFloat(node.dataset.tilt || '0');
          const phase = parseFloat(node.dataset.phase || '0');
          const floatX = Math.sin(t * 0.9 + phase) * 5;
          const floatY = Math.cos(t * 1.1 + phase) * 6;
          let dx = currentX * depth + floatX;
          let dy = currentY * depth + floatY;
          let scale = 1;
          const rect = node.getBoundingClientRect();
          if (rect.width > 0) {
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const distX = cx - pointerPxX;
            const distY = cy - pointerPxY;
            const dist = Math.hypot(distX, distY);
            if (dist < 170 && dist > 0) {
              const push = (1 - dist / 170) * 22;
              dx += (distX / dist) * push;
              dy += (distY / dist) * push;
              scale = 1 + (1 - dist / 170) * 0.16;
            }
          }
          const angle = tilt + currentX * rot + Math.sin(t * 0.7 + phase) * 2.5;
          node.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        });
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  // ---- Boot: verify httpOnly session cookie server-side ----
  async function boot() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('login') === '1') {
      openLoginGate('hero');
      return;
    }
    try {
      const data = await apiFetch('/api/auth/session');
      if (data && data.user) {
        currentUser = data.user;
        await hydrateWorkspace();
        closeLoginGate();
        const qStatus = params.get('status');
        if (qStatus) {
          switchToOrders(qStatus, false);
        } else {
          openMakingOrderMenu();
        }
        if (params.get('action') === 'new') {
          openNewOrderModal();
        }
        return;
      }
    } catch {
      // Unauthenticated (401) or API unreachable
    }
    openLoginGate('hero');
  }

  boot();
})();
