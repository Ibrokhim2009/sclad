// src/pages/tenant/TenantDashboard.jsx
import React, { useContext } from "react";
import { Context } from "../../App";
import {
    Building2,
    Wallet,
    Bell,
    CreditCard,
    User,
    Clock,
    AlertCircle,
    CheckCircle
} from "lucide-react";
import Sidebar from "../../components/Sidebar";

export default function TenantDashboard() {
    const { tenantDashboard } = useContext(Context);

    // Handle both wrapped and unwrapped response from callRPC
    const data = (tenantDashboard?.tenant || tenantDashboard?.data?.tenant)
        ? (tenantDashboard?.data ? tenantDashboard.data : tenantDashboard)
        : {};

    const profile = data.tenant?.profile || {};
    const balance = data.tenant?.balance || {};
    const stats = data.tenant?.stats || {};
    const manager = data.tenant?.manager || {};
    const invoiceData = data.invoices || {};

    const formatSum = (val) => {
        if (val === undefined || val === null) return "0 сум";
        return val.toLocaleString() + " сум";
    };

    return (
        <div className="space-y-8">
            {/* Hero Welcome Section */}
            <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-[2.5rem] p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden border border-white/5">
                <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12 translate-x-12 -translate-y-12">
                    <Building2 size={320} />
                </div>

                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-2 py-1.5 px-4 bg-emerald-500/20 rounded-full text-emerald-400 text-xs font-bold uppercase tracking-widest border border-emerald-500/20">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                {profile.status_text || "Активный статус"}
                            </div>
                            <h1 className="text-4xl sm:text-5xl font-black leading-tight italic">
                                Салом, {profile.short_name || "Арендатор"}!
                            </h1>
                            <p className="text-gray-400 text-lg max-w-md font-medium">
                                Вы сотрудничаете с нами уже <span className="text-white font-bold">{profile.days_with_us || 0} дней</span>.
                            </p>
                        </div>

                        <div className="bg-white/5 backdrop-blur-2xl rounded-[2rem] p-8 border border-white/10 min-w-[320px] shadow-2xl">
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-3 opacity-60">Текущий баланс</p>
                            <div className={`text-4xl font-black tracking-tighter ${balance.has_debt ? 'text-red-400' : 'text-emerald-400'}`}>
                                {balance.total_rub ? formatSum(balance.total_rub) : balance.formatted_debt?.replace('₽', 'сум') || "0 сум"}
                            </div>
                            {balance.has_debt && (
                                <div className="mt-4 flex items-center gap-2 text-red-300 text-sm font-bold bg-red-500/10 p-3 rounded-xl border border-red-500/20">
                                    <AlertCircle className="w-4 h-4" />
                                    Требуется пополнение
                                </div>
                            )}
                            {!balance.has_debt && balance.total_rub > 0 && (
                                <div className="mt-4 flex items-center gap-2 text-emerald-300 text-sm font-bold bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                                    <CheckCircle className="w-4 h-4" />
                                    У вас есть аванс
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Premium Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Склады', val: stats.active_rentals || 0, icon: Building2, color: 'indigo' },
                    { label: 'Всего оплат', val: stats.total_spent_rub ? formatSum(stats.total_spent_rub) : stats.formatted_total_spent?.replace('₽', 'сум') || "0 сум", icon: Wallet, color: 'emerald' },
                    { label: 'След. платеж', val: invoiceData.next_period || "—", icon: Clock, color: 'amber' },
                    { label: 'Уровень', val: stats.level || "Стандарт", icon: User, color: 'blue' }
                ].map((s, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                        <div className={`w-12 h-12 bg-${s.color}-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                            <s.icon className={`w-6 h-6 text-${s.color}-600`} />
                        </div>
                        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1">{s.label}</p>
                        <p className="text-xl font-black text-gray-900 tracking-tight">{s.val}</p>
                    </div>
                ))}
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Manager Card */}
                <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 lg:col-span-1">
                    <h3 className="font-black text-gray-900 mb-6 flex items-center gap-3 uppercase tracking-tighter text-sm">
                        <User className="w-5 h-5 text-gray-400" />
                        Ваш менеджер
                    </h3>
                    <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-gray-100 rounded-[1.25rem] flex items-center justify-center text-gray-400 border border-gray-50">
                                <User className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="font-black text-xl text-gray-900 leading-tight">{manager.name || "Не назначен"}</p>
                                <p className="text-gray-400 text-sm font-medium mt-1">{manager.phone || "—"}</p>
                            </div>
                        </div>
                        <div className="pt-6 border-t border-gray-50">
                            <button className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 active:scale-95 transition shadow-lg shadow-gray-900/10">
                                Позвонить менеджеру
                            </button>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 lg:col-span-2">
                    <h3 className="font-black text-gray-900 mb-6 flex items-center gap-3 uppercase tracking-tighter text-sm">
                        <Bell className="w-5 h-5 text-gray-400" />
                        Последние уведомления
                    </h3>
                    <div className="space-y-4">
                        <div className="flex gap-4 items-start p-6 bg-blue-50/50 rounded-3xl border border-blue-100 group hover:bg-blue-50 transition-colors">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-blue-100 flex items-center justify-center flex-shrink-0">
                                <AlertCircle className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-base font-bold text-gray-900 leading-tight">Добро пожаловать в личный кабинет!</p>
                                <p className="text-sm text-gray-600 mt-2 font-medium opacity-80 leading-relaxed">
                                    Здесь вы можете контролировать баланс, просматривать историю платежей и управлять своими складами онлайн.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
