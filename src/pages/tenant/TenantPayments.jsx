// src/pages/tenant/TenantPayments.jsx
import React, { useContext } from "react";
import { Context } from "../../App";
import {
    FileText
} from "lucide-react";
import Sidebar from "../../components/Sidebar";

export default function TenantPayments() {
    const { tenantPayments } = useContext(Context);

    // Handle both wrapped and unwrapped response from callRPC
    const data = tenantPayments?.history ? tenantPayments : (tenantPayments?.data || {});
    const history = data.history || [];
    const balance = data.current_balance_rub || 0;
    const hasDebt = data.has_debt;
    const warehousesDebt = data.warehouses_debt || [];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Платежи и счета</h1>

            {/* Main Balance Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="relative z-10">
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2 opacity-70">Общий текущий баланс</p>
                        <div className={`text-4xl font-black tracking-tight ${balance > 0 ? 'text-emerald-600' : balance < 0 ? 'text-red-500' : 'text-gray-900'}`}>
                            {balance.toLocaleString()} сум
                        </div>
                        <p className="text-sm text-gray-400 mt-2 font-medium">
                            {balance > 0 ? "У вас есть аванс на счету" : balance < 0 ? "Имеется задолженность" : "Все счета оплачены"}
                        </p>
                    </div>
                    <div className="absolute right-0 top-0 p-8 opacity-5">
                        <FileText size={180} />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-3xl shadow-xl text-white">
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Статус</p>
                    <div className="text-2xl font-bold mb-4">
                        {hasDebt ? "Требуется оплата" : "Всё в порядке"}
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-500 ${hasDebt ? 'w-1/3 bg-amber-400' : 'w-full bg-emerald-400'}`} />
                    </div>
                </div>
            </div>

            {/* Warehouse Balances */}
            {warehousesDebt.length > 0 && (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/30">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            Баланс по складам
                        </h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {warehousesDebt.map((w, idx) => (
                            <div key={idx} className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-md transition-all duration-300">
                                <div className="flex justify-between items-start mb-3">
                                    <span className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-gray-700 shadow-sm border border-gray-100">
                                        {w.warehouse_number}
                                    </span>
                                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${w.status === 'advance' ? 'bg-emerald-50 text-emerald-600' :
                                        w.status === 'clean' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'
                                        }`}>
                                        {w.status === 'advance' ? 'Аванс' : w.status === 'clean' ? 'Оплачен' : 'Долг'}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-gray-400 font-medium">Текущий баланс</p>
                                    <p className={`text-lg font-bold tabular-nums ${w.balance_rub >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                        {w.balance_rub.toLocaleString()} сум
                                    </p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-gray-100/50 flex justify-between items-center text-[11px] text-gray-400">
                                    <span>Месяц: {w.monthly_cost_rub.toLocaleString()}</span>
                                    <span>Сутки: {w.daily_rate_rub.toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Transaction History */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50/30">
                    <h3 className="font-bold text-gray-900">История платежей</h3>
                </div>
                <div className="divide-y divide-gray-100">
                    {history.length > 0 ? (
                        history.map((record, idx) => (
                            <div key={idx} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 hover:bg-gray-50/80 transition-all duration-200">
                                <div className="flex gap-5">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border ${record.amount_rub > 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                                        }`}>
                                        <FileText className="w-7 h-7" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 text-lg">
                                            {record.type === 'payment' ? 'Пополнение счета' : 'Списание'}
                                        </p>
                                        <p className="text-sm text-gray-400 font-medium flex items-center gap-2">
                                            {record.date}
                                            {record.recorded_by && <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-gray-500 font-bold uppercase tracking-tighter"> {record.recorded_by}</span>}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-2 line-clamp-1 italic font-medium opacity-80">{record.comment || 'Без комментария'}</p>
                                    </div>
                                </div>
                                <div className="text-left sm:text-right pl-[76px] sm:pl-0">
                                    <p className={`text-2xl font-black tabular-nums ${record.amount_rub > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                        {record.amount_rub > 0 ? '+' : ''}{record.amount_rub.toLocaleString()} сум
                                    </p>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{record.method}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-20 text-center flex flex-col items-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <FileText className="w-10 h-10 text-gray-200" />
                            </div>
                            <p className="text-gray-400 font-bold">История платежей пока пуста</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
