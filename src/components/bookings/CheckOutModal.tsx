import React, { useState } from 'react';
import { differenceInMinutes } from 'date-fns';
import { Modal } from '../ui/Modal';
import { formatCurrency } from '../../lib/utils';
import { Room, Booking, Service, ServiceItem } from '../../types';

interface CheckOutModalProps {
  booking: Booking;
  room: Room;
  availableServices: Service[];
  onClose: () => void;
  onSubmit: (booking: Booking, room: Room, services: ServiceItem[], roomCharge: number, durationValue: number) => void;
}

export function CheckOutModal({ booking, room, availableServices, onClose, onSubmit }: CheckOutModalProps) {
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>([]);
  const now = new Date();
  const checkIn = booking.checkInTime ? booking.checkInTime.toDate() : now;
  const diffMinutes = differenceInMinutes(now, checkIn);
  
  let roomCharge = 0;
  let durationText = '';
  let durationValue = 0;

  if (booking.pricingType === 'hourly') {
    durationValue = Math.max(1, Math.ceil(diffMinutes / 60));
    roomCharge = durationValue * (room.prices?.hourly || 0);
    durationText = `${durationValue} giờ`;
  } else if (booking.pricingType === 'overnight') {
    roomCharge = room.prices?.overnight || 0;
    durationText = 'Qua đêm';
    durationValue = 1;
  } else if (booking.pricingType === 'daily') {
    durationValue = Math.max(1, Math.ceil(diffMinutes / (24 * 60)));
    roomCharge = durationValue * (room.prices?.daily || 0);
    durationText = `${durationValue} ngày`;
  } else if (booking.pricingType === 'monthly') {
    durationValue = Math.max(1, Math.ceil(diffMinutes / (30 * 24 * 60)));
    roomCharge = durationValue * (room.prices?.monthly || 0);
    durationText = `${durationValue} tháng`;
  }

  const serviceCharge = selectedServices.reduce((acc, s) => acc + (s.price * s.quantity), 0);
  const total = roomCharge + serviceCharge;

  const addService = (s: Service) => {
    const existing = selectedServices.find(item => item.name === s.name);
    if (existing) {
      setSelectedServices(selectedServices.map(item => 
        item.name === s.name ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setSelectedServices([...selectedServices, { name: s.name, price: s.price, quantity: 1 }]);
    }
  };

  return (
    <Modal title={`Thanh toán Phòng ${room.name}`} onClose={onClose}>
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Dịch vụ phụ thu</p>
          <div className="flex flex-wrap gap-2">
            {availableServices.map((s) => (
              <button 
                key={s.id} 
                onClick={() => addService(s)} 
                className="px-3 py-1.5 bg-gray-100 hover:bg-orange-100 hover:text-orange-600 rounded-xl text-xs font-medium transition-colors"
              >
                + {s.name} ({formatCurrency(s.price)})
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 rounded-3xl p-6 space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Khách hàng</span>
            <span className="font-bold">{booking.customerName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tiền phòng ({durationText})</span>
            <span className="font-medium">{formatCurrency(roomCharge)}</span>
          </div>
          <div className="text-[10px] text-gray-400 italic">Hình thức: {booking.pricingType}</div>
          
          {selectedServices.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-gray-200">
              {selectedServices.map((s, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-gray-500">{s.name} x{s.quantity}</span>
                  <span className="font-medium">{formatCurrency(s.price * s.quantity)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="h-px bg-gray-200 my-2" />
          <div className="flex justify-between items-center">
            <span className="text-gray-900 font-bold">Tổng thanh toán</span>
            <span className="text-2xl font-bold text-orange-600">{formatCurrency(total)}</span>
          </div>
        </div>
        <button 
          onClick={() => onSubmit(booking, room, selectedServices, roomCharge, durationValue)} 
          className="w-full py-4 bg-orange-600 text-white rounded-2xl font-medium hover:bg-orange-500 transition-all shadow-lg shadow-orange-100"
        >
          Xác nhận & Trả phòng
        </button>
      </div>
    </Modal>
  );
}