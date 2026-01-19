// src/components/warehouses/WarehouseDebtHeader.jsx
import React from "react";

const fmt = (n) =>
  n == null || isNaN(n) ? "—" : Math.abs(n).toLocaleString("ru-RU") + " сум";

export default function WarehouseDebtHeader({ data }) {
  const balance = data?.total_due_rub || 0; // может быть отрицательным!
  const monthlyCost =
    data?.monthly_cost_rub || data?.monthly_cost_full_rub || 0;

  const isDebt = balance > 0;
  const isAdvance = balance < 0;
  const amount = Math.abs(balance);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">
        СКЛАД {data.warehouse} │ {data.tenant}
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-lg">
        <div>
          <span className="text-gray-600">Месячная плата:</span>{" "}
          <strong>{fmt(monthlyCost)}</strong>
        </div>
        <div>
          <span className="text-gray-600">
            {isDebt ? "Текущий долг:" : isAdvance ? "Аванс:" : "Баланс:"}
          </span>{" "}
          <span
            className={`font-bold text-2xl ${isDebt
                ? "text-red-600"
                : isAdvance
                  ? "text-green-600"
                  : "text-gray-600"
              }`}
          >
            {fmt(amount)}
            {isAdvance && (
              <span className="text-sm ml-2 font-normal">(переплата)</span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
