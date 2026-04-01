import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { Search, Clock } from 'lucide-react';
import { format, startOfDay, endOfDay } from 'date-fns';
import { db } from '../../firebase';
import { Room, Booking } from '../../types';
import { formatCurrency } from '../../lib/utils';

interface HistoryViewProps {
  rooms: Room[];
  bookings: Booking[];
}

export function HistoryView({ rooms, bookings: allBookings }: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showAll, setShowAll] = useState(false);

  const filteredByDate = allBookings.filter(b => {
    if (b.status !== 'completed' || !b.checkOutTime) return false;
    if (showAll) return true;
    
    // Ensure checkOutTime is a Timestamp object with toDate method
    const checkOutDate = typeof b.checkOutTime.toDate === 'function' 
      ? b.checkOutTime.toDate() 
      : new Date(b.checkOutTime as any);

    const start = startOfDay(new Date(dateFilter));
    const end = endOfDay(new Date(dateFilter));
    return checkOutDate >= start && checkOutDate <= end;
  }).sort((a, b) => {
    const timeA = typeof a.checkOutTime?.toMillis === 'function' ? a.checkOutTime.toMillis() : 0;
    const timeB = typeof b.checkOutTime?.toMillis === 'function' ? b.checkOutTime.toMillis() : 0;
    return timeB - timeA;
  });

  const filtered = filteredByDate.filter(b => {
    const customerMatch = b.customerName.toLowerCase().includes(search.toLowerCase());
    const roomName = rooms.find(r => r.id === b.roomId)?.name || '';
    const roomMatch = roomName.toLowerCase().includes(search.toLowerCase());
    return customerMatch || roomMatch;
  });

  const totalRevenue = filtered.reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif font-bold italic">Lịch sử thuê phòng</h2>
          <p className="text-sm text-gray-500">
            Tổng doanh thu ngày: <span className="font-bold text-orange-600">{formatCurrency(totalRevenue)}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setShowAll(!showAll)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${showAll ? 'bg-orange-600 text-white' : 'bg-white border border-gray-100 text-gray-600'}`}
          >
            {showAll ? 'Xem theo ngày' : 'Xem tất cả'}
          </button>
          {!showAll && (
            <input 
              type="date" 
              className="px-4 py-2 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 text-sm" 
              value={dateFilter} 
              onChange={e => setDateFilter(e.target.value)} 
            />
          )}
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 text-sm" 
              placeholder="Tìm khách hoặc phòng..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Phòng</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Khách hàng</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Thời gian ở</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Tổng tiền</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">Không có dữ liệu cho ngày này</td>
                </tr>
              ) : (
                filtered.map(b => {
                  const room = rooms.find(r => r.id === b.roomId);
                  return (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-orange-600">Phòng {room?.name || '---'}</td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{b.customerName}</p>
                        <p className="text-xs text-gray-400 font-mono">{b.customerIdCard}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>{b.checkInTime ? format(b.checkInTime.toDate(), 'HH:mm') : '---'} - {b.checkOutTime ? format(b.checkOutTime.toDate(), 'HH:mm') : '---'}</span>
                          </div>
                          <p className="text-sm font-bold text-gray-700">
                            {b.pricingType === 'hourly' ? `${b.durationHours} giờ` : 
                             b.pricingType === 'daily' ? `${b.durationDays} ngày` : 
                             b.pricingType === 'monthly' ? `${b.durationMonths} tháng` : 
                             'Qua đêm'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-green-600">{formatCurrency(b.totalAmount || 0)}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {b.services?.map((s, i) => (
                            <span key={i} className="px-2 py-0.5 bg-gray-100 rounded-md text-[10px] text-gray-500">{s.name} x{s.quantity}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
  