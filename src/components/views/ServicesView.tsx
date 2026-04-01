import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { Service } from '../../types';

interface ServicesViewProps {
  services: Service[];
  isAdmin: boolean;
  onAdd: () => void;
  onDelete: (id: string) => void;
}

export function ServicesView({ services, isAdmin, onAdd, onDelete }: ServicesViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold italic">Danh mục dịch vụ</h2>
        {isAdmin && (
          <button 
            onClick={onAdd} 
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Thêm dịch vụ
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => (
          <div key={s.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
            <div>
              <p className="font-bold">{s.name}</p>
              <p className="text-sm text-orange-600 font-medium">{formatCurrency(s.price)}</p>
            </div>
            {isAdmin && (
              <button 
                onClick={() => onDelete(s.id)} 
                className="p-2 text-gray-300 hover:text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
