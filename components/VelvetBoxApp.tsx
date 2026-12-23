'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Diamond,
  FileText,
  Gem,
  History,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  PieChart,
  Plus,
  PlusCircle,
  ReceiptText,
  Scale,
  Search,
  Settings,
  Trash2,
  Truck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DeliveryModal } from './DeliveryModal';
import { HistoryModal } from './HistoryModal';
import { LoginGate } from './LoginGate';
import { ManufacturerModal } from './ManufacturerModal';
import { OrderFormModal } from './OrderFormModal';
import { OrderSheetModal } from './OrderSheetModal';
import { SettingsModal, type SettingsTab } from './SettingsModal';
import { WhatsappSheetModal } from './WhatsappSheetModal';
import {
  formatShortDate,
  formatWeight,
  statusBadgeClasses,
  type ActivityLogRecord,
  type DeliveryLogEntry,
  type ManufacturerRecord,
  type OrderRecord,
  type OrderStatus,
  type OrderVariant,
  type PublicUser,
} from '@/lib/types';

type ActiveView = 'orders' | 'dashboard' | 'manufacturers';
type StatusTabKey = 'all' | OrderStatus;

interface VelvetBoxAppProps {
  initialUser: PublicUser | null;
  initialOrders: OrderRecord[];
  initialManufacturers: ManufacturerRecord[];
  initialUsers: PublicUser[];
  initialActivity: ActivityLogRecord[];
}

