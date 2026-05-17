import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const BinaryBackground = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: Math.random() * 20 + 15,
      delay: Math.random() * -20,
      value: Math.random() > 0.5 ? '0' : '1',
    }));
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.08] dark:opacity-20">
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ y: '110vh' }}
          animate={{ y: '-10vh' }}
          transition={{ duration: p.duration, repeat: Infinity, ease: "linear", delay: p.delay }}
          style={{ left: p.left, position: 'absolute', willChange: 'transform' }}
          className="text-blue-600 dark:text-blue-400 font-mono text-[10px]"
        >
          {p.value}
        </motion.div>
      ))}
    </div>
  );
};

export default BinaryBackground;