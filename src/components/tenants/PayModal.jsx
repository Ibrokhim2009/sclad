// src/components/tenants/PayModal.jsx
import React, { useState, useEffect } from "react";
import { RentalApi } from "../../api/services/rental";
import { PaymentsApi } from "../../api/services/payments";
import { X, CreditCard, Calendar, CheckCircle, Loader2 } from "lucide-react";

export default function PayModal({ rentalId, onClose, onSuccess }) {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [amount, setAmount] = useState("");
    const [comment, setComment] = useState("");
    const [paymentLoading, setPaymentLoading] = useState(false);

    useEffect(() => {
        loadDashboard();
    }, [rentalId]);

    const loadDashboard = async () => {
        try {
            const res = await RentalApi.get_dashboard(rentalId);
            setDashboard(res);
            // Pre-fill amount with debt if exists
            if (res && res.balance_bg_rub_abs && res.balance_bg_color === "red") {
                setAmount(res.balance_bg_rub_abs);
            }
        } catch (e) {
            console.error(e);
            alert("Ошибка загрузки данных договора");
        } finally {
            setLoading(false);
        }
    };

    const handlePay = async () => {
        if (!amount || Number(amount) <= 0) {
            alert("Введите сумму");
            return;
        }
        setPaymentLoading(true);
        try {
            const params = {
                rental_id: rentalId,
                amount_rub: Number(amount),
                method: "cash", // Default to cash for now
                comment: comment || "Оплата через админ-панель",
                created_at: new Date().toISOString()
            };

            const res = await RentalApi.record_payment(params);
            if (res.success || res.status) {
                alert("Оплата успешно принята");
                onSuccess?.();
                onClose();
            } else {
                alert(res.error || res.message || "Ошибка оплаты");
            }
        } catch (e) {
            console.error(e);
            alert("Ошибка сервера");
        } finally {
            setPaymentLoading(false);
        }
    };

    if (loading) return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
    );

    if (!dashboard) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b">
                    <h3 className="font-bold text-gray-900">Принять оплату</h3>
                    <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
                </div>

                <div className="p-4 space-y-4">
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex justify-between items-center">
                        <div>
                            <p className="text-xs text-gray-500">Склад</p>
                            <p className="font-medium text-gray-900">{dashboard.warehouse_number}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">Текущий баланс</p>
                            <p className={`font-bold ${dashboard.balance_bg_color === "red" ? "text-red-600" : "text-emerald-600"
                                }`}>
                                {dashboard.balance_bg_rub_formatted}
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Сумма оплаты (сум)</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full px-3 py-2 border rounded-md focus:ring-1 focus:ring-brand outline-none"
                            placeholder="0"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Комментарий</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="w-full px-3 py-2 border rounded-md focus:ring-1 focus:ring-brand outline-none text-sm"
                            rows={2}
                        />
                    </div>
                </div>

                <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
                    <button onClick={onClose} className="px-4 py-2 border rounded-md text-sm text-gray-700 hover:bg-gray-100">
                        Отмена
                    </button>
                    <button
                        onClick={handlePay}
                        disabled={paymentLoading}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-md text-sm hover:bg-emerald-700 flex items-center gap-2"
                    >
                        {paymentLoading ? "Обработка..." : "Принять оплату"}
                    </button>
                </div>
            </div>
        </div>
    );
}
