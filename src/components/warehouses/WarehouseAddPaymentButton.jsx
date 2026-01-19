// src/components/warehouses/WarehouseAddPaymentButton.jsx
import React from "react";

export default function WarehouseAddPaymentButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg shadow-sm transition"
    >
      + Записать оплату
    </button>
  );
}
