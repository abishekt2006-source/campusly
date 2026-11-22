import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  Home, 
  Compass, 
  Film, 
  Users, 
  Bell, 
  Bookmark, 
  User, 
  PlusSquare, 
  ShieldCheck, 
  Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LeftSidebar() {
  const { user, profile } = useAuth();

  const navItems = [
    { label: 'Home Feed', path: '/', icon: Home },
    { label: 'Explore', path: '/explore', icon: Compass },
    { label: 'Campus Stories', path: '/stories', icon: Film, badge: 'Live' },
    { label: 'Communities', path: '/communities', icon: Users },
    { label: 'Notifications', path: '/notifications', icon: Bell },
    { label: 'Bookmarks', path: '/bookmarks', icon: Bookmark },
    { label: 'My Profile', path: profile?.username ? `/profile/${profile.username}` : '/profile', icon: User },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 sticky top-20 hidden lg:flex flex-col gap-6 py-2 select-none h-[calc(100vh-5.5rem)]">
      
      {/* Navigation Links */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-2.5 rounded-xl font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#161f30]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                    <span className="text-sm">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Quick Action: Create Post */}
      <div className="pt-2">
        <Link
          to="/create-post"
          className="w-full btn-primary py-3 flex items-center justify-center gap-2 shadow-sm"
        >
          <PlusSquare className="w-4 h-4" />
          <span className="font-semibold text-sm">Create Post</span>
        </Link>
      </div>

      {/* Mini Profile Card */}
      {user && profile && (
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex items-center gap-3 shadow-sm transition-colors">
          <img
            src={profile.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile.username}`}
            alt={profile.username}
            className="w-10 h-10 rounded-full object-cover border border-blue-500/40"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{profile.full_name}</p>
              {profile.is_verified && (
                <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" title="Verified College Student" />
              )}
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 truncate">@{profile.username}</p>
            {profile.usn && (
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono">USN: {profile.usn}</p>
            )}
          </div>
        </div>
      )}

    </aside>
  );
}
