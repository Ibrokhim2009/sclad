// src/components/warehouses/AssignTenantModal.jsx
import React, { useState, useContext, useMemo } from "react";
import { Context } from "../../App";
import { RentalApi } from "../../api/services/rental";
import { Search, User, Mail, Phone, X, Check } from "lucide-react";

export default function AssignTenantModal({
  warehouse,
  isOpen,
  onClose,
  onSuccess,
}) {
  const { tenants = [] } = useContext(Context);
  const [search, setSearch] = useState("");
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);

  const filteredTenants = useMemo(() => {
    if (!search.trim()) return tenants;
    const term = search.toLowerCase();
    return tenants.filter(
      (t) =>
        t.full_name?.toLowerCase().includes(term) ||
        t.email?.toLowerCase().includes(term) ||
        t.phone?.includes(term) ||
        t.username?.toLowerCase().includes(term)
    );
  }, [tenants, search]);

  const handleAssign = async () => {
    if (!selectedTenantId) {
      alert("Выберите арендатора");
      return;
    }

    const tenant = tenants.find((t) => String(t.user_id) === selectedTenantId);
    const action = warehouse.status === "Арендован" ? "сменить" : "назначить";

    if (
      !confirm(
        `Подтвердите действие:\n\n${action.toUpperCase()} арендатора на склад №${warehouse.number
        }\n\nНовый арендатор: ${tenant.full_name || tenant.email
        }\nДата начала: ${startDate}`
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      const res = await RentalApi.change_tenant({
        warehouse_id: warehouse.id,
        tenant_id: Number(selectedTenantId),
        start_date: startDate,
      });

      if (res.status === true || res.success) {
        alert(
          warehouse.status === "Арендован"
            ? "Арендатор успешно сменён"
            : "Арендатор успешно назначен"
        );
        onSuccess?.();
        onClose();
      } else {
        alert(res.error || "Неизвестная ошибка");
      }
    } catch (err) {
      console.error(err);
      alert("Ошибка соединения с сервером");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {warehouse.status === "Арендован" ? "Сменить" : "Назначить"}{" "}
              арендатора
            </h2>
            <p className="text-sm text-gray-600 mt-0.5">
              Склад №{warehouse.number} • {warehouse.area_sqm} м² •{" "}
              {warehouse.price_per_month_rub.toLocaleString()} сум/мес
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md transition"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto max-h-[60vh]">
          {/* Поиск */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по имени, телефону, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none"
            />
          </div>

          {/* Дата начала */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Дата начала аренды
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none"
            />
          </div>

          {/* Список арендаторов */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredTenants.length === 0 ? (
              <p className="text-center text-gray-500 py-8 text-sm">
                Арендаторы не найдены
              </p>
            ) : (
              filteredTenants.map((tenant) => {
                const isSelected = String(tenant.user_id) === selectedTenantId;

                return (
                  <div
                    key={tenant.user_id}
                    onClick={() => setSelectedTenantId(String(tenant.user_id))}
                    className={`p-3.5 rounded-md border transition-all cursor-pointer ${isSelected
                        ? "border-brand bg-brand/5"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSelected
                              ? "border-brand bg-brand"
                              : "border-gray-300"
                            }`}
                        >
                          {isSelected && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {tenant.full_name || "Без имени"}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {tenant.email}
                            </span>
                            {tenant.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {tenant.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="text-brand text-xs font-medium">
                          Выбран
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Футер */}
        <div className="flex justify-end gap-3 p-5 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-5 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition text-sm font-medium"
          >
            Отмена
          </button>
          <button
            onClick={handleAssign}
            disabled={loading || !selectedTenantId}
            className="px-6 py-2 bg-brand text-white rounded-md hover:bg-brand/90 disabled:opacity-60 disabled:cursor-not-allowed transition text-sm font-medium flex items-center gap-2"
          >
            {loading ? (
              <>Сохранение...</>
            ) : (
              <>
                {warehouse.status === "Арендован" ? "Сменить" : "Назначить"}{" "}
                арендатора
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
