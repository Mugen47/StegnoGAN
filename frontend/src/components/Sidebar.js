import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Lock, Unlock, History, Settings, Shield, Sun, Moon, LogOut } from 'lucide-react';
import { useTheme } from '../ThemeContext'; 
import { auth } from '../firebase'; // Import Firebase Auth
import { signOut } from 'firebase/auth';
import toast from 'react-hot-toast';

const Sidebar = () => {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const navItems = [
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/encode', name: 'Encode (Hide)', icon: Lock },
    { path: '/decode', name: 'Decode (Extract)', icon: Unlock },
    { path: '/history', name: 'History Logs', icon: History },
    { path: '/settings', name: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Successfully logged out");
    } catch (error) {
      toast.error("Error signing out");
    }
  };

  // Get current user details
  const user = auth.currentUser;
  const userName = user?.displayName || "Active User";
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <div className="w-64 bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 h-full flex flex-col transition-all duration-300 relative z-20 shadow-2xl">
      
      {/* Logo Section */}
      <div className="h-24 flex items-center px-6 border-b border-slate-200 dark:border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 dark:bg-blue-600/20 p-2.5 rounded-xl border border-blue-200 dark:border-blue-500/30 shadow-sm">
            <Shield className="text-blue-600 dark:text-blue-400 w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent tracking-wider">
            STEGOGAN
          </h1>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname.includes(item.path);
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden
                ${isActive
                  ? 'bg-blue-50 dark:bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                }`}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 dark:bg-blue-500 rounded-r-full shadow-[0_0_12px_rgba(37,99,235,0.5)] dark:shadow-[0_0_12px_rgba(59,130,246,1)]"></div>
              )}

              <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110 drop-shadow-sm' : 'group-hover:scale-110'}`} />
              <span className="font-semibold tracking-wide">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Theme Toggle, Logout & Profile */}
      <div className="p-5 border-t border-slate-200 dark:border-slate-800/60 flex flex-col gap-3">
        
        {/* THEME TOGGLE BUTTON */}
        <button 
          onClick={toggleTheme}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300 font-medium text-sm shadow-sm"
        >
          {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-600" />}
          {isDark ? "Switch to Light" : "Switch to Dark"}
        </button>

        {/* LOGOUT BUTTON */}
        <button 
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-500/5 hover:bg-red-100 dark:hover:bg-red-500/10 transition-colors text-red-600 dark:text-red-400 font-medium text-sm"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>

        {/* USER PROFILE SECTION */}
        <div className="flex items-center gap-3 px-4 py-3 bg-slate-100 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 shadow-inner mt-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
            {userInitial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-200 truncate capitalize">
              {userName}
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 flex items-center font-medium mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.4)]"></span>
              Online
            </p>
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default Sidebar;