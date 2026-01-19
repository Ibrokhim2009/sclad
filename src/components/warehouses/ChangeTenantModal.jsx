// src/components/warehouses/ChangeTenantModal.jsx
import React, { useState, useContext } from "react";
import { Context } from "../../App";
import { RentalApi } from "../../api/services/rental";
import { X, AlertCircle } from "lucide-react";

export default function ChangeTenantModal({
  isOpen,
  onClose,
  warehouseId,
  currentTenant,
  onSuccess,
}) {
  const { tenants = [] } = useContext(Context);
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const selectedTenant = tenants.find(
    (t) => String(t.user_id) === selectedTenantId
  );

  const handleSubmit = async () => {
    if (!selectedTenantId) return alert("Выберите арендатора");
    if (!startDate) return alert("Выберите дату начала");

    if (
      !confirm(
        `Сменить арендатора?\n\nСклад будет передан с ${startDate}\n\nТекущий: ${currentTenant}\nНовый: ${
          selectedTenant?.full_name || selectedTenant?.email
        }`
      )
    )
      return;

    setLoading(true);
    try {
      const res = await RentalApi.change_tenant({
        warehouse_id: warehouseId,
        tenant_id: Number(selectedTenantId),
        start_date: startDate,
      });

      if (res.status) {
        alert("Арендатор успешно сменён!");
        onSuccess?.();
        onClose();
      } else {
        alert(res.error || "Ошибка");
      }
    } catch (e) {
      alert("Ошибка соединения");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-amber-900">Смена арендатора</h3>
            <p className="text-sm text-amber-800 mt-1">
              Старый договор будет закрыт на день раньше выбранной даты.
            </p>
          </div>
          <button onClick={onClose} className="ml-auto">
            <X className="w-5 h-5 text-amber-700" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm text-gray-600 mb-2">Текущий арендатор</p>
            <p className="font-semibold text-gray-900">{currentTenant}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Новый арендатор
            </label>
            <select
              value={selectedTenantId}
              onChange={(e) => setSelectedTenantId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
            >
              <option value="">— Выберите —</option>
              {tenants.map((t) => (
                <option key={t.user_id} value={t.user_id}>
                  {t.full_name || t.email} ({t.phone || "без телефона"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Дата начала новой аренды
            </label>
            <input
              type="date"
              value={startDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
            />
            <p className="text-xs text-gray-500 mt-2">
              Можно выбрать сегодня или будущую дату
            </p>
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-4 flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-3 border border-gray-300 rounded-xl hover:bg-gray-100 transition font-medium"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !selectedTenantId}
            className="flex-1 py-3 bg-amber-600 text-white rounded-xl hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium shadow-sm"
          >
            {loading ? "Сохраняем..." : "Сменить арендатора"}
          </button>
        </div>
      </div>
    </div>
  );
}
