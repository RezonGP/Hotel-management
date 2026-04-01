import React, { useState } from 'react';
import { Modal } from '../ui/Modal';

interface AddRoomModalProps {
  onClose: () => void;
  onSubmit: (name: string, type: string, prices: any) => void;
}

export function AddRoomModal({ onClose, onSubmit }: AddRoomModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Phòng Đơn');
  const [prices, setPrices] = useState({
    hourly: 100000,
    overnight: 350000,
    daily: 500000,
    monthly: 8000000
  });

  return (
    <Modal title="Thêm phòng mới" onClose={onClose}>
      <form 
        onSubmit={(e) => { 
          e.preventDefault(); 
          onSubmit(name, type, prices); 
        }} 
        className="space-y-6"
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Tên/Số phòng</label>
            <input 
              required 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500" 
              placeholder="101" 
              value={name} 
              onChange={e => setName(e.target.value)} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Loại phòng</label>
            <input 
              required 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500" 
              placeholder="VIP" 
              value={type} 
              onChange={e => setType(e.target.value)} 
            />
          </div>
        </div>
        
        <div className="space-y-3">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Cấu hình giá (VNĐ)</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-gray-500">Theo giờ</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl outline-none" 
                value={prices.hourly} 
                onChange={e => setPrices({...prices, hourly: Number(e.target.value)})} 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-gray-500">Qua đêm</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl outline-none" 
                value={prices.overnight} 
                onChange={e => setPrices({...prices, overnight: Number(e.target.value)})} 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-gray-500">Theo ngày</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl outline-none" 
                value={prices.daily} 
                onChange={e => setPrices({...prices, daily: Number(e.target.value)})} 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-gray-500">Theo tháng</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl outline-none" 
                value={prices.monthly} 
                onChange={e => setPrices({...prices, monthly: Number(e.target.value)})} 
              />
            </div>
          </div>
        </div>

        <button className="w-full py-4 bg-gray-900 text-white rounded-2xl font-medium hover:bg-gray-800 transition-all">
          Lưu phòng
        </button>
      </form>
    </Modal>
  );
}
