import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, 
  LineChart, Line, BarChart, Bar, Cell 
} from 'recharts';
import { Upload, Lock, Loader2, Download, Zap, Activity, ShieldCheck, ShieldAlert } from 'lucide-react';

const Encoder = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Simulation data for GAN Training Losses
  const trainingLogs = [
    { epoch: 'E1', gen: 0.82, disc: 0.15, dist: 0.12 },
    { epoch: 'E2', gen: 0.65, disc: 0.28, dist: 0.08 },
    { epoch: 'E3', gen: 0.42, disc: 0.45, dist: 0.05 },
    { epoch: 'E4', gen: 0.28, disc: 0.52, dist: 0.03 },
    { epoch: 'E5', gen: 0.21, disc: 0.58, dist: 0.02 },
  ];

  const onDrop = useCallback(acceptedFiles => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null); 
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, maxFiles: 1 });

  const handleEncode = async () => {
    if (!file || !message) return toast.error("Image and Message required.");
    setLoading(true);
    const toastId = toast.loading("GAN Engine: Initializing Neural Embedding...");

    const formData = new FormData();
    formData.append('image', file);
    formData.append('message', message);

    try {
      // Swapped to relative path for seamless local/cloud environment transition
      const response = await axios.post('/api/encode', formData);
      setResult(response.data);
      toast.success("Encoding Complete", { id: toastId });

      // Save operation parameters to browser localStorage for the history log
      const existingLogs = JSON.parse(localStorage.getItem('stego_logs') || '[]');
      const newLog = {
        id: Date.now(),
        action: 'ENCODE',
        date: new Date().toLocaleString(),
        payload: message,
        psnr: response.data.psnr,
        image: response.data.stego_image_base64
      };
      localStorage.setItem('stego_logs', JSON.stringify([newLog, ...existingLogs]));

    } catch (err) {
      toast.error("Encryption Failed", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-10">
      {/* Header Section */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-blue-600/20 rounded-2xl border border-blue-500/30">
          <Zap className="text-blue-600 dark:text-cyan-400" size={28} />
        </div>
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter italic">Neural Encoder</h2>
          <p className="text-slate-600 dark:text-slate-400 font-bold text-sm uppercase tracking-widest">ECC-Protected Stealth Mode</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* LEFT COLUMN: INPUT PANEL */}
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[3rem] border border-slate-300 dark:border-slate-800 shadow-2xl space-y-8">
          <div {...getRootProps()} className={`border-2 border-dashed rounded-[2.5rem] h-72 flex flex-col items-center justify-center cursor-pointer transition-all ${isDragActive ? 'border-blue-500 bg-blue-50/50' : 'border-slate-400 dark:border-slate-700 hover:border-cyan-500'}`}>
            <input {...getInputProps()} />
            {preview ? (
              <img src={preview} className="max-h-60 object-contain rounded-2xl shadow-2xl border border-white/20" alt="Preview" />
            ) : (
              <div className="text-center">
                <Upload size={56} className="mx-auto mb-4 text-slate-800 dark:text-cyan-500 opacity-60"/>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white">Initialize Cover Image</p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-[11px] font-black uppercase text-slate-900 dark:text-cyan-400 tracking-widest px-2">
              <span>Secret Payload</span>
              <span>{message.length} / 10</span>
            </div>
            <input 
              type="text" value={message} onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter text..." maxLength={10}
              className="w-full px-8 py-5 bg-slate-200/50 dark:bg-slate-800/50 rounded-[1.5rem] outline-none focus:ring-2 focus:ring-blue-500 font-black text-slate-900 dark:text-white placeholder-slate-500 shadow-inner text-lg"
            />
          </div>

          <button onClick={handleEncode} disabled={loading} className="w-full bg-slate-900 dark:bg-blue-600 py-5 rounded-[1.5rem] text-white font-black hover:scale-[1.02] transition-all shadow-2xl flex items-center justify-center gap-4 text-lg">
            {loading ? <Loader2 className="animate-spin"/> : <Lock size={22}/>}
            {loading ? 'PROCESSING NEURAL MAP...' : 'ENCODE & PROTECT'}
          </button>
        </div>

        {/* RIGHT COLUMN: OUTPUT PANEL & DIAGNOSTICS */}
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[3rem] border border-slate-300 dark:border-slate-800 shadow-2xl flex flex-col min-h-[600px]">
          {result ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6 flex-1 flex flex-col">
              
              {/* Stego Image Result */}
              <div className="bg-slate-200/50 dark:bg-slate-950/50 rounded-[2.5rem] p-6 flex items-center justify-center border border-slate-300 dark:border-slate-800 shadow-inner overflow-hidden">
                <img src={result.stego_image_base64} alt="Result" className="max-h-56 object-contain rounded-2xl shadow-2xl" />
              </div>

              {/* Training Loss Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-900/5 dark:bg-cyan-500/5 p-3 rounded-xl border border-slate-300 dark:border-cyan-500/20 text-center">
                  <p className="text-[9px] font-black text-slate-500 dark:text-cyan-400 uppercase">Gen Loss</p>
                  <p className="text-lg font-black text-slate-900 dark:text-white">0.214</p>
                </div>
                <div className="bg-slate-900/5 dark:bg-purple-500/5 p-3 rounded-xl border border-slate-300 dark:border-purple-500/20 text-center">
                  <p className="text-[9px] font-black text-slate-500 dark:text-purple-400 uppercase">Disc Loss</p>
                  <p className="text-lg font-black text-slate-900 dark:text-white">0.582</p>
                </div>
                <div className="bg-slate-900/5 dark:bg-rose-500/5 p-3 rounded-xl border border-slate-300 dark:border-rose-500/20 text-center">
                  <p className="text-[9px] font-black text-slate-500 dark:text-rose-400 uppercase">Distort</p>
                  <p className="text-lg font-black text-slate-900 dark:text-white">0.021</p>
                </div>
              </div>

              {/* Loss Convergence Graph */}
              <div className="h-40 bg-slate-900/5 dark:bg-slate-950/50 rounded-2xl p-4 border border-slate-300 dark:border-slate-800">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Neural Convergence Map</p>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trainingLogs}>
                    <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '10px', color: '#fff' }} />
                    <Line type="monotone" dataKey="gen" stroke="#22d3ee" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey="dist" stroke="#f43f5e" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* PSNR/SSIM Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/5 dark:bg-cyan-500/10 border border-slate-300 dark:border-cyan-500/20 p-4 rounded-2xl text-center">
                  <p className="text-[11px] font-black text-slate-900 dark:text-cyan-400 uppercase mb-1">Quality (PSNR)</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{result.psnr} dB</p>
                </div>
                <div className="bg-slate-900/5 dark:bg-emerald-500/10 border border-slate-300 dark:border-emerald-500/20 p-4 rounded-2xl text-center">
                  <p className="text-[11px] font-black text-slate-900 dark:text-emerald-400 uppercase mb-1">Structural SSIM</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{result.ssim}</p>
                </div>
              </div>

              <a href={result.stego_image_base64} download="stego.png" className="w-full bg-slate-900 dark:bg-slate-800 py-5 rounded-2xl text-white font-black flex items-center justify-center gap-3 hover:bg-black dark:hover:bg-slate-700 transition-all mt-auto">
                <Download size={22} className="text-emerald-500 dark:text-cyan-400"/> DOWNLOAD RESULT
              </a>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-900 dark:text-white opacity-40 italic">
              <Activity size={80} strokeWidth={1} className="mb-6 animate-pulse" />
              <p className="text-sm font-black uppercase tracking-[0.3em] text-center">Diagnostic Standby<br/>Awaiting Neural Input</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Encoder;