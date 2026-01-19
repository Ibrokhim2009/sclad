// src/components/warehouses/WarehousesHeader.jsx
import React from 'react';
import { Package, Plus } from 'lucide-react';

export default function WarehousesHeader({ count, rentedCount, onAdd }) {
    return (
        <div className="flex items-center justify-between mb-8">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                    Склады
                </h1>
                <p className="text-sm text-gray-500 mt-1 font-medium">
                    Всего: <span className="text-gray-900">{count}</span> • Арендовано: <span className="text-emerald-700 font-bold">{rentedCount}</span>
                </p>
            </div>

            {onAdd && (
                <button
                    onClick={onAdd}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand/90 active:translate-y-0.5 transition-all shadow-sm ring-1 ring-brand/10"
                >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Добавить склад</span>
                    <span className="sm:hidden">Добавить</span>
                </button>
            )}
        </div>
    );
}
