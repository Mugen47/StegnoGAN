import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase'; 
import { Toaster } from 'react-hot-toast';

// Theme & Context
import { ThemeProvider } from './ThemeContext';

// Components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Encoder from './components/Encoder';
import Decoder from './components/Decoder';
import History from './components/History';
import Settings from './components/Settings';
import AuthGate from './components/AuthGate';
import LandingPage from './components/LandingPage';

// --- STYLES FOR ADAPTIVE COLORS ---
const binaryStyles = `
  @keyframes slideUpBinary {
    from { transform: translateY(105vh); }
    to { transform: translateY(-10vh); }
  }
  .binary-cell {
    position: absolute;
    bottom: 0;
    will-change: transform;
    animation: slideUpBinary linear infinite;
    user-select: none;
    white-space: nowrap;
    font-weight: 800;
  }
`;

// --- COMPONENT: BinaryBackground (Color Adaptive) ---
const BinaryBackground = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: `${Math.random() * 12 + 15}s`,
      delay: `${Math.random() * -30}s`,
      value: Math.random() > 0.5 ? '0' : '1',
    }));
  }, []);

  return (
    <>
      <style>{binaryStyles}</style>
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {particles.map(p => (
          <div
            key={p.id}
            className="binary-cell font-mono text-[11px] text-emerald-600/20 dark:text-blue-400/30"
            style={{
              left: p.left,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          >
            {p.value}
          </div>
        ))}
      </div>
    </>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return null; 

  return (
    <ThemeProvider>
      <BrowserRouter>
        <Toaster 
          position="bottom-right" 
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#fff',
              borderRadius: '12px',
            },
          }}
        />
        
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route 
            path="/login" 
            element={!user ? <AuthGate /> : <Navigate to="/dashboard" replace />} 
          />

          {/* Protected Routes */}
          <Route 
            path="/*" 
            element={
              user ? (
                <div className="h-screen w-full flex bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-hidden font-sans relative">
                  
                  {/* Layer 0: Full Screen Background Animation */}
                  <BinaryBackground />

                  {/* Layer 1: Sidebar (Ensure your Sidebar component uses bg-transparent or bg-white/10) */}
                  <div className="relative z-20 bg-transparent flex-shrink-0">
                    <Sidebar />
                  </div>

                  {/* Layer 2: Main Content Area (bg-transparent is key here) */}
                  <main className="flex-1 overflow-y-auto relative z-10 bg-transparent">
                    {/* Padding added here to ensure content doesn't hit the edges but background shows through */}
                    <div className="max-w-6xl mx-auto h-full p-8 bg-transparent">
                      <Routes>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/encode" element={<Encoder />} />
                        <Route path="/decode" element={<Decoder />} />
                        <Route path="/history" element={<History />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                      </Routes>
                    </div>
                  </main>
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;