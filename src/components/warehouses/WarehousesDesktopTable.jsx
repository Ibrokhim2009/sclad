// src/components/warehouses/WarehousesDesktopTable.jsx
import React from 'react';
import {
    Edit2,
    Trash2,
    UserPlus,
    ArrowRightLeft,
    FileText,
    Building2,
    CheckCircle,
    AlertCircle
} from 'lucide-react';

export default function WarehousesDesktopTable({
    warehouses,
    onEdit,
    onDelete,
    onAssign,
    onNavigateToRental,
    role
}) {
    return (
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-gray-50/50 border-b border-gray-200 backdrop-blur-sm">
                    <tr>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">Номер</th>
                        <th className="px-4 py-3 text-center text-[11px] font-semibold text-gray-600 uppercase tracking-wider">Площадь</th>
                        <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-600 uppercase tracking-wider">Цена</th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">Арендатор</th>
                        <th className="px-4 py-3 text-center text-[11px] font-semibold text-gray-600 uppercase tracking-wider">Статус</th>
                        {role && <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-600 uppercase tracking-wider">Действия</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {warehouses.map((w) => {
                        const isRented = w.status === "Арендован";

                        return (
                            <tr key={w.id} className="hover:bg-gray-50/50 transition-colors duration-150">
                                <td className="px-4 py-2.5">
                                    <div className="flex items-center gap-2.5">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm shadow-sm ring-1 flex-shrink-0 ${isRented
                                            ? "bg-gradient-to-br from-brand to-brand/80 text-white ring-brand/10"
                                            : "bg-gray-100 text-gray-500 ring-gray-200"
                                            }`}>
                                            <Building2 className="w-4 h-4" />
                                        </div>
                                        <span className="font-medium text-gray-900 text-[14px]">{w.number}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-2.5 text-center">
                                    <span className="text-[13px] text-gray-600 font-mono">
                                        {w.area_sqm} м²
                                    </span>
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                    <div className="font-mono font-medium text-gray-900 text-[13px]">
                                        {w.price_per_month_rub.toLocaleString()} сум
                                    </div>
                                    <div className="text-[10px] text-gray-400 font-medium">в месяц</div>
                                </td>
                                <td className="px-4 py-2.5">
                                    {isRented ? (
                                        <div>
                                            <div className="font-medium text-gray-900 text-[13px] whitespace-nowrap">{w.tenant_name || w.tenant || "—"}</div>
                                            <div className="text-[11px] text-gray-500 font-mono mt-0.5">{w.tenant_phone || "—"}</div>
                                        </div>
                                    ) : (
                                        <span className="text-gray-300 text-[13px] italic">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-2.5 text-center">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${isRented
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                        : "bg-gray-50 text-gray-500 border-gray-100"
                                        }`}>
                                        {isRented ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                                        {isRented ? "Арендован" : "Свободен"}
                                    </span>
                                </td>
                                {role && (
                                    <td className="px-4 py-2.5 text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {isRented && w.rental_id && (
                                                <button
                                                    onClick={() => onNavigateToRental(w)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-150"
                                                    title="Платежи и договор"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                </button>
                                            )}

                                            <button
                                                onClick={() => onAssign(w)}
                                                className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-150"
                                                title={isRented ? "Сменить арендатора" : "Назначить арендатора"}
                                            >
                                                {isRented ? <ArrowRightLeft className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                                            </button>

                                            <button
                                                onClick={() => onEdit(w)}
                                                className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-150"
                                                title="Редактировать"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>

                                            <button
                                                onClick={() => onDelete(w)}
                                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-150"
                                                title="Удалить"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
