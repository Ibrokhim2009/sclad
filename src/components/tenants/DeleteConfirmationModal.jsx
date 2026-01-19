// src/components/tenants/DeleteConfirmationModal.jsx
import React from "react";

export default function DeleteConfirmationModal({ onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm mx-4">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Удалить платеж?
        </h2>
        <p className="text-gray-600 mb-6">Это действие нельзя отменить.</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            Отмена
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
          >
            Удалить
          </button>
        </div>
      </div>
    </div>
  );
}
