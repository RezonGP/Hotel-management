import React, { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, where, Timestamp } from 'firebase/firestore';
import { TrendingUp, Users, DollarSign } from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay 
} from 'date-fns';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { db } from '../../firebase';
import { Booking } from '../../types';
import { StatCard } from '../ui/StatCard';
import { formatCurrency } from '../../lib/utils';

interface StatisticsViewProps {
  bookings: Booking[];
}

export function StatisticsView({ bookings: allBookings }: StatisticsViewProps) {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  const bookings = useMemo(() => {
    const start = startOfMonth(new Date(selectedMonth));
    const end = endOfMonth(new Date(selectedMonth));
    
    return allBookings.filter(b => {
      if (b.status !== 'completed' || !b.checkOutTime) return false;
      
      const checkOutDate = typeof b.checkOutTime.toDate === 'function' 
        ? b.checkOutTime.toDate() 
        : new Date(b.checkOutTime as any);

      return checkOutDate >= start && checkOutDate <= end;
    });
  }, [allBookings, selectedMonth]);

  const chartData = useMemo(() => {
    const days = eachDayOfInterval({
      start: startOfMonth(new Date(selectedMonth)),
      end: endOfMonth(new Date(selectedMonth))
    });

    return days.map(day => {
      const dayBookings = bookings.filter(b => {
        if (!b.checkOutTime) return false;
        const checkOutDate = typeof b.checkOutTime.toDate === 'function' 
          ? b.checkOutTime.toDate() 
          : new Date(b.checkOutTime as any);
        return isSameDay(checkOutDate, day);
      });
      return {
        date: format(day, 'dd/MM'),
        revenue: dayBookings.reduce((acc, b) => acc + (b.totalAmount || 0), 0),
        count: dayBookings.length
      };
    });
  }, [bookings, selectedMonth]);

  const totalRevenue = bookings.reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  const avgRevenue = bookings.length > 0 ? totalRevenue / bookings.length : 0;

  const statsSummary = useMemo(() => {
    if (chartData.length === 0) return null;
    const sortedByRevenue = [...chartData].sort((a, b) => b.revenue - a.revenue);
    const sortedByCount = [...chartData].sort((a, b) => b.count - a.count);
    
    return {
      peakRevenueDay: sortedByRevenue[0],
      lowRevenueDay: sortedByRevenue.filter(d => d.revenue > 0).pop() || sortedByRevenue[sortedByRevenue.length - 1],
      peakGuestDay: sortedByCount[0],
      lowGuestDay: sortedByCount.filter(d => d.count > 0).pop() || sortedByCount[sortedByCount.length - 1]
    };
  }, [chartData]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif font-bold italic">Thống kê doanh thu</h2>
          <p className="text-sm text-gray-500">Tháng {format(new Date(selectedMonth), 'MM/yyyy')}</p>
        </div>
        <input 
          type="month" 
          className="px-4 py-2 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 text-sm" 
          value={selectedMonth} 
          onChange={e => setSelectedMonth(e.target.value)} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Tổng doanh thu tháng" value={formatCurrency(totalRevenue)} color="bg-orange-50 text-orange-600" />
        <StatCard icon={<Users className="w-5 h-5" />} label="Tổng lượt khách" value={bookings.length.toString()} color="bg-blue-50 text-blue-600" />
        <StatCard icon={<DollarSign className="w-5 h-5" />} label="Doanh thu trung bình/lượt" value={formatCurrency(avgRevenue)} color="bg-green-50 text-green-600" />
      </div>

      {statsSummary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ngày doanh thu cao nhất</p>
            <p className="text-sm font-bold text-orange-600">{statsSummary.peakRevenueDay.date}: {formatCurrency(statsSummary.peakRevenueDay.revenue)}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ngày doanh thu thấp nhất</p>
            <p className="text-sm font-bold text-gray-500">{statsSummary.lowRevenueDay.date}: {formatCurrency(statsSummary.lowRevenueDay.revenue)}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ngày đông khách nhất</p>
            <p className="text-sm font-bold text-blue-600">{statsSummary.peakGuestDay.date}: {statsSummary.peakGuestDay.count} khách</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ngày vắng khách nhất</p>
            <p className="text-sm font-bold text-gray-500">{statsSummary.lowGuestDay.date}: {statsSummary.lowGuestDay.count} khách</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold">Biểu đồ doanh thu hàng ngày</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [formatCurrency(value), 'Doanh thu']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ea580c" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold">Biểu đồ lượt khách hàng ngày</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [value, 'Lượt khách']}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}