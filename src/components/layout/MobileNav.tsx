import React from 'react';
import { cn } from '../../lib/utils';

interface MobileNavProps {
  view: string;
  setView: (view: any) => void;
  isAdmin: boolean;
  navItems: { id: string; label: string; icon: React.ReactNode; adminOnly?: boolean }[];
}

export function MobileNav({ view, setView, isAdmin, navItems }: MobileNavProps) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex items-center justify-between z-40">
      {navItems.map((item) => {
        if (item.adminOnly && !isAdmin) return null;
        return (
          <button 
            key={item.id}
            onClick={() => setView(item.id)} 
            className={cn(
              "flex flex-col items-center gap-1 transition-all", 
              view === item.id ? "text-orange-600" : "text-gray-400"
            )}
          >
            {item.icon}
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
