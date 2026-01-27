// src/components/tenants/TenantCloseDebtsModal.jsx
import React, { useState, useEffect, useMemo } from "react";
import { X, Wallet, AlertCircle, Plus, Trash2, CreditCard, Banknote, Landmark, Globe } from "lucide-react";
import { RentalApi } from "../../api/services/rental";

const fmt = (n) =>
  n != null ? Math.abs(n).toLocaleString("ru-RU") + " sum" : "0 sum";

export default function TenantCloseDebtsModal({
  isOpen,
  onClose,
  tenant,
  onSuccess,
}) {
  const role = localStorage.getItem("role");
  const isSecondary = role === "accountant_secondary";

  const [splits, setSplits] = useState([
    { id: Date.now(), amount: "", method: isSecondary ? "bank_transfer" : "cash", comment: "" }
  ]);
  const [loading, setLoading] = useState(false);

  // При открытии — подставляем долг в первый сплит
  useEffect(() => {
    if (isOpen && tenant?.balance_rub < 0) {
      setSplits([
        { id: Date.now(), amount: Math.abs(tenant.balance_rub).toString(), method: isSecondary ? "bank_transfer" : "cash", comment: "Полное закрытие долгов" }
      ]);
    } else if (isOpen) {
      setSplits([{ id: Date.now(), amount: "", method: isSecondary ? "bank_transfer" : "cash", comment: "" }]);
    }
  }, [isOpen, tenant, isSecondary]);

  const debt = useMemo(() =>
    tenant?.balance_rub < 0 ? Math.abs(tenant.balance_rub) : 0
    , [tenant]);

  const totalCalculated = useMemo(() =>
    splits.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0)
    , [splits]);

  if (!isOpen || !tenant) return null;

  const paymentMethods = [
    { id: "cash", label: "Наличные", icon: Banknote, color: "text-emerald-600", bg: "bg-emerald-50" },
    { id: "card", label: "Карта", icon: CreditCard, color: "text-blue-600", bg: "bg-blue-50" },
    { id: "bank_transfer", label: "Безнал", icon: Landmark, color: "text-violet-600", bg: "bg-violet-50" },
    { id: "online", label: "Онлайн", icon: Globe, color: "text-orange-600", bg: "bg-orange-50" },
  ].filter(m => !isSecondary || m.id !== "cash");

  const addSplit = () => {
    setSplits([...splits, { id: Date.now(), amount: "", method: isSecondary ? "bank_transfer" : "cash", comment: "" }]);
  };

  const removeSplit = (id) => {
    if (splits.length > 1) {
      setSplits(splits.filter(s => s.id !== id));
    }
  };

  const updateSplit = (id, field, value) => {
    setSplits(splits.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleSubmit = async () => {
    if (totalCalculated <= 0) {
      alert("Общая сумма должна быть больше 0");
      return;
    }

    setLoading(true);
    try {
      const formattedSplits = splits
        .filter(s => (parseFloat(s.amount) || 0) > 0)
        .map(s => ({
          amount: parseFloat(s.amount),
          method: s.method,
          comment: s.comment.trim() || "Закрытие долгов"
        }));

      const res = await RentalApi.close_tenant_debts({
        tenant_id: tenant.tenant_id,
        splits: formattedSplits
      });

      // API structure might return {ok: true} or just the data. 
      // Checking based on typical implementation
      if (res?.status !== false) {
        alert("Оплата успешно распределена!");
        onSuccess?.();
        onClose();
      } else {
        alert(res?.error || "Ошибка при закрытии долгов");
      }
    } catch (e) {
      console.error(e);
      alert("Ошибка при отправке данных");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-gray-200/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center ring-4 ring-primary/5">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900 tracking-tight">
                Разделение оплаты
              </h3>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                {tenant.full_name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-gray-200 rounded-xl transition-all duration-200 text-gray-400 hover:text-gray-900"
            disabled={loading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Debt Summary Card */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 bg-red-50/50 border border-red-100 rounded-2xl p-5">
              <div className="text-[11px] font-black text-red-500 uppercase tracking-widest mb-1">Текущий долг</div>
              <div className="text-3xl font-black text-red-600 tabular-nums">
                {fmt(debt)}
              </div>
            </div>
            <div className="flex-1 bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5">
              <div className="text-[11px] font-black text-emerald-500 uppercase tracking-widest mb-1">Итого к оплате</div>
              <div className="text-3xl font-black text-emerald-600 tabular-nums">
                {fmt(totalCalculated)}
              </div>
            </div>
          </div>

          {/* Splits List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Состав платежа</h4>
              <button
                onClick={addSplit}
                className="flex items-center gap-2 text-primary font-bold text-xs hover:bg-primary/5 px-3 py-1.5 rounded-lg transition-colors border border-primary/20"
              >
                <Plus className="w-4 h-4" />
                ДОБАВИТЬ ПЛАТЕЖ
              </button>
            </div>

            <div className="space-y-4">
              {splits.map((split, index) => (
                <div
                  key={split.id}
                  className="bg-gray-50/50 border border-gray-100 rounded-2xl p-4 sm:p-5 relative group animate-in slide-in-from-top-4 duration-300"
                >
                  {splits.length > 1 && (
                    <button
                      onClick={() => removeSplit(split.id)}
                      className="absolute -top-2 -right-2 w-8 h-8 bg-white border border-gray-100 shadow-sm rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors z-10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Amount Input */}
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 block">Сумма</label>
                        <div className="relative">
                          <input
                            type="text"
                            value={split.amount}
                            onChange={(e) => updateSplit(split.id, "amount", e.target.value.replace(/[^0-9.]/g, ""))}
                            placeholder="0"
                            className="w-full bg-white px-4 py-3 text-lg font-black text-gray-900 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all tabular-nums pr-12"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">sum</span>
                        </div>
                      </div>

                      {/* Method Selection */}
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 block">Метод</label>
                        <div className="grid grid-cols-2 gap-2">
                          {paymentMethods.map(m => (
                            <button
                              key={m.id}
                              onClick={() => updateSplit(split.id, "method", m.id)}
                              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all duration-200 ${split.method === m.id
                                ? `border-primary bg-primary/5 text-primary shadow-sm`
                                : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                                }`}
                            >
                              <m.icon className={`w-4 h-4 ${split.method === m.id ? 'text-primary' : 'text-gray-400'}`} />
                              <span className="text-xs font-bold truncate">{m.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Comment */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 block">Комментарий</label>
                      <input
                        type="text"
                        value={split.comment}
                        onChange={(e) => updateSplit(split.id, "comment", e.target.value)}
                        placeholder="Например: Оплата по договору №123..."
                        className="w-full bg-white px-4 py-2.5 text-sm font-medium border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50/50">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-4 px-6 border border-gray-200 text-gray-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-white hover:border-gray-300 transition-all active:scale-95 disabled:opacity-50"
            >
              Отмена
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || totalCalculated <= 0}
              className="flex-[2] py-4 px-6 bg-primary text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Wallet className="w-4 h-4" />
                  Подтвердить платеж
                </>
              )}
            </button>
          </div>

          {totalCalculated > debt && debt > 0 && (
            <div className="mt-4 flex items-center gap-2 justify-center text-emerald-600 bg-emerald-50 py-2 px-4 rounded-xl border border-emerald-100">
              <AlertCircle className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase tracking-tight">
                {fmt(totalCalculated - debt)} пойдёт как аванс на будущие месяцы
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

