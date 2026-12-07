import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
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
  ShieldCheck,
  UserCheck,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { listNotifications, markNotificationRead } from '../services/firestoreData';
import type { NotificationItem } from '../types/campusiq';

export function WorkspaceLayout() {
  const { profile, firebaseUser, signOutUser } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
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

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/chat', label: 'AI Assistant', icon: MessageSquare },
    { to: '/academics', label: 'Academics', icon: BookOpen },
    { to: '/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/events', label: 'Events', icon: Calendar },
    { to: '/tickets', label: 'Support Desk', icon: LifeBuoy },
    { to: '/resources', label: 'Resources', icon: FolderOpen },
    { to: '/career', label: 'Career Navigator', icon: Compass },
  ];

  if (profile?.role === 'FACULTY' || profile?.role === 'ADMIN') {
    navItems.push({ to: '/faculty', label: 'Faculty Desk', icon: UserCheck });
  }
  if (profile?.role === 'ADMIN') {
    navItems.push({ to: '/admin', label: 'Admin Console', icon: ShieldCheck });
  }

  const currentNav = navItems.find((item) => location.pathname.startsWith(item.to));
  const pageLabel =
    currentNav?.label ??
    (location.pathname.startsWith('/profile') ? 'Profile Settings' : 'Workspace');

  const roleLabel =
    profile?.role === 'ADMIN'
      ? 'Administrator'
      : profile?.role === 'FACULTY'
        ? 'Faculty'
        : 'Student';

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#111A2E] border-r border-slate-400/15">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-400/15 shrink-0">
        <Link
          to="/dashboard"
          className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap"
        >
          CampusIQ
        </Link>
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
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-400/15 space-y-1 shrink-0">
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
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#F8FAFC] truncate">
              {profile?.displayName || 'Campus Member'}
            </p>
            <p className="text-xs text-[#94A3B8] truncate">
              {roleLabel} · {profile?.department || 'General'}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#94A3B8] hover:text-red-300 hover:bg-[#16213A] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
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
