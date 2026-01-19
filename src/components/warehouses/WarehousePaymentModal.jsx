// src/components/warehouses/WarehousePaymentModal.jsx
import React, { useState, useEffect } from "react";
import { X, Plus, Trash2, Check } from "lucide-react";
import { RentalApi } from "../../api/services/rental";

// Единая функция форматирования — теперь здесь и везде!
const fmt = (n) => {
  if (n == null || isNaN(n)) return "0 сум";
  return Math.abs(n).toLocaleString("ru-RU") + " сум";
};

const paymentMethods = {
  cash: "Наличные",
  card: "Карта",
  bank_transfer: "Безнал",
  online: "Онлайн",
};

export default function WarehousePaymentModal({
  isOpen,
  onClose,
  months = [],
  rentalId,
  onSuccess,
  initialPayment = null,
}) {
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [method, setMethod] = useState("cash");
  const [amounts, setAmounts] = useState([""]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const firstUnpaid = months.find((m) => m.remaining_rub > 0);
      const period =
        initialPayment?.periodStart ||
        firstUnpaid?.period_start ||
        months[0]?.period_start ||
        "";
      setSelectedPeriod(period);
      setAmounts(
        initialPayment?.amount ? [initialPayment.amount.toString()] : [""]
      );
    }
  }, [isOpen, months, initialPayment]);

  if (!isOpen) return null;

  const selected = months.find((m) => m.period_start === selectedPeriod);
  const maxAmount = selected?.remaining_rub || 0;
  const total = amounts.reduce((s, v) => s + (parseFloat(v) || 0), 0);

  const addInput = () => setAmounts([...amounts, ""]);
  const updateInput = (i, val) => {
    const nums = val.replace(/[^0-9]/g, "");
    const newA = [...amounts];
    newA[i] = nums;
    setAmounts(newA);
  };
  const removeInput = (i) => {
    if (amounts.length > 1) setAmounts(amounts.filter((_, idx) => idx !== i));
  };

  const submit = async () => {
    if (total <= 0) return alert("Введите сумму больше 0");
    if (total > maxAmount && maxAmount > 0) {
      if (
        !confirm(
          `Сумма превышает остаток (${fmt(maxAmount)}). Записать как аванс?`
        )
      )
        return;
    }

    setLoading(true);
    try {
      const res = await RentalApi.record_payment({
        rental_id: rentalId,
        period_start: selectedPeriod,
        amount_rub: total,
        method,
        comment: `Оплата за период ${selected?.display || selectedPeriod}`,
      });

      alert("Оплата успешно записана!");
      onSuccess?.();
      onClose();
    } catch (e) {
      console.error(e);
      alert("Нет связи с сервером");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8">
        {/* Заголовок */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">Запись оплаты</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Период */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Период оплаты
            </label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-brand outline-none transition text-sm"
            >
              <option value="">— Выберите период —</option>
              {months.map((m) => (
                <option key={m.period_start} value={m.period_start}>
                  {m.display ||
                    `${new Date(m.period_start).toLocaleDateString(
                      "ru-RU"
                    )} – ${new Date(m.period_end).toLocaleDateString("ru-RU")}`}
                  {m.remaining_rub > 0 && ` (остаток: ${fmt(m.remaining_rub)})`}
                </option>
              ))}
            </select>
          </div>

          {/* Сумма */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Сумма
            </label>
            <div className="space-y-3">
              {amounts.map((a, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={a}
                    onChange={(e) => updateInput(i, e.target.value)}
                    placeholder="0"
                    className="flex-1 px-4 py-4 border border-gray-300 rounded-xl text-right text-xl font-bold focus:ring-2 focus:ring-brand focus:border-brand outline-none transition"
                  />
                  <span className="text-xl font-medium text-gray-600">сум</span>
                  {amounts.length > 1 && (
                    <button
                      onClick={() => removeInput(i)}
                      className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={addInput}
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-brand font-medium hover:border-brand hover:bg-brand/5 transition flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" /> Добавить ещё сумму
              </button>
            </div>

            {/* Итог */}
            {amounts.length > 1 && (
              <div className="mt-5 p-4 bg-brand/5 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-700">
                    Итого к оплате:
                  </span>
                  <span className="text-3xl font-bold text-brand">
                    {fmt(total)}
                  </span>
                </div>
                {total > maxAmount && maxAmount > 0 && (
                  <p className="text-sm text-amber-700 mt-2">
                    Превышает остаток на {fmt(total - maxAmount)} → будет аванс
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Способ оплаты */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Способ оплаты
            </label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(paymentMethods).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => setMethod(k)}
                  className={`py-4 rounded-xl font-medium transition ${method === k
                    ? "bg-brand text-white shadow-md"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                    }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Кнопки */}
        <div className="flex gap-4 p-6 border-t border-gray-100 bg-gray-50">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-4 border border-gray-300 rounded-xl font-medium hover:bg-gray-100 transition disabled:opacity-50"
          >
            Отмена
          </button>
          <button
            onClick={submit}
            disabled={loading || total <= 0 || !selectedPeriod}
            className="flex-1 py-4 bg-brand text-white rounded-xl font-medium hover:bg-brand/90 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-md flex items-center justify-center gap-2"
          >
            {loading ? (
              "Записываем..."
            ) : (
              <>
                <Check className="w-5 h-5" /> Записать оплату
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
