// src/components/warehouses/TerminateRentalModal.jsx
import React, { useState } from "react";
import { RentalApi } from "../../api/services/rental";

export default function TerminateRentalModal({
  isOpen,
  onClose,
  rentalId,
  warehouse,
  onSuccess,
}) {
  const [reason, setReason] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleTerminate = async () => {
    if (!confirm(`Расторгнуть договор по складу ${warehouse} с ${date}?`))
      return;

    setLoading(true);
    try {
      const res = await RentalApi.terminate_rental({
        rental_id: rentalId,
        reason: reason.trim(),
        terminate_date: date,
      });

      alert("Договор расторгнут");
      onSuccess();
      onClose();
    } catch (e) {
      alert("Ошибка сервера");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-red-600 mb-6">
          Расторгнуть договор
        </h2>

        <p className="text-gray-700 mb-6">
          Склад: <strong>{warehouse}</strong>
        </p>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">
              Дата расторжения:
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border rounded-lg px-4 py-3"
            />
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-8">
          <button
            onClick={onClose}
            className="px-6 py-3 border rounded-lg hover:bg-gray-50"
          >
            Отмена
          </button>
          <button
            onClick={handleTerminate}
            disabled={loading}
            className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-70"
          >
            {loading ? "Обработка..." : "Расторгнуть"}
          </button>
        </div>
      </div>
    </div>
  );
}
