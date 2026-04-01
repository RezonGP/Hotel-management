import React, { useState, useEffect } from 'react';
import { Users, Clock } from 'lucide-react';
import { format, differenceInMinutes } from 'date-fns';
import { cn, formatCurrency } from '../../lib/utils';
import { Room, Booking } from '../../types';

interface RoomCardProps {
  room: Room;
  booking?: Booking;
  onCheckIn: () => void;
  onCheckOut: () => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, booking, onCheckIn, onCheckOut }) => {
  const isOccupied = room.status === 'occupied';
  const [duration, setDuration] = useState('');

  useEffect(() => {
    if (isOccupied && booking) {
      const updateDuration = () => {
        if (!booking.checkInTime) {
          setDuration('---');
          return;
        }
        const diff = differenceInMinutes(new Date(), booking.checkInTime.toDate());
        if (booking.pricingType === 'hourly') {
          const hours = Math.floor(diff / 60);
          const minutes = diff % 60;
          setDuration(`${hours}h ${minutes}m`);
        } else if (booking.pricingType === 'daily') {
          const days = Math.floor(diff / (24 * 60));
          const hours = Math.floor((diff % (24 * 60)) / 60);
          setDuration(`${days}n ${hours}h`);
        } else if (booking.pricingType === 'monthly') {
          const months = Math.floor(diff / (30 * 24 * 60));
          const days = Math.floor((diff % (30 * 24 * 60)) / (24 * 60));
          setDuration(`${months}th ${days}n`);
        } else {
          setDuration('Qua đêm');
        }
      };
      
      updateDuration();
      const interval = setInterval(updateDuration, 60000);
      return () => clearInterval(interval);
    }
  }, [isOccupied, booking]);

  const getPriceDisplay = () => {
    if (!room.prices) return { price: '---', unit: '' };
    if (isOccupied && booking) {
      const pType = booking.pricingType;
      const price = room.prices[pType as keyof typeof room.prices] || room.prices.hourly;
      const unit = pType === 'hourly' ? '/giờ' : pType === 'overnight' ? '/đêm' : pType === 'daily' ? '/ngày' : '/tháng';
      return { price: formatCurrency(price), unit };
    }
    return { price: formatCurrency(room.prices.hourly), unit: '/giờ' };
  };

  const { price, unit } = getPriceDisplay();

  return (
    <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{room.type}</span>
            <h3 className="text-xl font-bold">Phòng {room.name}</h3>
          </div>
          <span className={cn("px-3 py-1 rounded-full text-xs font-bold border", isOccupied ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-green-50 text-green-600 border-green-100")}>
            {isOccupied ? 'Đang ở' : 'Trống'}
          </span>
        </div>
        {booking && (
          <div className="bg-gray-50 rounded-2xl p-3 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="font-medium">{booking.customerName}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-4 h-4" />
                <span>{booking.checkInTime ? format(booking.checkInTime.toDate(), 'HH:mm - dd/MM') : '---'}</span>
              </div>
              <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg">{duration}</span>
            </div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
              Loại: {booking.pricingType === 'hourly' ? 'Theo giờ' : booking.pricingType === 'overnight' ? 'Qua đêm' : booking.pricingType === 'daily' ? 'Theo ngày' : 'Theo tháng'}
            </div>
          </div>
        )}
        <div className="flex items-center justify-between pt-2">
          <div className="text-sm">
            <span className="font-bold text-gray-900">{price}</span>
            <span className="text-gray-400">{unit}</span>
          </div>
          <button 
            onClick={isOccupied ? onCheckOut : onCheckIn} 
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all", 
              isOccupied ? "bg-orange-600 text-white hover:bg-orange-500" : "bg-gray-900 text-white hover:bg-gray-800"
            )}
          >
            {isOccupied ? 'Check-out' : 'Check-in'}
          </button>
        </div>
      </div>
    </div>
  );
}
