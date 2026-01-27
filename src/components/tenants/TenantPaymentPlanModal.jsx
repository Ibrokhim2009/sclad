// src/components/tenants/TenantPaymentPlanModal.jsx
import React, { useState, useEffect, useMemo } from "react";
import { X, Calendar, Banknote, Landmark, Save, AlertCircle, Trash2, ArrowRight } from "lucide-react";
import { TenantApi } from "../../api/services/tenants";

const formatNumber = (val) => {
    if (val === "" || val === null || val === undefined) return "";
    const s = val.toString().replace(/\D/g, "");
    if (!s) return "";
    // Удаляем ведущие нули кроме случая когда число просто 0
    const cleanS = s.length > 1 ? s.replace(/^0+/, "") : s;
    return cleanS.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

const parseNumber = (val) => {
    if (!val) return 0;
    return parseFloat(val.toString().replace(/\s/g, "")) || 0;
};

export default function TenantPaymentPlanModal({
    isOpen,
    onClose,
    tenant,
    onSuccess,
}) {
    const [plannedCash, setPlannedCash] = useState("");
    const [plannedBank, setPlannedBank] = useState("");
    const [paymentStartDate, setPaymentStartDate] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && tenant) {
            setPlannedCash(tenant.planned_cash_rub?.toString() || "");
            setPlannedBank(tenant.planned_bank_rub?.toString() || "");
            setPaymentStartDate(tenant.payment_start_date || "");
        }
    }, [isOpen, tenant]);

    const debt = useMemo(() =>
        tenant?.balance_rub < 0 ? Math.abs(tenant.balance_rub) : 0
        , [tenant]);

    const totalPlanned = useMemo(() =>
        (parseNumber(plannedCash)) + (parseNumber(plannedBank))
        , [plannedCash, plannedBank]);

    const remaining = useMemo(() =>
        Math.max(0, debt - totalPlanned)
        , [debt, totalPlanned]);

    if (!isOpen || !tenant) return null;

    const handleInputChange = (setter) => (e) => {
        const rawVal = e.target.value.replace(/\D/g, "");
        setter(rawVal);
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const res = await TenantApi.update_payment_plan({
                tenant_id: tenant.tenant_id || tenant.id || tenant.user_id,
                planned_cash_rub: parseNumber(plannedCash),
                planned_bank_rub: parseNumber(plannedBank),
                payment_start_date: paymentStartDate
            });

            if (res?.status !== false) {
                onSuccess?.();
                onClose();
            } else {
                alert(res?.error || "Ошибка сохранения");
            }
        } catch (e) {
            console.error(e);
            alert("Ошибка сети");
        } finally {
            setLoading(false);
        }
    };

    // ... helper functions setFullToCash, setFullToBank remain same ...
    const setFullToCash = () => {
        setPlannedCash(debt.toString());
        setPlannedBank("0");
    };

    const setFullToBank = () => {
        setPlannedBank(debt.toString());
        setPlannedCash("0");
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-[2rem] shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col">
                {/* Header */}
                <div className="relative p-6 border-b border-gray-50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-100">
                            <Calendar className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-gray-900 leading-tight">
                                План оплат
                            </h3>
                            <p className="text-sm font-medium text-gray-400">
                                {tenant.full_name}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-400"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Status Bar */}
                    <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-2xl p-5 border border-gray-100">
                        <div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Долг</span>
                            <div className="text-lg font-black text-gray-900 tabular-nums">
                                {formatNumber(debt)} <span className="text-xs text-gray-300 ml-1">SUM</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Останется</span>
                            <div className={`text-lg font-black tabular-nums ${remaining === 0 ? "text-emerald-500" : "text-gray-900"}`}>
                                {formatNumber(remaining)} <span className="text-xs text-gray-300 ml-1">SUM</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Input Cash */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <Banknote className="w-3.5 h-3.5 text-emerald-500" />
                                    Наличными
                                </label>
                                <button
                                    onClick={setFullToCash}
                                    className="text-[10px] font-bold text-emerald-600 hover:bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 transition-colors flex items-center gap-1"
                                >
                                    Весь долг <ArrowRight className="w-3 h-3" />
                                </button>
                            </div>
                            <div className="relative group">
                                <input
                                    type="text"
                                    value={formatNumber(plannedCash)}
                                    onChange={handleInputChange(setPlannedCash)}
                                    placeholder="0"
                                    className="w-full bg-gray-50 px-5 py-4 text-2xl font-black text-gray-900 border-2 border-transparent rounded-2xl focus:border-emerald-500 focus:bg-white outline-none transition-all tabular-nums pr-16"
                                />
                                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-xs font-black text-gray-300">SUM</span>
                            </div>
                        </div>

                        {/* Input Bank */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <Landmark className="w-3.5 h-3.5 text-blue-500" />
                                    Безнал
                                </label>
                                <button
                                    onClick={setFullToBank}
                                    className="text-[10px] font-bold text-blue-600 hover:bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100 transition-colors flex items-center gap-1"
                                >
                                    Весь долг <ArrowRight className="w-3 h-3" />
                                </button>
                            </div>
                            <div className="relative group">
                                <input
                                    type="text"
                                    value={formatNumber(plannedBank)}
                                    onChange={handleInputChange(setPlannedBank)}
                                    placeholder="0"
                                    className="w-full bg-gray-50 px-5 py-4 text-2xl font-black text-gray-900 border-2 border-transparent rounded-2xl focus:border-blue-500 focus:bg-white outline-none transition-all tabular-nums pr-16"
                                />
                                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-xs font-black text-gray-300">SUM</span>
                            </div>
                        </div>

                        {/* Input Payment Start Date */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                                    Дата начала периода
                                </label>
                            </div>
                            <div className="relative group">
                                <input
                                    type="date"
                                    value={paymentStartDate}
                                    onChange={(e) => setPaymentStartDate(e.target.value)}
                                    className="w-full bg-gray-50 px-5 py-4 text-lg font-bold text-gray-900 border-2 border-transparent rounded-2xl focus:border-indigo-500 focus:bg-white outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 pt-2 bg-gray-50/50 border-t border-gray-100">
                    <div className="flex gap-4">
                        <button
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 py-4 px-6 bg-white border border-gray-200 text-gray-500 rounded-2xl font-bold text-sm hover:bg-gray-100 transition-all active:scale-95"
                        >
                            Закрыть
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="flex-[2] py-4 px-6 bg-gray-900 text-white rounded-2xl font-bold text-sm shadow-xl hover:shadow-gray-200 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? "..." : (
                                <>
                                    <Save className="w-4 h-4 text-amber-400" />
                                    Сохранить
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
