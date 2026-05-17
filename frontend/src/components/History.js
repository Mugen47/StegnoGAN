import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Lock, Unlock, Trash2, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

const History = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const savedLogs = JSON.parse(localStorage.getItem('stego_logs') || '[]');
    setLogs(savedLogs);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem('stego_logs');
    setLogs([]);
    toast.success("History logs cleared.", { style: { background: '#1e293b', color: '#fff' }});
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
      className="space-y-6 relative z-10"
    >
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Operation Logs</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Review your most recent Steganography operations.</p>
        </div>
        {logs.length > 0 && (
          <button 
            onClick={clearHistory}
            className="flex items-center text-sm px-4 py-2 bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-500/20 border border-red-200 dark:border-red-500/20 rounded-lg transition-colors shadow-sm"
          >
            <Trash2 size={16} className="mr-2" /> Clear Logs
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl relative overflow-hidden min-h-[500px] transition-colors">
        <div className="hidden dark:block absolute -bottom-32 -right-32 w-64 h-64 bg-slate-700/20 rounded-full blur-3xl pointer-events-none"></div>

        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-24 text-slate-500 z-10 relative">
            <Clock size={48} className="mb-4 opacity-30 text-slate-400 dark:text-slate-600" />
            <p className="text-lg font-medium text-slate-700 dark:text-slate-400">No operations recorded yet.</p>
            <p className="text-sm mt-1 text-slate-500 dark:text-slate-600">Encode or Decode an image to see it here.</p>
          </div>
        ) : (
          <div className="space-y-4 z-10 relative">
            {logs.map((log) => (
              <motion.div 
                key={log.id}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                className="bg-slate-50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700 p-5 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between hover:border-blue-300 dark:hover:border-slate-500 transition-all shadow-sm dark:shadow-md hover:shadow-md dark:hover:shadow-lg"
              >
                <div className="flex items-center gap-4 shrink-0">
                  <div className={`p-3 rounded-lg border shadow-inner ${log.action === 'ENCODE' ? 'bg-blue-100 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400' : 'bg-purple-100 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/30 text-purple-600 dark:text-purple-400'}`}>
                    {log.action === 'ENCODE' ? <Lock size={24} /> : <Unlock size={24} />}
                  </div>
                  <div>
                    <p className="text-slate-800 dark:text-white font-bold tracking-wide">{log.action === 'ENCODE' ? 'Message Encoded' : 'Message Extracted'}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center mt-1">
                      <Clock size={12} className="mr-1" /> {log.date}
                    </p>
                  </div>
                </div>

                <div className="flex-1 bg-white dark:bg-slate-950/60 p-3 rounded-lg border border-slate-200 dark:border-slate-800 w-full md:w-auto shadow-sm dark:shadow-inner">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Payload:</p>
                  <p className="font-mono text-green-700 dark:text-green-400 truncate max-w-xs md:max-w-md">
                    {log.payload || "N/A"}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0 mt-2 md:mt-0">
                  {log.action === 'ENCODE' ? (
                    <>
                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-blue-700 dark:text-blue-400 font-bold">PSNR: {log.psnr} dB</p>
                        <p className="text-xs text-slate-600 dark:text-slate-500">Encrypted Image</p>
                      </div>
                      <img src={log.image} alt="Stego" className="w-12 h-12 rounded-lg object-cover border-2 border-slate-300 dark:border-slate-600 shadow-sm" />
                    </>
                  ) : (
                    <div className="flex items-center gap-3 text-right">
                      <div className="hidden sm:block">
                        <p className="text-xs text-green-700 dark:text-green-400 font-bold">Conf: {log.confidence}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-500">AI Decoded</p>
                      </div>
                      <ShieldAlert size={32} className="text-green-600/50 dark:text-green-500/50" />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default History;