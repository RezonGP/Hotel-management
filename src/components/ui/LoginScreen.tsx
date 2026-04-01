import React from 'react';
import { motion } from 'motion/react';
import { Hotel, LogIn } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="max-w-md w-full text-center space-y-8"
      >
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-orange-100 rounded-3xl flex items-center justify-center">
            <Hotel className="w-10 h-10 text-orange-600" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-serif font-bold text-gray-900 italic">HotelEase</h1>
          <p className="text-gray-500">Quản lý khách sạn & Dịch vụ phụ thu</p>
        </div>
        <button 
          onClick={onLogin} 
          className="w-full py-4 bg-gray-900 text-white rounded-2xl font-medium flex items-center justify-center gap-3 hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
        >
          <LogIn className="w-5 h-5" /> Đăng nhập hệ thống
        </button>
      </motion.div>
    </div>
  );
}
