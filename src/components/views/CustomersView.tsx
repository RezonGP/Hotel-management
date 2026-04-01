import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Search } from 'lucide-react';
import { format } from 'date-fns';
import { db } from '../../firebase';
import { Customer } from '../../types';

export function CustomersView() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    return onSnapshot(query(collection(db, 'customers'), orderBy('lastVisit', 'desc')), (snap) => {
      setCustomers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Customer)));
    });
  }, []);

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.idCard.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-serif font-bold italic">Lưu trữ khách hàng</h2>
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-orange-500" 
            placeholder="Tìm theo tên hoặc CCCD..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
      </div>
      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Tên khách hàng</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Số CCCD/Passport</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Số điện thoại</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Lần cuối ghé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium">{c.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono">{c.idCard}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{c.phone || '---'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {c.lastVisit ? format(c.lastVisit.toDate(), 'dd/MM/yyyy HH:mm') : '---'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
