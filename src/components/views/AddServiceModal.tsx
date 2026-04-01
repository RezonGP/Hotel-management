import React, { useState } from 'react';
import { Modal } from '../ui/Modal';

interface AddServiceModalProps {
  onClose: () => void;
  onSubmit: (name: string, price: number) => void;
}

export function AddServiceModal({ onClose, onSubmit }: AddServiceModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState(10000);

  return (
    <Modal title="Thêm dịch vụ mới" onClose={onClose}>
      <form 
        onSubmit={(e) => { 
          e.preventDefault(); 
          onSubmit(name, price); 
        }} 
        className="space-y-6"
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Tên dịch vụ</label>
          <input 
            required 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500" 
            placeholder="Nước suối" 
            value={name} 
            onChange={e => setName(e.target.value)} 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Giá tiền (VNĐ)</label>
          <input 
            type="number" 
            required 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500" 
            value={price} 
            onChange={e => setPrice(Number(e.target.value))} 
          />
        </div>
        <button className="w-full py-4 bg-gray-900 text-white rounded-2xl font-medium hover:bg-gray-800 transition-all">
          Lưu dịch vụ
        </button>
      </form>
    </Modal>
  );
}
