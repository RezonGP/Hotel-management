import React from 'react';
import { motion } from 'motion/react';
import { Hotel } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFCFB]">
      <motion.div 
        animate={{ rotate: 360 }} 
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
      >
        <Hotel className="w-12 h-12 text-orange-600" />
      </motion.div>
    </div>
  );
}
