import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Cpu, Key, Lock, Unlock, Activity, User, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { auth } from '../firebase'; // Import Firebase Auth

const Dashboard = () => {
  // Get the user's display name or fallback to 'User'
  const userName = auth.currentUser?.displayName || 'User';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
      className="space-y-8 relative z-10"
    >
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <User size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
              Welcome back, <span className="text-blue-600 dark:text-blue-400 capitalize">{userName}</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">The StegoGAN engine is ready for your next operation.</p>
          </div>
        </div>
        <div className="bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400 px-4 py-2 rounded-full flex items-center text-sm font-semibold shadow-sm border border-green-200 dark:border-green-500/20">
          <Activity className="w-4 h-4 mr-2 animate-pulse" />
          AI Engine Online
        </div>
      </div>

      {/* Engine Specifications */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl flex items-center transition-all hover:shadow-md dark:hover:shadow-2xl hover:border-blue-300 dark:hover:border-blue-500/50 group">
          <div className="bg-blue-50 dark:bg-blue-500/10 p-4 rounded-xl mr-4 border border-blue-100 dark:border-blue-500/20 group-hover:scale-110 transition-transform">
            <Cpu className="text-blue-600 dark:text-blue-400 w-7 h-7" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">Architecture</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">Advanced GAN</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl flex items-center transition-all hover:shadow-md dark:hover:shadow-2xl hover:border-purple-300 dark:hover:border-purple-500/50 group">
          <div className="bg-purple-50 dark:bg-purple-500/10 p-4 rounded-xl mr-4 border border-purple-100 dark:border-purple-500/20 group-hover:scale-110 transition-transform">
            <Shield className="text-purple-600 dark:text-purple-400 w-7 h-7" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">Security</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">x3 ECC Armor</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl flex items-center transition-all hover:shadow-md dark:hover:shadow-2xl hover:border-pink-300 dark:hover:border-pink-500/50 group">
          <div className="bg-pink-50 dark:bg-pink-500/10 p-4 rounded-xl mr-4 border border-pink-100 dark:border-pink-500/20 group-hover:scale-110 transition-transform">
            <Zap className="text-pink-600 dark:text-pink-400 w-7 h-7" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">Capacity</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">256-bit Secure</p>
          </div>
        </div>
      </div>

      {/* Quick Actions Card */}
      <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl relative overflow-hidden">
        <div className="hidden dark:block absolute -bottom-32 -left-32 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center mb-8 relative z-10">
          <Shield className="mr-2 text-blue-500" size={20} /> Secure Operations
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
          <Link 
            to="/encode" 
            className="block p-8 bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl hover:border-blue-400 dark:hover:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-slate-800/80 transition-all group text-center cursor-pointer shadow-sm"
          >
            <div className="bg-blue-100 dark:bg-blue-500/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform border border-blue-200 dark:border-blue-500/20 shadow-sm dark:shadow-[0_0_15px_rgba(59,130,246,0.2)]">
              <Lock className="text-blue-600 dark:text-blue-400 w-10 h-10" />
            </div>
            <h4 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Encode Message</h4>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
              Upload a cover image and secretly embed your data into its pixels using GAN.
            </p>
          </Link>

          <Link 
            to="/decode" 
            className="block p-8 bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl hover:border-purple-400 dark:hover:border-purple-500/50 hover:bg-purple-50 dark:hover:bg-slate-800/80 transition-all group text-center cursor-pointer shadow-sm"
          >
            <div className="bg-purple-100 dark:bg-purple-500/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform border border-purple-200 dark:border-purple-500/20 shadow-sm dark:shadow-[0_0_15px_rgba(168,85,247,0.2)]">
              <Unlock className="text-purple-600 dark:text-purple-400 w-10 h-10" />
            </div>
            <h4 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Decode Message</h4>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
              Upload a stego-image to extract the hidden message through the GAN decoder.
            </p>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;