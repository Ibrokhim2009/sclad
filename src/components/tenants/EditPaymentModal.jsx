// src/components/tenants/EditPaymentModal.jsx
import React, { useState } from "react";
import { X } from "lucide-react";

export default function EditPaymentModal({ payment, onClose, onSave }) {
  const [amountRub, setAmountRub] = useState(payment.amount_rub || 0);
  const [method, setMethod] = useState(payment.method_code || "cash");
  const [comment, setComment] = useState(payment.comment || "");
  const [createdAt, setCreatedAt] = useState(
    payment.created_at
      ? new Date(payment.created_at).toISOString().slice(0, 10)
      : ""
  );

  const handleSave = () => {
    onSave({
      payment_id: payment.id,
      amount_rub: Number(amountRub),
      method,
      comment: comment.trim(),
      created_at: createdAt,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            Редактировать платеж
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Сумма (sum)
            </label>
            <input
              type="number"
              value={amountRub}
              onChange={(e) =>
                setAmountRub(e.target.value ? Number(e.target.value) : "")
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Способ оплаты
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="cash">Наличными</option>
              <option value="card">Картой</option>
              <option value="transfer">Переводом</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Комментарий
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Необязательно"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Дата платежа
            </label>
            <input
              type="date"
              value={createdAt}
              onChange={(e) => setCreatedAt(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              Отмена
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}