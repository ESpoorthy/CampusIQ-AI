import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  BookOpenCheck,
  BrainCircuit,
  Gamepad2,
  Layers3,
  TrendingUp,
  PanelLeftClose,
  PanelLeftOpen,
  BookOpen,
  Calendar,
  Compass,
  FolderOpen,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCircle,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { listNotifications, markNotificationRead } from '../services/firestoreData';
import type { NotificationItem } from '../types/campusiq';

export function WorkspaceLayout() {
  const { profile, firebaseUser, knownAccounts, switchAccount, signOutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [learningExpanded, setLearningExpanded] = useState(() => window.location.pathname.startsWith('/learning'));
  const [notifOpen, setNotifOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!firebaseUser) return;
    listNotifications(firebaseUser.uid)
      .then(setNotifications)
      .catch((err) => console.warn('Could not load notifications:', err));
  }, [firebaseUser, location.pathname]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const compactSidebar = sidebarCollapsed && !mobileOpen;

  const handleMarkRead = async (notif: NotificationItem) => {
    if (!notif.read) {
      await markNotificationRead(notif.id, true);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
      );
    }
    if (notif.link) {
      setNotifOpen(false);
      navigate(notif.link);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    notify('Signed out', 'Your CampusIQ session has been closed.', 'info');
    navigate('/');
  };

  const handleMultiUserLogin = async (emailHint?: string) => {
    setSwitchingAccount(true);
    try {
      await switchAccount(emailHint);
      setSwitcherOpen(false);
      notify('Account switched', 'Signed into the selected CampusIQ account.', 'success');
      navigate('/dashboard');
    } catch (err) {
      notify(
        'Switch cancelled',
        err instanceof Error ? err.message : 'Unable to switch accounts.',
        'info',
      );
    } finally {
      setSwitchingAccount(false);
    }
  };

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/chat', label: 'AI Assistant', icon: MessageSquare },
    { to: '/academics', label: 'Academics', icon: BookOpen },
    { to: '/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/events', label: 'Events', icon: Calendar },
    { to: '/tickets', label: 'Support Desk', icon: LifeBuoy },
    { to: '/resources', label: 'Resources', icon: FolderOpen },
    { to: '/career', label: 'Career Navigator', icon: Compass },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  if (profile?.role === 'FACULTY' || profile?.role === 'ADMIN') {
    navItems.push({ to: '/faculty', label: 'Faculty Desk', icon: UserCheck });
  }
  if (profile?.role === 'ADMIN') {
    navItems.push({ to: '/admin', label: 'Admin Console', icon: ShieldCheck });
  }

  const currentNav = navItems.find((item) => item.to !== '/career' && location.pathname.startsWith(item.to)) || navItems.find((item) => item.to === '/career' && (location.pathname === '/career' || location.pathname.startsWith('/career/')));
  const learningItems = [
    { to: '/learning/ai-for-engineers', label: 'AI for Engineers', icon: BrainCircuit },
    { to: '/learning/subjects', label: 'Explore Subjects', icon: BookOpenCheck },
    { to: '/learning/tutor', label: 'Engineering AI Tutor', icon: MessageSquare },
    { to: '/learning/games', label: 'Interactive Learning', icon: Gamepad2 },
    { to: '/learning/flashcards', label: 'Flashcards', icon: Layers3 },
    { to: '/learning/progress', label: 'Learning Progress', icon: TrendingUp },
  ];
  const pageLabel =
    currentNav?.label ??
    (location.pathname.startsWith('/profile')
      ? 'Profile'
      : location.pathname.startsWith('/learning')
        ? learningItems.find(item => location.pathname === item.to)?.label ?? 'Learning Hub'
        : location.pathname.startsWith('/settings')
        ? 'Settings'
        : 'Workspace');

  const roleLabel =
    profile?.role === 'ADMIN'
      ? 'Administrator'
      : profile?.role === 'FACULTY'
        ? 'Faculty'
        : 'Student';

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#111A2E] border-r border-slate-400/15">
      <div className={`h-16 ${compactSidebar ? 'px-3' : 'px-5'} flex items-center justify-between border-b border-slate-400/15 shrink-0`}>
        <Link
          to="/dashboard"
          className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap"
        >
          {!compactSidebar && 'CampusIQ'}
        </Link>
        <button type="button" onClick={() => setSidebarCollapsed(v => !v)} className="hidden lg:flex p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#16213A]" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {compactSidebar ? <PanelLeftOpen className="w-4 h-4"/> : <PanelLeftClose className="w-4 h-4"/>}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#16213A]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#8B5CF6]/15 text-[#F8FAFC] border border-[#8B5CF6]/35'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#16213A] border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              {!compactSidebar && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
        <div className="pt-1">
          <button type="button" onClick={() => setLearningExpanded(v => !v)} aria-expanded={learningExpanded} title="Learning Hub" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${location.pathname.startsWith('/learning') ? 'text-[#F8FAFC] bg-[#8B5CF6]/10' : 'text-[#C4B5FD] hover:bg-[#16213A]'}`}>
            <BookOpenCheck className="w-4 h-4 shrink-0" aria-hidden="true"/>{!compactSidebar && <><span className="flex-1 text-left">Learning Hub</span>{learningExpanded ? <ChevronDown className="w-4 h-4"/> : <ChevronRight className="w-4 h-4"/>}</>}
          </button>
          {learningExpanded && <div className={`mt-1 space-y-1 ${compactSidebar ? '' : 'ml-3 border-l border-slate-400/15 pl-2'}`}>
            {learningItems.map(item => { const Icon=item.icon; return <NavLink key={item.to} to={item.to} title={item.label} className={({isActive})=>`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${isActive?'bg-[#8B5CF6]/15 text-white':'text-[#94A3B8] hover:text-white hover:bg-[#16213A]'}`}><Icon className="w-4 h-4 shrink-0" aria-hidden="true"/>{!compactSidebar&&<span className="truncate">{item.label}</span>}</NavLink>; })}
          </div>}
        </div>
      </nav>

      <div className="p-3 border-t border-slate-400/15 space-y-1.5 shrink-0 relative">
        {switcherOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-2 rounded-xl bg-[#0B1020] border border-slate-400/20 shadow-2xl overflow-hidden z-40">
            <div className="px-3.5 py-2.5 border-b border-slate-400/15 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F8FAFC]">Multi-User Login</span>
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                className="text-[11px] text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Close
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-400/10">
              {knownAccounts.map((acc) => {
                const isActive = acc.uid === profile?.uid;
                return (
                  <button
                    key={acc.uid}
                    type="button"
                    disabled={isActive || switchingAccount}
                    onClick={() => handleMultiUserLogin(acc.email)}
                    className={`w-full text-left px-3.5 py-2.5 transition-colors ${
                      isActive
                        ? 'bg-[#16213A]/60 cursor-default'
                        : 'hover:bg-[#16213A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#F8FAFC] truncate">
                        {acc.displayName}
                      </span>
                      <span className="font-mono text-[10px] text-[#22D3EE] shrink-0">
                        {isActive ? 'Active' : acc.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#94A3B8] truncate">{acc.email}</p>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={switchingAccount}
              onClick={() => handleMultiUserLogin()}
              className="w-full px-3.5 py-2.5 border-t border-slate-400/15 bg-[#111A2E] hover:bg-[#16213A] text-xs font-medium text-[#C4B5FD] flex items-center justify-center gap-2 transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{switchingAccount ? 'Opening Google...' : 'Add / Sign in Another User'}</span>
            </button>
          </div>
        )}

        <Link
          to="/profile"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#16213A] transition-colors"
        >
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-slate-400/20 shrink-0"
            />
          ) : (
            <UserCircle className="w-8 h-8 text-[#C4B5FD] shrink-0" />
          )}
          {!compactSidebar && <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#F8FAFC] truncate">
              {profile?.displayName || 'Campus Member'}
            </p>
            <p className="text-xs text-[#94A3B8] truncate">
              {roleLabel} · {profile?.department || 'General'}
            </p>
          </div>}
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex-1 flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#94A3B8] hover:text-red-300 hover:bg-[#16213A] transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!compactSidebar && <span>Sign Out</span>}
          </button>

          <button
            type="button"
            onClick={() => setSwitcherOpen((prev) => !prev)}
            title="Multi-User Login / Switch Account"
            aria-label="Multi-User Login / Switch Account"
            aria-expanded={switcherOpen}
            className={`p-2 rounded-lg border transition-colors shrink-0 min-h-[38px] min-w-[38px] flex items-center justify-center ${
              switcherOpen
                ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#F8FAFC]'
                : 'bg-[#0B1020] hover:bg-[#16213A] border-slate-400/15 text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block ${compactSidebar ? 'w-[72px]' : 'w-[260px]'} shrink-0 sticky top-0 h-screen transition-[width] duration-200`}>
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 sticky top-0 z-30 bg-[#0B1020]/90 backdrop-blur-md border-b border-slate-400/15 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111A2E] min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#94A3B8] hidden sm:inline whitespace-nowrap">CampusIQ</span>
              <span className="text-[#94A3B8] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-[#F8FAFC] truncate">{pageLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 relative">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-lg bg-[#111A2E] hover:bg-[#16213A] border border-slate-400/15 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#8B5CF6]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative p-2.5 rounded-lg bg-[#111A2E] border border-slate-400/15 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="ml-1.5 text-xs font-mono text-[#22D3EE] tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <Link
              to="/chat"
              className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Ask CampusIQ
            </Link>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 sm:w-96 rounded-xl bg-[#111A2E] border border-slate-400/20 shadow-2xl overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-slate-400/15 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#F8FAFC]">Notifications</span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-400/10">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-sm text-[#94A3B8]">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => handleMarkRead(n)}
                        className={`w-full text-left p-4 hover:bg-[#16213A] transition-colors ${
                          n.read ? 'opacity-70' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8] mb-1">
                          <span>{n.category}</span>
                          <span>{n.read ? 'Read' : 'Unread'}</span>
                        </div>
                        <p className="text-sm font-medium text-[#F8FAFC]">{n.title}</p>
                        <p className="text-xs text-[#94A3B8] mt-1 line-clamp-2">{n.body}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1320px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
