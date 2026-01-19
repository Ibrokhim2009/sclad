// src/pages/accountant/WarehousePayments.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import WarehousePaymentDashboard from './WarehousePaymentDashboard';

export default function WarehousePayments() {
  const { rentalId } = useParams();

  // Берём роль из localStorage (или из твоего AuthContext)
  const userRole = localStorage.getItem('role') || 'accountant_primary';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Оплата аренды</h2>
        <WarehousePaymentDashboard rentalId={rentalId} userRole={userRole} />
      </div>
    </div>
  );
}