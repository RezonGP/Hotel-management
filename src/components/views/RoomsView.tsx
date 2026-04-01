import React from 'react';
import { DollarSign, Users, Clock, Plus } from 'lucide-react';
import { StatCard } from '../ui/StatCard';
import { RoomCard } from '../rooms/RoomCard';
import { formatCurrency } from '../../lib/utils';
import { Room, Booking, DailyStat } from '../../types';

interface RoomsViewProps {
  rooms: Room[];
  activeBookings: Record<string, Booking>;
  dailyStats: DailyStat | null;
  isAdmin: boolean;
  onCheckIn: (room: Room) => void;
  onCheckOut: (booking: Booking) => void;
  onAddRoom: () => void;
}

export function RoomsView({ 
  rooms, 
  activeBookings, 
  dailyStats, 
  isAdmin, 
  onCheckIn, 
  onCheckOut, 
  onAddRoom 
}: RoomsViewProps) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<DollarSign className="w-5 h-5" />} 
          label="Doanh thu hôm nay" 
          value={formatCurrency(dailyStats?.totalRevenue || 0)} 
          color="bg-green-50 text-green-600" 
        />
        <StatCard 
          icon={<Users className="w-5 h-5" />} 
          label="Phòng đang ở" 
          value={rooms.filter(r => r.status === 'occupied').length.toString()} 
          subValue={`/ ${rooms.length} phòng`} 
          color="bg-blue-50 text-blue-600" 
        />
        <StatCard 
          icon={<Clock className="w-5 h-5" />} 
          label="Lượt khách hôm nay" 
          value={dailyStats?.totalBookings.toString() || "0"} 
          color="bg-orange-50 text-orange-600" 
        />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold italic">Sơ đồ phòng</h2>
        {isAdmin && (
          <button 
            onClick={onAddRoom} 
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-all text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Thêm phòng
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {rooms.map((room) => (
          <RoomCard 
            key={room.id} 
            room={room} 
            booking={activeBookings[room.id]} 
            onCheckIn={() => onCheckIn(room)} 
            onCheckOut={() => onCheckOut(activeBookings[room.id])} 
          />
        ))}
      </div>
    </div>
  );
}
