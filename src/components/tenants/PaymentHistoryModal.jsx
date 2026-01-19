import React, { useState, useEffect } from "react";
import { PaymentsApi } from "../../api/services/payments";
import { X, Calendar, Edit2, Trash2, CheckCircle, Save, Loader2, ArrowLeft, ArrowRight } from "lucide-react";

export default function PaymentHistoryModal({ onClose }) {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null); // ID of payment being edited
    const [editForm, setEditForm] = useState({});

    useEffect(() => {
        loadPayments();
    }, []);

    const loadPayments = async () => {
        try {
            setLoading(true);
            const res = await PaymentsApi.get_all_payments({});
            // API returns { tenants: [ { payments: [] } ] } or similar structure?
            // Based on USER_REQUEST, "get_all_payments" returns:
            // { tenants: [ { payments: [...] } ] }
            // We need to flatten this list to show a history

            let all = [];
            if (res && res.data && res.data.tenants) {
                res.data.tenants.forEach(t => {
                    if (t.payments) {
                        // Add tenant info to each payment for display
                        t.payments.forEach(p => {
                            all.push({
                                ...p,
                                tenant_name: t.tenant.full_name,
                                tenant_phone: t.tenant.phone
                            });
                        });
                    }
                });
            }

            // Sort by date desc
            all.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            setPayments(all);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (paymentId) => {
        if (!confirm("Вы уверены, что хотите удалить этот платеж?")) return;
        try {
            const res = await PaymentsApi.delete_payment({ payment_id: paymentId });
            if (res.status || res.success) {
                setPayments(prev => prev.filter(p => p.id !== paymentId));
                alert("Платеж удален");
            } else {
                alert(res.error || "Ошибка удаления");
            }
        } catch (e) {
            console.error(e);
            alert("Ошибка сети");
        }
    };

    const startEdit = (payment) => {
        setEditingId(payment.id);
        setEditForm({
            amount_rub: payment.amount_rub,
            method: payment.method_code || "cash",
            comment: payment.comment || "",
            created_at: payment.created_at_date || new Date().toISOString().split('T')[0]
        });
    };

    const saveEdit = async () => {
        try {
            const params = {
                payment_id: editingId,
                amount_rub: Number(editForm.amount_rub),
                method: editForm.method,
                comment: editForm.comment,
                created_at: new Date(editForm.created_at).toISOString()
            };

            const res = await PaymentsApi.edit_payment(params);

            if (res.status || res.success) {
                setEditingId(null);
                loadPayments(); // Reload to refresh data properly
                alert("Платеж обновлен");
            } else {
                alert(res.error || "Ошибка обновления");
            }
        } catch (e) {
            console.error(e);
            alert("Ошибка сети");
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[80] p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full h-[80vh] flex flex-col">
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-900">История платежей</h2>
                    <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
                </div>

                <div className="flex-1 overflow-auto p-4">
                    {loading ? (
                        <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-brand" /></div>
                    ) : payments.length === 0 ? (
                        <p className="text-center text-gray-500 py-10">История пуста</p>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-700 font-medium border-b sticky top-0">
                                <tr>
                                    <th className="px-4 py-3">Дата</th>
                                    <th className="px-4 py-3">Арендатор</th>
                                    <th className="px-4 py-3">Сумма</th>
                                    <th className="px-4 py-3">Метод</th>
                                    <th className="px-4 py-3">Комментарий</th>
                                    <th className="px-4 py-3 text-right">Действия</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {payments.map(p => {
                                    const isEditing = editingId === p.id;

                                    if (isEditing) {
                                        return (
                                            <tr key={p.id} className="bg-blue-50">
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="date"
                                                        value={editForm.created_at}
                                                        onChange={e => setEditForm({ ...editForm, created_at: e.target.value })}
                                                        className="border rounded px-2 py-1 w-full text-xs"
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-gray-500">{p.tenant_name}</td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={editForm.amount_rub}
                                                        onChange={e => setEditForm({ ...editForm, amount_rub: e.target.value })}
                                                        className="border rounded px-2 py-1 w-24 text-xs"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <select
                                                        value={editForm.method}
                                                        onChange={e => setEditForm({ ...editForm, method: e.target.value })}
                                                        className="border rounded px-2 py-1 w-full text-xs"
                                                    >
                                                        <option value="cash">Наличные</option>
                                                        <option value="card">Карта</option>
                                                        <option value="bank_transfer">Перечисление</option>
                                                    </select>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        value={editForm.comment}
                                                        onChange={e => setEditForm({ ...editForm, comment: e.target.value })}
                                                        className="border rounded px-2 py-1 w-full text-xs"
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-right flex items-center justify-end gap-2">
                                                    <button onClick={saveEdit} className="p-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200">
                                                        <Save className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => setEditingId(null)} className="p-1.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    }

                                    return (
                                        <tr key={p.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                                {new Date(p.created_at).toLocaleDateString()}
                                                <div className="text-[10px] text-gray-400">
                                                    {new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-gray-900">{p.tenant_name}</div>
                                                <div className="text-xs text-gray-500">{p.tenant_phone}</div>
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-emerald-600">
                                                +{Number(p.amount_rub).toLocaleString()} сум
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="px-2 py-0.5 rounded text-xs bg-gray-100 border border-gray-200">
                                                    {p.method}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-500 text-xs italic max-w-[200px] truncate">
                                                {p.comment || "—"}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {!p.confirmed && (
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            onClick={() => startEdit(p)}
                                                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition"
                                                            title="Редактировать"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(p.id)}
                                                            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition"
                                                            title="Удалить"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                )}
                                                {p.confirmed && (
                                                    <span className="text-xs text-green-600 flex items-center justify-end gap-1">
                                                        <CheckCircle className="w-3 h-3" /> Подтвержден
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
