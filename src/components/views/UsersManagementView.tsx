import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { cn } from '../../lib/utils';

export function UsersManagementView() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    return onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'staff' : 'admin';
    await updateDoc(doc(db, 'users', userId), { role: newRole });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold italic">Quản lý nhân viên</h2>
      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Nhân viên</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Email</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Vai trò</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src={u.photoURL} 
                        alt="" 
                        className="w-8 h-8 rounded-full border border-gray-100" 
                        referrerPolicy="no-referrer" 
                      />
                      <span className="font-medium">{u.displayName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", 
                      u.role === 'admin' ? "bg-purple-50 text-purple-600 border border-purple-100" : "bg-gray-50 text-gray-600 border border-gray-100"
                    )}>
                      {u.role || 'staff'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => toggleRole(u.id, u.role || 'staff')}
                      className="text-xs font-bold text-orange-600 hover:underline"
                    >
                      Chuyển thành {u.role === 'admin' ? 'Nhân viên' : 'Quản trị'}
                    </button>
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
