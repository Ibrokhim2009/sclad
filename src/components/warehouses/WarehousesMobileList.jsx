// src/components/warehouses/WarehousesMobileList.jsx
import React from 'react';
import {
    Building2,
    User,
    Phone,
    Edit2,
    Trash2,
    UserPlus,
    ArrowRightLeft,
    MoreVertical,
    FileText,
    CheckCircle,
    AlertCircle
} from 'lucide-react';

export default function WarehousesMobileList({
    warehouses,
    onEdit,
    onDelete,
    onAssign,
    onNavigateToRental,
    role
}) {
    const [openMenuId, setOpenMenuId] = React.useState(null);

    return (
        <div className="lg:hidden space-y-3">
            {warehouses.map(w => {
                const isRented = w.status === "Арендован";
                const isMenuOpen = openMenuId === w.id;

                return (
                    <div key={w.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
                        <div className="p-4">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${isRented ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'
                                        }`}>
                                        <Building2 className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-lg leading-tight">{w.number}</h3>
                                        <div className="text-xs font-medium text-gray-500">{w.area_sqm} м²</div>
                                    </div>
                                </div>
                                <div className="relative">
                                    {role && (
                                        <button
                                            onClick={() => setOpenMenuId(isMenuOpen ? null : w.id)}
                                            className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg transition-colors"
                                        >
                                            <MoreVertical className="w-5 h-5" />
                                        </button>
                                    )}

                                    {/* Dropdown Menu */}
                                    {isMenuOpen && (
                                        <>
                                            <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
                                            <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-20 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                                <button
                                                    onClick={() => { onEdit(w); setOpenMenuId(null); }}
                                                    className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"
                                                >
                                                    <Edit2 className="w-4 h-4 text-gray-400" />
                                                    Редактировать
                                                </button>
                                                <button
                                                    onClick={() => { onAssign(w); setOpenMenuId(null); }}
                                                    className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"
                                                >
                                                    {isRented ? (
                                                        <>
                                                            <ArrowRightLeft className="w-4 h-4 text-gray-400" />
                                                            Сменить арендатора
                                                        </>
                                                    ) : (
                                                        <>
                                                            <UserPlus className="w-4 h-4 text-gray-400" />
                                                            Назначить арендатора
                                                        </>
                                                    )}
                                                </button>
                                                {isRented && w.rental_id && (
                                                    <button
                                                        onClick={() => { onNavigateToRental(w); setOpenMenuId(null); }}
                                                        className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"
                                                    >
                                                        <FileText className="w-4 h-4 text-gray-400" />
                                                        Платежи и договор
                                                    </button>
                                                )}
                                                <div className="h-px bg-gray-100 my-1" />
                                                <button
                                                    onClick={() => { onDelete(w); setOpenMenuId(null); }}
                                                    className="w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                    Удалить
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Status and Price */}
                            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${isRented ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" : "bg-gray-50 text-gray-500 border border-gray-200"
                                    }`}>
                                    {isRented ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                                    {isRented ? "Арендован" : "Свободен"}
                                </span>
                                <div className="text-right">
                                    <div className="font-mono font-bold text-gray-900 text-lg">
                                        {w.price_per_month_rub.toLocaleString()} сум
                                    </div>
                                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">в месяц</div>
                                </div>
                            </div>

                            {/* Tenant Info */}
                            {isRented ? (
                                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 bg-white rounded-lg border border-gray-200 flex items-center justify-center text-gray-400">
                                            <User className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-0.5">Арендатор</div>
                                            <div className="font-bold text-gray-900 text-sm truncate">{w.tenant_name || "—"}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-600 font-medium pl-1">
                                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                                        {w.tenant_phone || "—"}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-gray-50 rounded-xl p-4 border border-dashed border-gray-200 text-center">
                                    <p className="text-xs font-medium text-gray-400">Нет арендатора</p>
                                    {role && (
                                        <button
                                            onClick={() => onAssign(w)}
                                            className="mt-2 text-xs font-bold text-brand hover:underline"
                                        >
                                            Назначить сейчас
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
