'use client';

import { useEffect, useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  Pencil,
  Save,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { ModalShell } from './ModalShell';
import type { ActivityLogRecord, PublicUser } from '@/lib/types';

export type SettingsTab = 'users' | 'login' | 'activity';

interface SettingsModalProps {
  open: boolean;
  initialTab: SettingsTab;
  currentUser: PublicUser;
  users: PublicUser[];
  activity: ActivityLogRecord[];
  onClose: () => void;
  onRefreshUsers: () => Promise<void>;
  onRefreshActivity: (query: string) => Promise<void>;
  onSwitchUser: (user: PublicUser) => void;
  onSignOut: () => Promise<void>;
  onNotify: (msg: string) => void;
}

function AvatarBubble({
  user,
  sizeClass = 'w-10 h-10',
}: {
  user: { name: string; photoUrl?: string };
  sizeClass?: string;
}) {
  const initial = (user.name || 'U').trim().charAt(0).toUpperCase() || 'U';
  if (user.photoUrl) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-nav-hover text-primary text-title-sm inline-flex items-center justify-center overflow-hidden shrink-0`}
      >
        <img
          src={user.photoUrl}
          alt={user.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }
  return (
    <div
      className={`${sizeClass} rounded-full bg-nav-hover text-primary text-title-sm inline-flex items-center justify-center overflow-hidden shrink-0`}
    >
      {initial}
    </div>
  );
}

function SettingsInner({
  initialTab,
  currentUser,
  users,
  activity,
  onClose,
  onRefreshUsers,
  onRefreshActivity,
  onSwitchUser,
  onSignOut,
  onNotify,
}: Omit<SettingsModalProps, 'open'>) {
  const [tab, setTab] = useState<SettingsTab>(initialTab);

  // Create / Edit user form state
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [showUserPassword, setShowUserPassword] = useState(false);
  const [userPhotoUrl, setUserPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingUser, setSavingUser] = useState(false);

  // Switch user login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Activity search state
  const [activityQuery, setActivityQuery] = useState('');

  useEffect(() => {
    if (initialTab === 'users') void onRefreshUsers();
    if (initialTab === 'activity') void onRefreshActivity('');
  }, [initialTab, onRefreshUsers, onRefreshActivity]);

  const handleTabChange = (next: SettingsTab) => {
    setTab(next);
    setLoginError('');
    if (next === 'users') void onRefreshUsers();
    if (next === 'activity') void onRefreshActivity(activityQuery);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        onNotify(err.error || 'Photo upload failed');
        return;
      }
      const data = (await res.json()) as { url: string };
      setUserPhotoUrl(data.url);
    } catch {
      onNotify('Photo upload failed');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const resetUserForm = () => {
    setEditingUserId(null);
    setUserName('');
    setUserEmail('');
    setUserPassword('');
    setShowUserPassword(false);
    setUserPhotoUrl('');
  };

  const startEditUser = (target: PublicUser) => {
    setEditingUserId(target.id);
    setUserName(target.name);
    setUserEmail(target.email);
    setUserPassword('');
    setShowUserPassword(false);
    setUserPhotoUrl(target.photoUrl || '');
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUserId) {
      if (!userName.trim() || !userEmail.trim()) {
        onNotify('Enter employee name and email');
        return;
      }
      setSavingUser(true);
      try {
        const payload: {
          name: string;
          email: string;
          photoUrl: string;
          password?: string;
        } = {
          name: userName.trim(),
          email: userEmail.trim(),
          photoUrl: userPhotoUrl,
        };
        if (userPassword) payload.password = userPassword;
        const res = await fetch(`/api/users/${editingUserId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { user?: PublicUser; error?: string };
        if (!res.ok) {
          onNotify(data.error || 'Could not update profile');
          return;
        }
        const savedName = userName.trim();
        if (data.user && data.user.id === currentUser.id) {
          onSwitchUser(data.user);
        }
        resetUserForm();
        await onRefreshUsers();
        await onRefreshActivity(activityQuery);
        onNotify(`Profile updated for ${savedName}`);
      } finally {
        setSavingUser(false);
      }
      return;
    }

    if (!userName.trim() || !userEmail.trim() || !userPassword) {
      onNotify('Enter employee name, email, and password');
      return;
    }
    setSavingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userName.trim(),
          email: userEmail.trim(),
          password: userPassword,
          photoUrl: userPhotoUrl,
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok) {
        onNotify(data.error || 'Could not create employee profile');
        return;
      }
      const createdName = userName.trim();
      resetUserForm();
      await onRefreshUsers();
      await onRefreshActivity(activityQuery);
      onNotify(`Employee profile created for ${createdName}`);
    } finally {
      setSavingUser(false);
    }
  };

  const handleToggleUserActive = async (target: PublicUser) => {
    const nextActive = target.isActive === false;
    const res = await fetch(`/api/users/${target.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: nextActive }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error || 'Could not update user status');
      return;
    }
    await onRefreshUsers();
    await onRefreshActivity(activityQuery);
    onNotify(`${target.name} ${nextActive ? 'activated' : 'deactivated'}`);
  };

  const handleDeleteUser = async (target: PublicUser) => {
    const res = await fetch(`/api/users/${target.id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      onNotify(data.error || 'Could not remove user');
      return;
    }
    if (editingUserId === target.id) resetUserForm();
    await onRefreshUsers();
    await onRefreshActivity(activityQuery);
    onNotify(`Removed user ${target.name}`);
  };

  const handleSwitchLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setSigningIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setLoginError(
          data.error || 'Invalid email or password. Please check and try again.'
        );
        return;
      }
      onSwitchUser(data.user);
      setLoginEmail('');
      setLoginPassword('');
      setShowLoginPassword(false);
      await onRefreshActivity(activityQuery);
      onClose();
      onNotify(`Signed in as ${data.user.name}`);
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <>
      <header className="flex items-start justify-between gap-4 pb-3 border-b border-divider">
        <div className="flex flex-col gap-1">
          <h2
            id="settingsDialogTitle"
            className="text-headline-md text-on-surface"
          >
            Settings &amp; User Access
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Create employee profiles, sign in with email &amp; password, and
            track all user activity
          </p>
        </div>
        <button
          id="closeSettingsDialogBtn"
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="w-9 h-9 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-surface-hover shrink-0 cursor-pointer"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>

      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex flex-wrap items-center gap-1.5 py-3 border-b border-divider"
      >
        {(
          [
            { key: 'users', label: 'Users & Profiles' },
            { key: 'login', label: 'Login / Switch User' },
            { key: 'activity', label: 'Activity Log' },
          ] as { key: SettingsTab; label: string }[]
        ).map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleTabChange(item.key)}
              className={
                active
                  ? 'px-4 py-2 rounded-full bg-on-surface text-surface text-label-md transition-colors cursor-pointer'
                  : 'px-4 py-2 rounded-full bg-surface-muted text-on-surface-variant text-label-md hover:bg-surface-hover transition-colors cursor-pointer'
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'users' ? (
        <div id="settingsPanelUsers" className="pt-4 flex flex-col gap-4">
          <form
            id="createUserForm"
            noValidate
            onSubmit={handleSaveUser}
            className="rounded-[10px] border border-divider bg-surface-computed p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-title-sm text-on-surface">
                {editingUserId
                  ? `Edit Profile · ${userName || 'Employee'}`
                  : 'Create Employee Profile'}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                Used for software login &amp; audit trail
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-nav-hover text-primary text-title-sm inline-flex items-center justify-center overflow-hidden border border-border-subtle shrink-0">
                  {userPhotoUrl ? (
                    <img
                      src={userPhotoUrl}
                      alt="Employee photo preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>
                      {(userName || 'E').trim().charAt(0).toUpperCase() || 'E'}
                    </span>
                  )}
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-surface border border-border-subtle text-label-md text-on-surface cursor-pointer hover:bg-surface-hover transition-colors">
                  <Camera className="w-4 h-4" />
                  <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    id="userPhotoInput"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-on-surface">
                  Employee Name
                </span>
                <input
                  id="userNameInput"
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-on-surface">Email</span>
                <input
                  id="userEmailInput"
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="e.g. rahul@velvetbox.in"
                  className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-on-surface">Password</span>
                <div className="relative flex items-center">
                  <input
                    id="userPasswordInput"
                    type={showUserPassword ? 'text' : 'password'}
                    required={!editingUserId}
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    placeholder={
                      editingUserId
                        ? 'New password (optional)'
                        : 'Create password'
                    }
                    className="w-full h-10 rounded-[10px] border border-border-subtle bg-surface pl-3 pr-10 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowUserPassword((prev) => !prev)}
                    aria-label={
                      showUserPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute right-2 w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    {showUserPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {editingUserId ? (
                  <span className="text-label-sm text-on-surface-variant">
                    Leave blank to keep current password
                  </span>
                ) : null}
              </label>
            </div>

            <div className="flex items-center justify-end gap-3">
              {editingUserId ? (
                <button
                  type="button"
                  onClick={resetUserForm}
                  className="inline-flex items-center justify-center bg-surface text-on-surface border border-border-subtle px-5 py-2 rounded-full hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <span className="text-label-lg">Cancel</span>
                </button>
              ) : null}
              <button
                type="submit"
                disabled={savingUser || uploadingPhoto}
                className="inline-flex items-center justify-center gap-1.5 bg-on-surface text-surface px-5 py-2 rounded-full hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-60"
              >
                {editingUserId ? (
                  <Save className="w-4 h-4" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span className="text-label-lg">
                  {savingUser
                    ? 'Saving...'
                    : editingUserId
                      ? 'Save Changes'
                      : 'Create User Profile'}
                </span>
              </button>
            </div>
          </form>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-title-sm text-on-surface">
                Registered Employees
              </span>
              <span
                id="usersCountBadge"
                className="text-label-sm text-on-surface-variant tabular-nums"
              >
                {users.length} {users.length === 1 ? 'user' : 'users'}
              </span>
            </div>
            <div id="usersList" className="flex flex-col gap-2">
              {users.map((u) => {
                const isLogged =
                  currentUser.email.toLowerCase() === u.email.toLowerCase();
                const isActive = u.isActive !== false;
                return (
                  <div
                    key={u.id}
                    className={`rounded-[10px] border border-divider bg-surface px-4 py-3 flex flex-wrap items-center justify-between gap-3${isActive ? '' : ' opacity-75'}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBubble user={u} />
                      <div className="flex flex-col min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-title-sm text-on-surface truncate">
                            {u.name}
                          </span>
                          {isLogged ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-[20px] bg-status-delivered-bg text-status-delivered-text text-label-sm">
                              Active
                            </span>
                          ) : !isActive ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-[20px] bg-status-pending-bg text-status-pending-text text-label-sm">
                              Deactivated
                            </span>
                          ) : null}
                        </div>
                        <span className="text-body-sm text-on-surface-variant truncate">
                          {u.email}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {!isLogged && isActive ? (
                        <button
                          type="button"
                          onClick={() => {
                            setTab('login');
                            setLoginEmail(u.email);
                            setLoginPassword('');
                          }}
                          className="px-3 py-1 rounded-full bg-surface-muted text-on-surface text-label-sm hover:bg-nav-hover hover:text-primary transition-colors cursor-pointer"
                        >
                          Login
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => startEditUser(u)}
                        aria-label={`Edit ${u.name}`}
                        title={`Edit ${u.name}`}
                        className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {!isLogged ? (
                        <button
                          type="button"
                          onClick={() => void handleToggleUserActive(u)}
                          className={
                            isActive
                              ? 'px-3 py-1 rounded-full bg-surface-muted text-on-surface-variant text-label-sm hover:bg-status-pending-bg hover:text-status-pending-text transition-colors cursor-pointer'
                              : 'px-3 py-1 rounded-full bg-status-delivered-bg text-status-delivered-text text-label-sm hover:opacity-90 transition-colors cursor-pointer'
                          }
                        >
                          {isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      ) : null}
                      {users.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => void handleDeleteUser(u)}
                          aria-label={`Remove ${u.name}`}
                          title={`Delete ${u.name}`}
                          className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-negative/10 hover:text-negative transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'login' ? (
        <div id="settingsPanelLogin" className="pt-4 flex flex-col gap-4">
          <div
            id="currentSessionCard"
            className="rounded-[10px] border border-divider bg-surface-computed p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <AvatarBubble user={currentUser} sizeClass="w-12 h-12" />
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span
                    id="sessionUserName"
                    className="text-title-sm text-on-surface"
                  >
                    {currentUser.name}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[20px] bg-status-delivered-bg text-status-delivered-text text-label-sm">
                    Logged In
                  </span>
                </div>
                <span
                  id="sessionUserEmail"
                  className="text-body-sm text-on-surface-variant"
                >
                  {currentUser.email}
                </span>
              </div>
            </div>
            <button
              id="logoutBtn"
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-border-subtle text-label-md text-on-surface hover:bg-negative/10 hover:text-negative hover:border-negative/30 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          <form
            id="userLoginForm"
            noValidate
            onSubmit={handleSwitchLogin}
            className="rounded-[10px] border border-divider bg-surface p-4 flex flex-col gap-3"
          >
            <span className="text-title-sm text-on-surface">
              Sign In with Employee Email &amp; Password
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-on-surface">Email</span>
                <input
                  id="loginEmailInput"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Enter registered email"
                  className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-on-surface">Password</span>
                <div className="relative flex items-center">
                  <input
                    id="loginPasswordInput"
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter exact password"
                    className="w-full h-10 rounded-[10px] border border-border-subtle bg-surface pl-3 pr-10 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={
                      showLoginPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute right-2 w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </label>
            </div>
            {loginError ? (
              <p id="loginErrorText" className="text-label-sm text-negative">
                {loginError}
              </p>
            ) : null}
            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={signingIn}
                className="inline-flex items-center justify-center gap-1.5 bg-primary text-surface px-5 py-2 rounded-full hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span className="text-label-lg">
                  {signingIn ? 'Signing In...' : 'Sign In'}
                </span>
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {tab === 'activity' ? (
        <div id="settingsPanelActivity" className="pt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-title-sm text-on-surface">
                User Activity Timeline
              </span>
              <span
                id="activityCountBadge"
                className="inline-flex items-center px-3 py-1 rounded-[20px] bg-surface-muted text-on-surface-variant text-label-sm tabular-nums"
              >
                {activity.length} {activity.length === 1 ? 'event' : 'events'}
              </span>
            </div>
            <label className="relative flex items-center min-w-[220px]">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none" />
              <input
                id="activitySearchInput"
                type="search"
                value={activityQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setActivityQuery(val);
                  void onRefreshActivity(val);
                }}
                placeholder="Filter by user or action..."
                className="w-full h-9 rounded-full border border-border-subtle bg-surface pl-9 pr-3 text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </div>

          <div id="activityLogList" className="flex flex-col gap-2">
            {activity.length === 0 ? (
              <div className="rounded-[10px] border border-divider bg-surface-computed p-5 text-center text-body-sm text-on-surface-variant">
                No user activity recorded yet. Create, edit, or dispatch an
                order to see it logged with user name, date, and time.
              </div>
            ) : (
              activity.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[10px] border border-divider bg-surface px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarBubble
                      user={{ name: item.userName, photoUrl: item.userPhoto }}
                      sizeClass="w-9 h-9"
                    />
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-title-sm text-on-surface">
                          {item.userName}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[20px] bg-surface-muted text-on-surface text-label-sm">
                          {item.actionType}
                        </span>
                      </div>
                      <span className="text-body-sm text-on-surface-variant">
                        {item.details}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end text-label-sm text-on-surface-variant tabular-nums shrink-0">
                    <span className="text-on-surface font-medium">
                      {item.dateStr}
                    </span>
                    <span>{item.timeStr}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

export function SettingsModal({
  open,
  initialTab,
  currentUser,
  users,
  activity,
  onClose,
  onRefreshUsers,
  onRefreshActivity,
  onSwitchUser,
  onSignOut,
  onNotify,
}: SettingsModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-[820px]"
      ariaLabelledBy="settingsDialogTitle"
      className="p-6"
    >
      {open ? (
        <SettingsInner
          key={initialTab}
          initialTab={initialTab}
          currentUser={currentUser}
          users={users}
          activity={activity}
          onClose={onClose}
          onRefreshUsers={onRefreshUsers}
          onRefreshActivity={onRefreshActivity}
          onSwitchUser={onSwitchUser}
          onSignOut={onSignOut}
          onNotify={onNotify}
        />
      ) : null}
    </ModalShell>
  );
}
