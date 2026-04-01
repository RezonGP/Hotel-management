import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { cn } from '../../lib/utils';
import { Room } from '../../types';

interface CheckInModalProps {
  room: Room;
  onClose: () => void;
  onSubmit: (roomId: string, customer: any) => void;
}

export function CheckInModal({ room, onClose, onSubmit }: CheckInModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [idCard, setIdCard] = useState('');
  const [pricingType, setPricingType] = useState<'hourly' | 'overnight' | 'daily' | 'monthly'>('hourly');

  return (
    <Modal title={`Check-in Phòng ${room.name}`} onClose={onClose}>
      <form 
        onSubmit={(e) => { 
          e.preventDefault(); 
          onSubmit(room.id, { name, phone, idCard, pricingType }); 
        }} 
        className="space-y-6"
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Tên khách hàng *</label>
          <input 
            required 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500" 
            placeholder="Nguyễn Văn A" 
            value={name} 
            onChange={e => setName(e.target.value)} 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Số CCCD/Passport *</label>
          <input 
            required 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500" 
            placeholder="0123456789" 
            value={idCard} 
            onChange={e => setIdCard(e.target.value)} 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Số điện thoại</label>
          <input 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500" 
            placeholder="090..." 
            value={phone} 
            onChange={e => setPhone(e.target.value)} 
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Hình thức ở</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'hourly', label: 'Theo giờ' },
              { id: 'overnight', label: 'Qua đêm' },
              { id: 'daily', label: 'Theo ngày' },
              { id: 'monthly', label: 'Theo tháng' }
            ].map(t => (
              <button 
                key={t.id} 
                type="button"
                onClick={() => setPricingType(t.id as any)}
                className={cn(
                  "py-2 px-3 rounded-xl text-xs font-bold border transition-all",
                  pricingType === t.id ? "bg-orange-600 text-white border-orange-600" : "bg-white text-gray-500 border-gray-100 hover:border-orange-200"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <button className="w-full py-4 bg-gray-900 text-white rounded-2xl font-medium hover:bg-gray-800 transition-all shadow-lg shadow-gray-200">
          Xác nhận nhận phòng
        </button>
      </form>
    </Modal>
  );
}
