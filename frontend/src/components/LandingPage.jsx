import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Database, Zap, Binary, Image, Lock, ArrowRight, Cpu, EyeOff, Network } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const particles = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: Math.random() * 20 + 15,
      delay: Math.random() * -20,
      value: Math.random() > 0.5 ? '0' : '1',
    }));
  }, []);

  return (
    <div className="min-h-screen w-full bg-white dark:bg-slate-950 flex flex-col items-center relative overflow-x-hidden font-sans selection:bg-blue-500/30">
      
      {/* 1. BACKGROUND: Floating Binary Field */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20 dark:opacity-40">
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ y: '110vh' }}
            animate={{ y: '-10vh' }}
            transition={{ duration: p.duration, repeat: Infinity, ease: "linear", delay: p.delay }}
            style={{ left: p.left, position: 'absolute', willChange: 'transform' }}
            className="text-blue-500 dark:text-blue-400 font-mono text-[10px]"
          >
            {p.value}
          </motion.div>
        ))}
      </div>

      {/* 2. HERO SECTION */}
      <section className="min-h-[85vh] w-full flex flex-col items-center justify-center relative z-10 px-8 py-16">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-[11px] font-bold mb-6 tracking-[0.2em] uppercase"
        >
          <Zap size={13} className="text-blue-500" /> AI-based Steganography
        </motion.div>

        {/* CORE ANIMATION */}
        <div className="relative w-40 h-40 mx-auto mb-8 flex items-center justify-center">
          <div className="absolute w-[200%] h-12 overflow-hidden pointer-events-none opacity-40 dark:opacity-60">
            <motion.div 
              animate={{ x: ['-50%', '0%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="flex whitespace-nowrap text-blue-600 dark:text-blue-400 font-mono text-sm tracking-[0.5em]"
            >
              {Array(10).fill("01101011001010111001 ").join("")}
            </motion.div>
          </div>

          <motion.div 
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-20 w-32 h-32 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.2rem] shadow-2xl flex items-center justify-center overflow-hidden"
          >
            <Image size={44} className="text-slate-200 dark:text-slate-800 absolute" strokeWidth={1} />
            <motion.div
               animate={{ scale: [1, 1.1, 1] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="relative z-30 flex items-center justify-center"
            >
                <Lock size={36} className="text-blue-600 dark:text-blue-400" />
            </motion.div>
          </motion.div>

          {[1, 1.3].map((scale, i) => (
            <motion.div
              key={i}
              animate={{ rotate: 360 }}
              transition={{ duration: 8 + i * 2, repeat: Infinity, ease: "linear" }}
              className="absolute border border-blue-500/10 rounded-full"
              style={{ width: `${100 * scale}%`, height: `${100 * scale}%` }}
            />
          ))}
        </div>

        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-7xl md:text-9xl font-black text-slate-900 dark:text-white mb-6 tracking-tighter leading-tight text-center"
        >
          Stego<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">GAN</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-slate-500 dark:text-slate-400 max-w-xl mx-auto mb-8 font-medium leading-relaxed text-center"
        >
          Securely embed data within images using advanced GANs. Invisible to the eye, zero trace for analysis.
        </motion.p>

        <motion.div className="flex items-center justify-center z-20">
          <button 
            onClick={() => navigate('/login')}
            className="group px-12 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black flex items-center transition-all shadow-xl shadow-blue-500/30 active:scale-95 text-lg"
          >
            Get Started <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
          </button>
        </motion.div>
      </section>

      {/* 3. FEATURES SECTION */}
      <section className="w-full max-w-7xl px-8 pt-4 pb-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        {[
          { icon: Cpu, title: "Neural Embedding", text: "AI-driven pixel mapping ensures data is stored in complex textures." },
          { icon: EyeOff, title: "Zero Trace", text: "Mathematically invisible to LSB and statistical attacks." },
          { icon: Network, title: "GAN Training", text: "Discriminators make our Encoders smarter through competition." },
          { icon: Shield, title: "ECC Protection", text: "Ensures message survival even if images are cropped." }
        ].map((f, i) => (
          <motion.div 
            whileHover={{ y: -5 }}
            key={i} 
            className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-lg"
          >
            <f.icon className="text-blue-600 mb-4" size={32} />
            <h3 className="text-xl font-bold dark:text-white mb-2">{f.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.text}</p>
          </motion.div>
        ))}
      </section>

      {/* 4. DEEP DIVE SECTION - Sizes increased slightly as requested */}
      <section className="w-full max-w-5xl px-8 py-12 text-center relative z-10">
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-8 italic">The Neural Advantage</h2>
        <div className="bg-blue-600/5 border border-blue-500/20 p-10 rounded-[3rem] backdrop-blur-xl">
           <div className="grid md:grid-cols-2 gap-10 items-center text-left">
              <div>
                <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed mb-5 font-semibold">
                  StegoGAN uses two competing neural networks:
                </p>
                <ul className="space-y-4 text-base text-slate-500">
                  <li className="flex gap-4 items-start">
                    <Binary className="text-blue-500 shrink-0 mt-1" size={20}/> 
                    <span><b className="text-slate-700 dark:text-slate-200">Generator:</b> Creates the hiding map.</span>
                  </li>
                  <li className="flex gap-4 items-start">
                    <Binary className="text-indigo-500 shrink-0 mt-1" size={20}/> 
                    <span><b className="text-slate-700 dark:text-slate-200">Discriminator:</b> Attempts to detect the data.</span>
                  </li>
                </ul>
              </div>
              <div className="p-8 bg-white dark:bg-slate-900 rounded-2xl shadow-inner border border-slate-200 dark:border-slate-800">
                <code className="text-xs md:text-sm text-blue-600 dark:text-blue-400 space-y-2 block font-mono tracking-tight">
                  <p className="opacity-60 font-bold">// Neural Process Initialized</p>
                  <p>Payload: <span className="text-slate-800 dark:text-slate-100">256-bit Encrypted</span></p>
                  <p>Embedding: <span className="text-green-500 font-bold">SUCCESS</span></p>
                  <p>Distortion: <span className="text-slate-800 dark:text-slate-100">0.00002%</span></p>
                </code>
              </div>
           </div>
        </div>
      </section>

      
    </div>
  );
};

export default LandingPage;