export function VelvetBoxApp({
  initialUser,
  initialOrders,
  initialManufacturers,
  initialUsers,
  initialActivity,
}: VelvetBoxAppProps) {
  const [user, setUser] = useState<PublicUser | null>(initialUser);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [manufacturers, setManufacturers] =
    useState<ManufacturerRecord[]>(initialManufacturers);
  const [users, setUsers] = useState<PublicUser[]>(initialUsers);
  const [activity, setActivity] =
    useState<ActivityLogRecord[]>(initialActivity);

  const [activeView, setActiveView] = useState<ActiveView>('orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState<StatusTabKey>('all');
  const [manufacturerFilter, setManufacturerFilter] = useState('all');

  // Bulk selection state
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modals state
  const [orderFormOpen, setOrderFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [deliveryOrder, setDeliveryOrder] = useState<OrderRecord | null>(null);
  const [historyOrder, setHistoryOrder] = useState<OrderRecord | null>(null);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const [whatsappSheetOpen, setWhatsappSheetOpen] = useState(false);
  const [manufacturerModalOpen, setManufacturerModalOpen] = useState(false);
  const [editingManufacturer, setEditingManufacturer] =
    useState<ManufacturerRecord | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('users');

  // Toast notification state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const refreshAllData = useCallback(async () => {
    try {
      const [ordRes, mfrRes, usrRes, actRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/manufacturers'),
        fetch('/api/users'),
        fetch('/api/activity'),
      ]);
      if (ordRes.ok) {
        const d = (await ordRes.json()) as { orders: OrderRecord[] };
        setOrders(d.orders);
      }
      if (mfrRes.ok) {
        const d = (await mfrRes.json()) as {
          manufacturers: ManufacturerRecord[];
        };
        setManufacturers(d.manufacturers);
      }
      if (usrRes.ok) {
        const d = (await usrRes.json()) as { users: PublicUser[] };
        setUsers(d.users);
      }
      if (actRes.ok) {
        const d = (await actRes.json()) as { activity: ActivityLogRecord[] };
        setActivity(d.activity);
      }
    } catch {
      showToast('Failed to sync latest data');
    }
  }, [showToast]);

  const refreshUsers = useCallback(async () => {
    const res = await fetch('/api/users');
    if (res.ok) {
      const d = (await res.json()) as { users: PublicUser[] };
      setUsers(d.users);
    }
  }, []);

  const refreshActivity = useCallback(async (query = '') => {
    const url = query.trim()
      ? `/api/activity?query=${encodeURIComponent(query.trim())}`
      : '/api/activity';
    const res = await fetch(url);
    if (res.ok) {
      const d = (await res.json()) as { activity: ActivityLogRecord[] };
      setActivity(d.activity);
    }
  }, []);

  const handleAuthenticated = async (loggedUser: PublicUser) => {
    setUser(loggedUser);
    setActiveView('orders');
    await refreshAllData();
    showToast(`Signed in as ${loggedUser.name}`);
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // proceed clearing client state
    }
    setSettingsOpen(false);
    setUser(null);
    setOrders([]);
    setSelectedIds(new Set());
    setSelectMode(false);
    showToast('Signed out');
  };

  // Counts & Filtered Orders
  const statusCounts = useMemo(() => {
    const counts: Record<StatusTabKey, number> = {
      all: orders.length,
      Pending: 0,
      Ordered: 0,
      'Partial Delivered': 0,
      'Full Delivered': 0,
    };
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status]++;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const tokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return orders.filter((o) => {
      const matchStatus = statusTab === 'all' || o.status === statusTab;
      const matchMfr =
        manufacturerFilter === 'all' || o.manufacturer === manufacturerFilter;
      if (!matchStatus || !matchMfr) return false;
      if (tokens.length === 0) return true;
      const hay =
        `${o.sku} ${o.product} ${o.manufacturer} ${o.color} ${o.sizes}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [orders, searchQuery, statusTab, manufacturerFilter]);

  const selectedOrders = useMemo(
    () => orders.filter((o) => selectedIds.has(o.id)),
    [orders, selectedIds]
  );

  // Dashboard stats
  const dashboardStats = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'Pending');
    const ordered = orders.filter((o) => o.status === 'Ordered');
    const partial = orders.filter((o) => o.status === 'Partial Delivered');
    const openOrders = orders.filter((o) => o.status !== 'Full Delivered');

    return {
      pendingCount: pending.length,
      pendingPcs: pending.reduce((s, o) => s + o.totalPcs, 0),
      orderedCount: ordered.length,
      orderedPcs: ordered.reduce((s, o) => s + o.totalPcs, 0),
      orderedWeight: ordered.reduce((s, o) => s + o.totalWeight, 0),
      partialCount: partial.length,
      partialDeliveredPcs: partial.reduce((s, o) => s + o.deliveredPcs, 0),
      partialTotalPcs: partial.reduce((s, o) => s + o.totalPcs, 0),
      totalWeight: orders.reduce((s, o) => s + o.totalWeight, 0),
      openWeight: openOrders.reduce((s, o) => s + o.totalWeight, 0),
      totalPcs: orders.reduce((s, o) => s + o.totalPcs, 0),
    };
  }, [orders]);

  // CRUD handlers
  const handleSaveOrder = async (
    payload: Partial<OrderRecord> & { id?: string }
  ) => {
    if (payload.id) {
      const res = await fetch(`/api/orders/${payload.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        showToast('Failed to update order');
        return;
      }
      const data = (await res.json()) as { order: OrderRecord };
      setOrders((prev) =>
        prev.map((o) => (o.id === data.order.id ? data.order : o))
      );
      showToast(
        `${data.order.sku} saved · ${data.order.totalPcs} pcs (${data.order.totalWeight.toFixed(1)} g)`
      );
    } else {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        showToast('Failed to create order');
        return;
      }
      const data = (await res.json()) as { order: OrderRecord };
      setOrders((prev) => [data.order, ...prev]);
      showToast(
        `${data.order.sku} saved · ${data.order.totalPcs} pcs (${data.order.totalWeight.toFixed(1)} g)`
      );
    }
    void refreshActivity();
  };

  const handleUpdateDelivery = async (
    orderId: string,
    payload: {
      status: OrderStatus;
      variants: OrderVariant[];
      deliveryLogs: DeliveryLogEntry[];
      activityAction: string;
      activityDetails: string;
    }
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      showToast('Failed to update delivery');
      return;
    }
    const data = (await res.json()) as { order: OrderRecord };
    setOrders((prev) =>
      prev.map((o) => (o.id === data.order.id ? data.order : o))
    );
    setDeliveryOrder((prev) => (prev?.id === data.order.id ? data.order : prev));
    void refreshActivity();
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    const res = await fetch(`/api/orders/${order.id}`, { method: 'DELETE' });
    if (!res.ok) {
      showToast('Failed to remove order');
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(order.id);
      return next;
    });
    showToast(`${order.sku} removed`);
    void refreshActivity();
  };

  const handleSaveManufacturer = async (data: {
    id?: string;
    name: string;
    phone: string;
    location: string;
    specialty: string;
  }) => {
    if (data.id) {
      const res = await fetch(`/api/manufacturers/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        showToast('Failed to update manufacturer');
        return;
      }
      const resData = (await res.json()) as {
        manufacturer: ManufacturerRecord;
      };
      setManufacturers((prev) =>
        prev.map((m) =>
          m.id === resData.manufacturer.id ? resData.manufacturer : m
        )
      );
      showToast('Manufacturer profile updated');
    } else {
      const res = await fetch('/api/manufacturers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        showToast('Failed to add manufacturer');
        return;
      }
      const resData = (await res.json()) as {
        manufacturer: ManufacturerRecord;
      };
      setManufacturers((prev) => [...prev, resData.manufacturer]);
      showToast('Manufacturer added');
    }
    void refreshActivity();
  };

  const handleDeleteManufacturer = async (mfr: ManufacturerRecord) => {
    if (manufacturers.length <= 1) {
      showToast('At least one manufacturer is required');
      return;
    }
    const res = await fetch(`/api/manufacturers/${mfr.id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      showToast(err.error || 'Could not remove manufacturer');
      return;
    }
    setManufacturers((prev) => prev.filter((m) => m.id !== mfr.id));
    showToast(`Removed ${mfr.name}`);
    void refreshActivity();
  };

  const handleWhatsappDispatch = async (karigar: ManufacturerRecord) => {
    await fetch('/api/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actionType: 'Sent to WhatsApp',
        details: `Dispatched order sheet to ${karigar.name}`,
      }),
    });
    void refreshActivity();
    showToast(`Sent to ${karigar.name} on WhatsApp`);
  };

  const openOrdersWithFilter = (status?: StatusTabKey, openNew = false) => {
    setActiveView('orders');
    if (status) setStatusTab(status);
    if (openNew) {
      setEditingOrder(null);
      setOrderFormOpen(true);
    }
  };

  const toggleSelectMode = (checked: boolean) => {
    setSelectMode(checked);
    if (!checked) setSelectedIds(new Set());
  };

  const toggleRowSelection = (orderId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  const renderVariance = (order: OrderRecord) => {
    if (order.deliveredWeight <= 0) return null;
    let diff = 0;
    if (order.status === 'Full Delivered') {
      diff = order.deliveredWeight - order.totalWeight;
    } else if (order.status === 'Partial Delivered' && order.deliveredPcs > 0) {
      const expectedForDelivered =
        order.deliveredPcs * (order.weightPerPc || order.totalWeight / Math.max(1, order.totalPcs));
      diff = order.deliveredWeight - expectedForDelivered;
    } else {
      return null;
    }
    if (Math.abs(diff) < 0.05) return null;
    const isPositive = diff > 0;
    return (
      <>
        <span>·</span>
        <span
          className={`font-medium ${isPositive ? 'text-positive' : 'text-negative'}`}
        >
          {isPositive ? '+' : ''}
          {diff.toFixed(1)} g
        </span>
      </>
    );
  };

  // Show Login Gate if unauthenticated
  if (!user) {
    return (
      <>
        <LoginGate onAuthenticated={handleAuthenticated} />
        <AnimatePresence>
          {toastMsg ? (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-surface/85 backdrop-blur-md text-on-surface border border-border-subtle/80 px-5 py-2 shadow-[0_8px_24px_rgba(24,24,36,0.10)] flex items-center gap-2 text-label-md whitespace-nowrap"
            >
              <span
                className="w-5 h-5 rounded-full bg-nav-hover text-primary inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Check className="w-3.5 h-3.5" />
              </span>
              <span>{toastMsg}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </>
    );
  }

  const userInitial = (user.name || 'A').trim().charAt(0).toUpperCase() || 'A';

  return (
    <div id="appShell" className="max-w-[1280px] mx-auto px-4 md:px-8 py-5 md:py-6 flex flex-col gap-6 no-print">
      {/* Floating Pill Top Navigation Bar */}
      <header className="bg-surface rounded-full px-5 py-3 shadow-[0_4px_20px_rgba(30,20,60,0.06)] flex items-center justify-between gap-3">
        <button
          id="activeUserChip"
          type="button"
          onClick={() => {
            setSettingsTab('login');
            setSettingsOpen(true);
          }}
          className="flex items-center gap-3 shrink-0 text-left rounded-full pr-2 hover:opacity-90 transition-opacity cursor-pointer"
          title="Active user profile & login"
        >
          <div className="relative w-9 h-9 rounded-full bg-nav-hover text-primary-hover flex items-center justify-center shrink-0">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span id="activeUserAvatar" className="text-title-sm">
                {userInitial}
              </span>
            )}
            <span
              id="activeUserStatusDot"
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-whatsapp-green ring-2 ring-surface"
              aria-hidden="true"
            />
          </div>
          <div className="hidden sm:flex flex-col leading-tight">
            <span id="activeUserName" className="text-title-sm text-on-surface">
              {user.name}
            </span>
            <span
              id="activeUserRole"
              className="text-label-sm text-on-surface-variant"
            >
              {user.role}
            </span>
          </div>
        </button>

        <nav
          aria-label="Primary"
          className="flex items-center gap-1 overflow-x-auto py-1"
        >
          {(
            [
              { key: 'dashboard', label: 'Dashboard' },
              { key: 'orders', label: 'Orders' },
              { key: 'manufacturers', label: 'Manufacturers' },
            ] as { key: ActiveView; label: string }[]
          ).map((item) => {
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveView(item.key)}
                className={
                  active
                    ? 'px-4 py-2 rounded-[20px] bg-nav-hover text-primary-hover font-semibold whitespace-nowrap transition-colors cursor-pointer text-label-lg'
                    : 'px-4 py-2 rounded-[20px] text-on-surface-variant hover:bg-nav-hover whitespace-nowrap transition-colors cursor-pointer text-label-lg'
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            id="headerSignOutBtn"
            type="button"
            onClick={() => void handleSignOut()}
            aria-label="Sign out to login screen"
            title="Sign out & open Login screen"
            className="w-9 h-9 rounded-full bg-surface border border-border-subtle text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary-hover transition-colors cursor-pointer"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
          <button
            id="openSettingsBtn"
            type="button"
            onClick={() => {
              setSettingsTab('users');
              setSettingsOpen(true);
            }}
            aria-label="Open settings"
            title="Settings, Users & Activity Log"
            className="w-9 h-9 rounded-full bg-surface border border-border-subtle text-on-surface-variant inline-flex items-center justify-center hover:bg-surface-hover hover:text-on-surface transition-colors cursor-pointer"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      <main className="flex flex-col gap-5">
        {/* ================= ORDERS VIEW ================= */}
        {activeView === 'orders' ? (
          <div id="ordersView" className="flex flex-col gap-5">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-body-sm text-on-surface-variant">
                  Track manufacturer reorders and dispatch WhatsApp requests
                </p>
                <h1 className="text-headline-lg text-on-surface">Orders</h1>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="sendWhatsappSheetBtn"
                  type="button"
                  onClick={() => {
                    if (selectedOrders.length === 0) {
                      showToast(
                        'Select at least one order to send via WhatsApp'
                      );
                      return;
                    }
                    setWhatsappSheetOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-5 py-2 rounded-full shadow-[0_2px_10px_rgba(24,24,36,0.06)] transition-transform duration-150 hover:bg-surface-hover hover:-translate-y-px cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-whatsapp-green shrink-0" />
                  <span className="text-label-lg whitespace-nowrap">
                    Send to WhatsApp
                  </span>
                  <span
                    id="whatsappSelectedCountBadge"
                    className={
                      selectedOrders.length > 0
                        ? 'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-surface text-on-surface border border-border-subtle shadow-[0_1px_3px_rgba(24,24,36,0.08)] text-label-sm tabular-nums'
                        : 'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-surface-muted text-on-surface-variant text-label-sm tabular-nums'
                    }
                  >
                    {selectedOrders.length}
                  </span>
                </button>

                <button
                  id="downloadOrderSheetBtn"
                  type="button"
                  onClick={() => {
                    if (selectedOrders.length === 0) {
                      showToast(
                        'Select at least one order to download the A4 Order Sheet'
                      );
                      return;
                    }
                    setOrderSheetOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-5 py-2 rounded-full shadow-[0_2px_10px_rgba(24,24,36,0.06)] transition-transform duration-150 hover:bg-surface-hover hover:-translate-y-px cursor-pointer"
                >
                  <FileText className="w-[18px] h-[18px] text-primary shrink-0" />
                  <span className="text-label-lg whitespace-nowrap">
                    Download Order Sheet
                  </span>
                  <span
                    id="selectedCountBadge"
                    className={
                      selectedOrders.length > 0
                        ? 'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-surface text-on-surface border border-border-subtle shadow-[0_1px_3px_rgba(24,24,36,0.08)] text-label-sm tabular-nums'
                        : 'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-surface-muted text-on-surface-variant text-label-sm tabular-nums'
                    }
                  >
                    {selectedOrders.length}
                  </span>
                </button>

                <button
                  id="newOrderBtn"
                  type="button"
                  onClick={() => {
                    setEditingOrder(null);
                    setOrderFormOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-5 py-2 rounded-full shadow-[0_2px_10px_rgba(24,24,36,0.06)] transition-transform duration-150 hover:bg-surface-hover hover:-translate-y-px cursor-pointer"
                >
                  <Plus className="w-[18px] h-[18px] shrink-0" />
                  <span className="text-label-lg whitespace-nowrap">
                    New order
                  </span>
                </button>
              </div>
            </div>

            {/* Search, Bulk Selection & Pill Filter Row */}
            <section
              aria-label="Filter orders"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
                <label className="relative flex items-center flex-1 min-w-[220px] max-w-[360px]">
                  <span className="sr-only">Search orders</span>
                  <Search
                    className="w-[18px] h-[18px] text-on-surface-variant absolute left-4 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="searchInput"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by SKU, product, or manufacturer..."
                    className="w-full h-11 rounded-full border border-border-subtle/80 bg-surface shadow-[0_2px_10px_rgba(30,20,60,0.04)] pl-11 pr-4 text-body-md text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <label
                  id="bulkSelectBox"
                  className="w-11 h-11 rounded-full border border-border-subtle/80 bg-surface shadow-[0_2px_10px_rgba(30,20,60,0.04)] inline-flex items-center justify-center cursor-pointer hover:bg-surface-hover transition-colors shrink-0"
                  title="Toggle order selection"
                >
                  <input
                    id="toggleSelectModeCheckbox"
                    type="checkbox"
                    checked={selectMode}
                    onChange={(e) => toggleSelectMode(e.target.checked)}
                    className="w-4 h-4 rounded-[4px] border-border-subtle accent-primary cursor-pointer"
                    aria-label="Toggle order selection"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Filter by status"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'Pending', label: 'Pending' },
                      { key: 'Ordered', label: 'Ordered' },
                      { key: 'Partial Delivered', label: 'Partial' },
                      { key: 'Full Delivered', label: 'Delivered' },
                    ] as { key: StatusTabKey; label: string }[]
                  ).map((tab) => {
                    const active = statusTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setStatusTab(tab.key)}
                        className={
                          active
                            ? 'px-4 py-2 rounded-full bg-on-surface text-surface text-label-md shadow-[0_2px_10px_rgba(30,20,60,0.08)] transition-colors whitespace-nowrap cursor-pointer tabular-nums'
                            : 'px-4 py-2 rounded-full bg-surface text-on-surface-variant border border-border-subtle/80 text-label-md hover:bg-surface-hover transition-colors whitespace-nowrap cursor-pointer tabular-nums'
                        }
                      >
                        {tab.label} ({statusCounts[tab.key]})
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center">
                  <span className="sr-only">Filter by manufacturer</span>
                  <select
                    id="manufacturerFilter"
                    value={manufacturerFilter}
                    onChange={(e) => setManufacturerFilter(e.target.value)}
                    className="h-10 rounded-full border border-border-subtle/80 bg-surface px-4 pr-8 text-label-md text-on-surface shadow-[0_2px_10px_rgba(30,20,60,0.04)] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    <option value="all">All manufacturers</option>
                    {manufacturers.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* Outer White Card with Nested Rounded Inner Row Cards */}
            <section
              aria-label="Order manifest list"
              className="bg-surface rounded-[18px] p-5 shadow-[0_4px_20px_rgba(30,20,60,0.06)]"
            >
              {filteredOrders.length > 0 ? (
                <div id="ordersList" className="flex flex-col gap-3">
                  {filteredOrders.map((order) => {
                    const isChecked = selectedIds.has(order.id);
                    return (
                      <div
                        key={order.id}
                        className={`order-row rounded-[10px] bg-surface border shadow-[0_2px_12px_rgba(30,20,60,0.04)] px-5 py-4 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4 hover:bg-surface-hover transition-colors ${
                          isChecked
                            ? 'border-primary/50'
                            : 'border-divider/80'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 w-full lg:w-auto lg:flex-1">
                          {selectMode ? (
                            <label
                              className="inline-flex items-center justify-center shrink-0 cursor-pointer"
                              title="Select order"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleRowSelection(order.id)}
                                className="w-4 h-4 rounded-[4px] border-border-subtle accent-primary cursor-pointer"
                                aria-label={`Select order ${order.sku}`}
                              />
                            </label>
                          ) : null}

                          {order.imageUrl ? (
                            <img
                              src={order.imageUrl}
                              alt={`925 sterling silver ${order.product}`}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 rounded-[10px] object-cover bg-thumb-placeholder shrink-0"
                            />
                          ) : (
                            <div
                              className="w-16 h-16 rounded-[10px] bg-thumb-placeholder text-on-surface-variant inline-flex items-center justify-center shrink-0"
                              aria-hidden="true"
                            >
                              <Gem className="w-[22px] h-[22px]" />
                            </div>
                          )}

                          <div className="flex flex-col gap-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-title-sm text-on-surface tabular-nums">
                                {order.sku}
                              </span>
                              <span className="text-title-sm text-on-surface">
                                {order.product}
                              </span>
                              <span
                                role="status"
                                className={`inline-flex items-center px-3 py-1 rounded-[20px] whitespace-nowrap ${statusBadgeClasses(order.status)}`}
                              >
                                <span className="text-label-sm">
                                  {order.status}
                                </span>
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant tabular-nums">
                              <span>
                                Sizes {order.sizes} · {order.color} ·{' '}
                                {order.totalPcs} pcs
                              </span>
                              <span>·</span>
                              <span>
                                {order.weightPerPc.toFixed(1)} g / pc · Total{' '}
                                {formatWeight(order.totalWeight)}
                              </span>
                              {renderVariance(order)}
                              <span>·</span>
                              <span>{formatShortDate(order.orderDate)}</span>
                              <span>·</span>
                              <span>{order.manufacturer}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setDeliveryOrder(order)}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors cursor-pointer"
                            aria-label={`Update delivery & status for ${order.sku}`}
                            title="Update delivery & status"
                          >
                            <ClipboardCheck className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingOrder(order);
                              setOrderFormOpen(true);
                            }}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors cursor-pointer"
                            aria-label={`Edit ${order.sku}`}
                            title={`Edit ${order.sku}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteOrder(order)}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-negative/10 hover:text-negative transition-colors cursor-pointer"
                            aria-label={`Delete ${order.sku}`}
                            title={`Delete ${order.sku}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryOrder(order)}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors cursor-pointer"
                            aria-label="Order history & bills"
                            title="Order history & bills"
                          >
                            <History className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  id="emptyOrdersState"
                  className="p-8 flex flex-col items-center text-center gap-3"
                >
                  <div
                    className="w-14 h-14 rounded-full bg-nav-hover text-primary inline-flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <Package className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-headline-md text-on-surface">
                      No matching orders
                    </h2>
                    <p className="text-body-sm text-on-surface-variant">
                      Adjust your search or filters, or add a new reorder.
                    </p>
                  </div>
                  <button
                    id="emptyAddBtn"
                    type="button"
                    onClick={() => {
                      setEditingOrder(null);
                      setOrderFormOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-on-surface text-surface px-5 py-2 rounded-full hover:bg-primary-hover cursor-pointer"
                  >
                    <Plus className="w-[18px] h-[18px]" />
                    <span className="text-label-lg">Add your first order</span>
                  </button>
                </div>
              )}
            </section>
          </div>
        ) : null}

        {/* ================= DASHBOARD VIEW ================= */}
        {activeView === 'dashboard' ? (
          <div id="dashboardView" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-body-sm text-on-surface-variant">
                  The Velvet Box · Reorder pipeline at a glance
                </p>
                <h2 className="text-headline-lg text-on-surface">Dashboard</h2>
              </div>
              <button
                type="button"
                onClick={() => openOrdersWithFilter('all')}
                className="inline-flex items-center justify-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-4 py-2 rounded-full shadow-[0_2px_10px_rgba(30,20,60,0.04)] transition-shadow hover:shadow-sm hover:bg-surface-hover cursor-pointer"
              >
                <ReceiptText className="w-4 h-4 text-primary" />
                <span className="text-label-lg">Back to Orders</span>
              </button>
            </div>

            {/* 4-Card Stat Grid */}
            <section
              aria-label="Pipeline metrics"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
            >
              <button
                type="button"
                onClick={() => openOrdersWithFilter('Pending')}
                className="text-left bg-surface rounded-[18px] p-6 shadow-[0_4px_20px_rgba(30,20,60,0.06)] flex flex-col justify-between gap-3 h-full hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-label-md text-on-surface-variant">
                    Pending orders
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Clock className="w-4 h-4" />
                  </span>
                </div>
                <div className="text-display-metric text-on-surface tabular-nums">
                  {dashboardStats.pendingCount}
                </div>
                <span className="text-label-md text-status-pending-text tabular-nums">
                  {dashboardStats.pendingPcs} pcs awaiting WhatsApp
                </span>
              </button>

              <button
                type="button"
                onClick={() => openOrdersWithFilter('Ordered')}
                className="text-left bg-surface rounded-[18px] p-6 shadow-[0_4px_20px_rgba(30,20,60,0.06)] flex flex-col justify-between gap-3 h-full hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-label-md text-on-surface-variant">
                    Ordered
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Truck className="w-4 h-4" />
                  </span>
                </div>
                <div className="text-display-metric text-on-surface tabular-nums">
                  {dashboardStats.orderedCount}
                </div>
                <span className="text-label-md text-status-ordered-text tabular-nums">
                  {dashboardStats.orderedPcs} pcs ·{' '}
                  {formatWeight(dashboardStats.orderedWeight)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openOrdersWithFilter('Partial Delivered')}
                className="text-left bg-surface rounded-[18px] p-6 shadow-[0_4px_20px_rgba(30,20,60,0.06)] flex flex-col justify-between gap-3 h-full hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-label-md text-on-surface-variant">
                    Partial Delivered
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <PieChart className="w-4 h-4" />
                  </span>
                </div>
                <div className="text-display-metric text-on-surface tabular-nums">
                  {dashboardStats.partialCount}
                </div>
                <span className="text-label-md text-status-partial-text tabular-nums">
                  {dashboardStats.partialDeliveredPcs} /{' '}
                  {dashboardStats.partialTotalPcs} pcs delivered
                </span>
              </button>

              <button
                type="button"
                onClick={() => openOrdersWithFilter('all')}
                className="text-left bg-surface rounded-[18px] p-6 shadow-[0_4px_20px_rgba(30,20,60,0.06)] flex flex-col justify-between gap-3 h-full hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-label-md text-on-surface-variant">
                    Total approx weight
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Scale className="w-4 h-4" />
                  </span>
                </div>
                <div className="text-display-metric text-on-surface tabular-nums">
                  {formatWeight(dashboardStats.totalWeight)}
                </div>
                <span className="text-label-md text-on-surface-variant tabular-nums">
                  {formatWeight(dashboardStats.openWeight)} open ·{' '}
                  {dashboardStats.totalPcs} pcs
                </span>
              </button>
            </section>

            {/* Quick Actions Pill Row */}
            <section
              aria-label="Quick actions"
              className="flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => openOrdersWithFilter(undefined, true)}
                className="inline-flex items-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-4 py-2 rounded-full shadow-[0_2px_10px_rgba(30,20,60,0.04)] hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-on-surface-variant" />
                <span className="text-label-lg">New order</span>
              </button>
              <button
                type="button"
                onClick={() => openOrdersWithFilter('all')}
                className="inline-flex items-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-4 py-2 rounded-full shadow-[0_2px_10px_rgba(30,20,60,0.04)] hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <ReceiptText className="w-4 h-4 text-on-surface-variant" />
                <span className="text-label-lg">Orders manifest</span>
              </button>
              <button
                type="button"
                onClick={() => openOrdersWithFilter('Pending')}
                className="inline-flex items-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-4 py-2 rounded-full shadow-[0_2px_10px_rgba(30,20,60,0.04)] hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-whatsapp-green" />
                <span className="text-label-lg">WhatsApp queue</span>
              </button>
            </section>

            {/* 2-Column Bottom Cards */}
            <section
              aria-label="Pipeline overview"
              className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start"
            >
              <div className="bg-surface rounded-[18px] p-6 shadow-[0_4px_20px_rgba(30,20,60,0.06)] flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-headline-md text-on-surface">
                    Recently updated
                  </h3>
                  <button
                    type="button"
                    onClick={() => openOrdersWithFilter('all')}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-border-subtle text-on-surface-variant hover:bg-surface-hover transition-colors cursor-pointer text-label-md"
                  >
                    View all
                  </button>
                </div>
                <div className="flex flex-col gap-3">
                  {orders.slice(0, 4).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => openOrdersWithFilter(o.status)}
                      className="w-full text-left rounded-[10px] bg-surface border border-divider/80 shadow-[0_2px_10px_rgba(30,20,60,0.04)] px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface-hover transition-colors cursor-pointer"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-title-sm text-on-surface tabular-nums">
                            {o.sku}
                          </span>
                          <span className="text-body-md text-on-surface truncate">
                            {o.product}
                          </span>
                        </div>
                        <span className="text-label-md text-on-surface-variant truncate tabular-nums">
                          {o.manufacturer} · {o.totalPcs} pcs
                        </span>
                      </div>
                      <span
                        role="status"
                        className={`inline-flex items-center px-3 py-1 rounded-[20px] whitespace-nowrap shrink-0 text-label-sm ${statusBadgeClasses(o.status)}`}
                      >
                        {o.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-surface rounded-[18px] p-6 shadow-[0_4px_20px_rgba(30,20,60,0.06)] flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-headline-md text-on-surface">
                    Recent batches
                  </h3>
                  <span className="text-label-md text-on-surface-variant truncate">
                    925 Silver
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {orders.slice(0, 4).map((o, idx) => {
                    const BatchIcon = [Package, Diamond, Scale, CheckCircle2][
                      idx % 4
                    ];
                    return (
                      <div
                        key={o.id}
                        className="rounded-[10px] bg-surface border border-divider/80 shadow-[0_2px_10px_rgba(30,20,60,0.04)] px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface-hover transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-9 h-9 rounded-[8px] bg-status-delivered-bg text-positive inline-flex items-center justify-center shrink-0"
                            aria-hidden="true"
                          >
                            <BatchIcon className="w-[18px] h-[18px]" />
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="text-title-sm text-on-surface truncate">
                              {o.product}
                            </span>
                            <span className="text-label-md text-on-surface-variant truncate tabular-nums">
                              {o.totalPcs} pcs · {o.manufacturer}
                            </span>
                          </div>
                        </div>
                        <span className="text-title-sm text-positive tabular-nums shrink-0">
                          {formatWeight(o.totalWeight)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        ) : null}

        {/* ================= MANUFACTURERS VIEW ================= */}
        {activeView === 'manufacturers' ? (
          <div id="manufacturersView" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-body-sm text-on-surface-variant">
                  Each manufacturer&apos;s WhatsApp number — synced with Orders
                  &amp; WhatsApp dispatch
                </p>
                <h2 className="text-headline-lg text-on-surface">
                  Manufacturers
                </h2>
              </div>
              <button
                id="addManufacturerBtn"
                type="button"
                onClick={() => {
                  setEditingManufacturer(null);
                  setManufacturerModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 bg-surface text-on-surface border border-border-subtle/80 px-5 py-2 rounded-full shadow-[0_2px_10px_rgba(24,24,36,0.06)] transition-transform duration-150 hover:bg-surface-hover hover:-translate-y-px cursor-pointer"
              >
                <Plus className="w-[18px] h-[18px]" />
                <span className="text-label-lg">Add manufacturer</span>
              </button>
            </div>

            <section
              aria-label="Manufacturers directory"
              className="bg-surface rounded-[18px] p-5 shadow-[0_4px_20px_rgba(30,20,60,0.06)]"
            >
              <div id="manufacturersList" className="flex flex-col gap-3">
                {manufacturers.map((k) => (
                  <div
                    key={k.id}
                    className="rounded-[10px] bg-surface border border-divider/80 shadow-[0_2px_12px_rgba(30,20,60,0.04)] px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-hover transition-colors"
                  >
                    <div className="flex flex-col gap-1 min-w-[220px]">
                      <span className="text-title-sm text-on-surface">
                        {k.name}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {k.phone}
                      </span>
                      {k.location ? (
                        <span className="inline-flex items-center gap-1 text-label-sm text-on-surface-variant">
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span>{k.location}</span>
                        </span>
                      ) : null}
                    </div>
                    <p className="text-body-sm text-on-surface-variant flex-1 min-w-[220px]">
                      {k.specialty || '925 Sterling Silver manufacturer'}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingManufacturer(k);
                          setManufacturerModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-nav-hover hover:text-primary transition-colors cursor-pointer"
                        aria-label={`Edit ${k.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteManufacturer(k)}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant hover:bg-negative/10 hover:text-negative transition-colors cursor-pointer"
                        aria-label={`Delete ${k.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}
      </main>

      {/* Modals */}
      <OrderFormModal
        open={orderFormOpen}
        editingOrder={editingOrder}
        manufacturers={manufacturers}
        onClose={() => setOrderFormOpen(false)}
        onSave={handleSaveOrder}
        onNotify={showToast}
      />

      <DeliveryModal
        open={deliveryOrder !== null}
        order={deliveryOrder}
        onClose={() => setDeliveryOrder(null)}
        onUpdateOrder={handleUpdateDelivery}
        onNotify={showToast}
      />

      <HistoryModal
        open={historyOrder !== null}
        order={historyOrder}
        onClose={() => setHistoryOrder(null)}
        onNotify={showToast}
      />

      <OrderSheetModal
        open={orderSheetOpen}
        orders={selectedOrders}
        onClose={() => setOrderSheetOpen(false)}
        onDownloadComplete={() => showToast('Successfully downloaded')}
      />

      <WhatsappSheetModal
        open={whatsappSheetOpen}
        orders={selectedOrders}
        manufacturers={manufacturers}
        onClose={() => setWhatsappSheetOpen(false)}
        onDispatch={handleWhatsappDispatch}
        onNotify={showToast}
      />

      <ManufacturerModal
        open={manufacturerModalOpen}
        editing={editingManufacturer}
        onClose={() => setManufacturerModalOpen(false)}
        onSave={handleSaveManufacturer}
        onError={showToast}
      />

      <SettingsModal
        open={settingsOpen}
        initialTab={settingsTab}
        currentUser={user}
        users={users}
        activity={activity}
        onClose={() => setSettingsOpen(false)}
        onRefreshUsers={refreshUsers}
        onRefreshActivity={refreshActivity}
        onSwitchUser={(nextUser) => {
          setUser(nextUser);
          void refreshAllData();
        }}
        onSignOut={handleSignOut}
        onNotify={showToast}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg ? (
          <motion.div
            id="whatsappToast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-surface/85 backdrop-blur-md text-on-surface border border-border-subtle/80 px-5 py-2 shadow-[0_8px_24px_rgba(24,24,36,0.10)] flex items-center gap-2 text-label-md whitespace-nowrap no-print"
          >
            <span
              className="w-5 h-5 rounded-full bg-nav-hover text-primary inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Check className="w-3.5 h-3.5" />
            </span>
            <span id="whatsappToastText">{toastMsg}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
