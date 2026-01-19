// src/components/tenants/TenantsHeader.jsx
import React from "react";
import { Plus } from "lucide-react";

export default function TenantsHeader({ count, role, onCreate }) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          Арендаторы
        </h1>
        <p className="text-sm text-gray-500 mt-1 font-medium">
          Активных записей: <span className="text-gray-900">{count}</span>
        </p>
      </div>
      {role && onCreate && (
        <button
          onClick={onCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-sm ring-1 ring-primary/10"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Добавить</span>
        </button>
      )}
    </div>
  );
}