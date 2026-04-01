import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
  color: string;
}

export function StatCard({ icon, label, value, subValue, color }: StatCardProps) {
  return (
    <motion.div 
      whileHover={{ y: -4 }} 
      className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4"
    >
      <div className={cn("inline-block p-2.5 rounded-2xl", color)}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl font-bold">{value}</h3>
          {subValue && <span className="text-xs text-gray-400">{subValue}</span>}
        </div>
      </div>
    </motion.div>
  );
}
