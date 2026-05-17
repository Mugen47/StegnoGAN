import React from 'react';
import { motion } from 'framer-motion';
import { 
  Settings as SettingsIcon, 
  Shield, 
  Database, 
  Cpu, 
  LogOut, 
  User, 
  Moon, 
  Sun 
} from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useTheme } from '../ThemeContext';
import toast from 'react-hot-toast';

const Settings = () => {
  const { isDark, toggleTheme } = useTheme();
  const user = auth.currentUser;

  // Get the display name or fall back to 'User'
  const userName = user?.displayName || 'User';
  // Get the first initial of the name
  const initial = userName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">System Settings</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Manage your account and engine preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl transition-colors">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4 shadow-lg">
                {initial}
              </div>
              {/* FIXED: Now shows the real username instead of Administrator */}
              <h3 className="text-lg font-bold text-slate-800 dark:text-white capitalize">
                {userName}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 truncate w-full px-2">{user?.email}</p>
              
              <button 
                onClick={handleLogout}
                className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-500/20 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-all font-semibold text-sm"
              >
                <LogOut size={18} /> Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Preferences */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl transition-colors">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <User size={16} /> Appearance & UI
            </h3>

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-400">
                  {isDark ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white">Dark Interface</p>
                  <p className="text-xs text-slate-500">Switch between light and dark modes</p>
                </div>
              </div>
              
              <button 
                onClick={toggleTheme}
                className={`w-12 h-6 rounded-full transition-all relative ${isDark ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isDark ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl transition-colors">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Cpu size={16} /> Engine Status
            </h3>
            
            <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-center">
                    <Shield size={20} className="mx-auto mb-2 text-blue-500" />
                    <p className="text-[10px] uppercase font-bold text-slate-400">ECC Armed</p>
                </div>
                <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-center">
                    <Database size={20} className="mx-auto mb-2 text-purple-500" />
                    <p className="text-[10px] uppercase font-bold text-slate-400">Local DB</p>
                </div>
                <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-center">
                    <Cpu size={20} className="mx-auto mb-2 text-green-500" />
                    <p className="text-[10px] uppercase font-bold text-slate-400">GAN API v3</p>
                </div>
            </div>
            
            <div className="mt-6 p-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-center">
              <p className="text-sm text-slate-500 italic">More advanced engine parameters coming soon.</p>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Settings;