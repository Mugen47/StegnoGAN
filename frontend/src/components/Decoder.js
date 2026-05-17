import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip, Cell } from 'recharts';
import { Upload, Unlock, Loader2, Copy, Check, ShieldCheck, Activity, Cpu } from 'lucide-react';

const Decoder = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Recovery Analytics Simulation
  const recoveryStats = [
    { name: 'Layer 1', accuracy: 72 },
    { name: 'Layer 2', accuracy: 85 },
    { name: 'Layer 3', accuracy: 94 },
    { name: 'Output', accuracy: 100 },
  ];

  const onDrop = useCallback(acceptedFiles => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null); 
      setCopied(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, maxFiles: 1 });

  const handleDecode = async () => {
    if (!file) return toast.error("Select stego-image.");
    setLoading(true);
    setResult(null);
    const toastId = toast.loading("Neural extraction initialized...");

    const formData = new FormData();
    formData.append('image', file);

    try {
      // Changed to relative path for cloud environmental compatibility
      const response = await axios.post('/api/decode', formData);
      setResult(response.data);
      toast.success("Extraction Complete", { id: toastId });

      // Save operation parameters to browser localStorage for the history log
      const existingLogs = JSON.parse(localStorage.getItem('stego_logs') || '[]');
      const newLog = {
        id: Date.now(),
        action: 'DECODE',
        date: new Date().toLocaleString(),
        payload: response.data.extracted_message,
        confidence: response.data.confidence
      };
      localStorage.setItem('stego_logs', JSON.stringify([newLog, ...existingLogs]));

    } catch (err) {
      toast.error("Neural Extraction Failed", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.extracted_message) {
      navigator.clipboard.writeText(result.extracted_message);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-10">
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-purple-600/20 rounded-2xl border border-purple-500/30">
          <Unlock className="text-purple-600 dark:text-purple-400" size={28} />
        </div>
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter italic">Message Extractor</h2>
          <p className="text-slate-600 dark:text-slate-400 font-bold text-sm uppercase tracking-widest">Neural Feature Recovery</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* LEFT PANEL: SCANNER */}
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[3rem] border border-slate-300 dark:border-slate-800 shadow-2xl flex flex-col min-h-[550px]">
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-3 italic mb-8">
            <Cpu className="text-purple-600" size={24}/> Target Acquisition
          </h3>

          <div {...getRootProps()} className={`flex-1 border-2 border-dashed rounded-[2.5rem] flex items-center justify-center cursor-pointer transition-all bg-slate-200/30 dark:bg-slate-800/30 mb-8 ${isDragActive ? 'border-purple-500 scale-[0.98]' : 'border-slate-400 dark:border-slate-700'}`}>
            <input {...getInputProps()} />
            {preview ? (
              <img src={preview} className="max-h-72 object-contain rounded-2xl shadow-2xl border border-white/10" alt="Target" />
            ) : (
              <div className="text-center opacity-40 text-slate-900 dark:text-white">
                <Upload size={56} className="mx-auto mb-4 text-purple-600 dark:text-purple-400"/>
                <p className="text-xs font-black uppercase tracking-widest">Identify Stego Image</p>
              </div>
            )}
          </div>

          <button onClick={handleDecode} disabled={loading} className="w-full py-5 rounded-[1.5rem] bg-slate-900 dark:bg-purple-600 text-white font-black shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-4 text-lg">
            {loading ? <Loader2 className="animate-spin"/> : <Unlock size={22}/>}
            {loading ? 'DECRYPTING NEURAL PIXELS...' : 'EXTRACT SECRET PAYLOAD'}
          </button>
        </div>

        {/* RIGHT PANEL: OUTPUT */}
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[3rem] border border-slate-300 dark:border-slate-800 shadow-2xl space-y-8">
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-3 italic">
            <ShieldCheck className="text-emerald-600 dark:text-cyan-400" size={24}/> Analysis Output
          </h3>
          
          {result ? (
            <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-8">
              
              {/* Message Container */}
              <div className="bg-slate-900/5 dark:bg-cyan-500/5 border border-slate-300 dark:border-cyan-500/20 p-10 rounded-[2.5rem] text-center relative shadow-inner">
                <p className="text-[11px] font-black text-slate-500 dark:text-cyan-400 uppercase tracking-[0.5em] mb-6">Recovered Payload</p>
                <div className="text-5xl font-mono font-black text-slate-900 dark:text-white break-all mb-6 drop-shadow-sm">
                  {result.extracted_message}
                </div>
                <button onClick={copyToClipboard} className="text-[10px] font-black text-slate-900 dark:text-cyan-400 hover:scale-110 uppercase flex items-center gap-2 mx-auto transition-all">
                  {copied ? <Check size={16} className="text-emerald-500"/> : <Copy size={16}/>} {copied ? 'SYSTEM COPIED' : 'COPY TO CLIPBOARD'}
                </button>
              </div>

              {/* Confidence Stats */}
              <div className="space-y-6">
                <div className="bg-slate-200/50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-300 dark:border-slate-800 flex justify-between items-center shadow-xl">
                  <p className="text-[11px] font-black text-slate-900 dark:text-cyan-400 uppercase tracking-widest">GAN Confidence Score</p>
                  <p className="text-3xl font-black text-slate-900 dark:text-white">{result.confidence}</p>
                </div>

                {/* Accuracy Chart */}
                <div className="h-56 bg-slate-200/30 dark:bg-slate-950/50 rounded-[2rem] p-6 border border-slate-300 dark:border-slate-800">
                  <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-4 text-center tracking-widest">Neural Feature Curve</p>
                  <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={recoveryStats}>
                      <Bar dataKey="accuracy" radius={[8, 8, 0, 0]}>
                        {recoveryStats.map((entry, index) => (
                          <Cell key={index} fill="#8b5cf6" opacity={0.4 + (index * 0.15)} />
                        ))}
                      </Bar>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} stroke="#888" />
                      <Tooltip cursor={{fill: 'transparent'}} contentStyle={{background: '#1e293b', border: 'none', borderRadius: '15px'}} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-900 dark:text-white opacity-30 italic py-20">
              <Activity size={80} strokeWidth={1} className="mb-6 animate-pulse" />
              <p className="text-sm font-black uppercase tracking-[0.3em] text-center">Neural Extraction Engine<br/>Ready for Pixel Scan</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Decoder;