import React from 'react';
import { Hotel, LogOut, ShieldCheck, ShieldAlert } from 'lucide-react';
import { User } from 'firebase/auth';
import { cn } from '../../lib/utils';

interface HeaderProps {
  user: User;
  isAdmin: boolean;
  view: string;
  setView: (view: any) => void;
  onLogout: () => void;
  navItems: { id: string; label: string; icon: React.ReactNode; adminOnly?: boolean }[];
}

export function Header({ user, isAdmin, view, setView, onLogout, navItems }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center text-white">
          <Hotel className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-serif font-bold italic">HotelEase</h1>
      </div>
      
      <nav className="hidden md:flex items-center gap-1 bg-gray-100 p-1 rounded-2xl">
        {navItems.map((item) => {
          if (item.adminOnly && !isAdmin) return null;
          return (
            <button 
              key={item.id}
              onClick={() => setView(item.id)} 
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all", 
                view === item.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
              )}
            >
              {item.icon} {item.label}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-4">
        <div className="hidden md:block text-right">
          <div className="flex items-center gap-1 justify-end">
            <p className="text-sm font-medium">{user.displayName}</p>
            {isAdmin ? <ShieldCheck className="w-3 h-3 text-green-600" /> : <ShieldAlert className="w-3 h-3 text-gray-400" />}
          </div>
          <p className="text-xs text-gray-500">{isAdmin ? 'Quản trị viên' : 'Nhân viên'}</p>
        </div>
        <button onClick={onLogout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
