// src/components/tenants/TenantDetailsModal.jsx
import React from "react";
import {
  X,
  Phone,
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export default function TenantDetailsModal({ tenant, onClose, onPay }) {
  if (!tenant) return null;

  const formatSum = (n) =>
    n != null && n !== 0
      ? Math.abs(n).toLocaleString("ru-RU", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }) + " sum"
      : "0 sum";

  const formatPhone = (p) =>
    p
      ? `${p.slice(0, 4)} ${p.slice(4, 6)} ${p.slice(6, 9)} ${p.slice(9)}`
      : "—";

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getPaymentMethodBadge = (method_code) => {
    const styles = {
      cash: "bg-emerald-50 text-emerald-700 border-emerald-100",
      card: "bg-sky-50 text-sky-700 border-sky-100",
      bank_transfer: "bg-violet-50 text-violet-700 border-violet-100",
      online: "bg-indigo-50 text-indigo-700 border-indigo-100",
    };
    return styles[method_code] || "bg-gray-50 text-gray-700 border-gray-100";
  };

  const balance = tenant.balance_rub || 0;
  const hasDebt = balance < 0;
  const hasAdvance = balance > 0;
  const debtAmount = hasDebt ? Math.abs(balance) : 0;
  const advanceAmount = hasAdvance ? balance : 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col border border-gray-100">
        {/* Компактный заголовок */}
        <div className="bg-gradient-to-r from-brand to-brand/90 text-white px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-white/20 rounded-xl flex items-center justify-center font-bold text-lg sm:text-xl backdrop-blur flex-shrink-0 ring-2 ring-white/30">
              {tenant.full_name?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base sm:text-lg font-bold truncate">
                {tenant.full_name || "Без имени"}
              </h2>
              <p className="text-[11px] sm:text-xs opacity-90 font-medium">
                {tenant.active_rentals > 0
                  ? `${tenant.active_rentals} активный`
                  : "Нет активных"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 hover:bg-white/20 rounded-lg transition flex-shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Контент */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {/* Телефон */}
          <div className="flex items-center gap-2.5 p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-9 h-9 bg-brand/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Phone className="w-4 h-4 text-brand" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] uppercase text-gray-400 mb-0.5 font-semibold tracking-wide">
                Телефон
              </div>
              <div className="font-semibold text-gray-900 text-[14px] font-mono">
                {formatPhone(tenant.phone)}
              </div>
            </div>
          </div>

          {/* Финансы - Screenshot 1 Style */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {/* Долг */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 text-gray-400 text-[11px] uppercase tracking-wider mb-2 font-bold">
                <DollarSign className="w-4 h-4" />
                долг
              </div>
              <div className="text-2xl font-black text-red-600 tabular-nums">
                {tenant.debt_rub > 0 ? formatSum(tenant.debt_rub) : "0 sum"}
              </div>
            </div>

            {/* Оплачено */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 text-gray-400 text-[11px] uppercase tracking-wider mb-2 font-bold">
                <TrendingUp className="w-4 h-4" />
                оплачено
              </div>
              <div className="text-2xl font-black text-emerald-600 tabular-nums">
                {formatSum(tenant.totalPaid || 0)}
              </div>
            </div>

            {/* Начислено */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 text-gray-400 text-[11px] uppercase tracking-wider mb-2 font-bold">
                <Calendar className="w-4 h-4" />
                начислено
              </div>
              <div className="text-2xl font-black text-gray-900 tabular-nums">
                {formatSum(tenant.totalAccrued || 0)}
              </div>
            </div>

            {/* Планируемый нал */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 text-gray-400 text-[11px] uppercase tracking-wider mb-2 font-bold">
                <Wallet className="w-4 h-4" />
                К оплате (Нал)
              </div>
              <div className="text-2xl font-black text-amber-600 tabular-nums">
                {formatSum(tenant.planned_cash_rub || 0)}
              </div>
            </div>

            {/* Планируемый безнал */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 text-gray-400 text-[11px] uppercase tracking-wider mb-2 font-bold">
                <CreditCard className="w-4 h-4" />
                К оплате (Безнал)
              </div>
              <div className="text-2xl font-black text-blue-600 tabular-nums">
                {formatSum(tenant.planned_bank_rub || 0)}
              </div>
            </div>

            {/* Оплатить долг */}
            <div className="bg-gray-50 p-1 rounded-2xl flex items-center justify-center">
              <button
                onClick={() => {
                  if (typeof onPay === 'function') {
                    onPay(tenant);
                  } else {
                    alert("Функционал оплаты находится в разработке");
                  }
                }}
                className="w-full h-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all duration-300 shadow-lg shadow-primary/20 flex items-center justify-center gap-2 text-sm"
              >
                <Wallet className="w-5 h-5" />
                Оплатить
              </button>
            </div>
          </div>

          {/* Склады */}
          {tenant.isRented && tenant.warehouseCount > 0 ? (
            <div>
              <h3 className="text-[13px] sm:text-sm font-semibold text-gray-900 mb-2.5 flex items-center gap-2">
                <div className="w-5 h-5 bg-brand/10 rounded-lg flex items-center justify-center">
                  <Building2 className="w-3.5 h-3.5 text-brand" />
                </div>
                Склады ({tenant.warehouseCount})
              </h3>
              <div className="space-y-2">
                {tenant.warehouses.map((warehouse) => (
                  <div
                    key={warehouse.id}
                    className="bg-white border border-gray-100 rounded-2xl p-4 hover:border-brand/30 hover:shadow-md transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-brand/5 rounded-xl flex items-center justify-center group-hover:bg-brand/10 transition-colors">
                          <Building2 className="w-6 h-6 text-brand" />
                        </div>
                        <div>
                          <div className="font-black text-gray-900 text-lg">
                            {warehouse.number}
                          </div>
                          <div className="text-sm text-gray-500 font-medium tracking-tight">
                            {warehouse.area_sqm ? `${warehouse.area_sqm} м²` : ''}
                            {(warehouse.start_date || warehouse.rental_start_date) && (
                              <span className="ml-2 text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                                c {formatDate(warehouse.start_date || warehouse.rental_start_date)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-gray-900 text-lg tabular-nums">
                          {formatSum(warehouse.monthly_cost_rub || warehouse.price_per_month_rub)}
                        </div>
                        {warehouse.discount_percent > 0 && (
                          <div className="text-[11px] text-red-500 font-bold uppercase tracking-widest mt-0.5">
                            Скидка {warehouse.discount_percent}%
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-[13px] text-gray-400 bg-gray-50 rounded-xl border border-gray-100">
              Нет активных складов
            </div>
          )}

          {/* Платежи */}
          {tenant.payments && tenant.payments.length > 0 ? (
            <div>
              <h3 className="text-[13px] sm:text-sm font-semibold text-gray-900 mb-2.5 flex items-center gap-2">
                <div className="w-5 h-5 bg-brand/10 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-3.5 h-3.5 text-brand" />
                </div>
                Платежи ({tenant.paymentsCount})
              </h3>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {tenant.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="bg-white border border-gray-100 rounded-xl p-3 hover:bg-gray-50/50 transition"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="text-base sm:text-lg font-bold text-emerald-600 flex-shrink-0 tabular-nums">
                          +{formatSum(payment.amount_rub)}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${getPaymentMethodBadge(
                            payment.method_code
                          )}`}
                        >
                          {payment.method || "—"}
                        </span>
                      </div>
                      {payment.confirmed ? (
                        <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      )}
                    </div>
                    <div className="space-y-0.5 text-[12px] text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        {formatDate(payment.created_at)}
                      </div>
                      {payment.warehouse && (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-700 font-medium">
                            Склад №{payment.warehouse.number}
                          </span>
                        </div>
                      )}
                      {payment.comment && (
                        <div className="italic text-gray-500 mt-1 bg-gray-50 px-2 py-1 rounded line-clamp-2">
                          "{payment.comment}"
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-[13px] text-gray-400 bg-gray-50 rounded-xl border border-gray-100">
              Платежей ещё не было
            </div>
          )}
        </div>

        {/* Кнопка закрытия */}
        <div className="border-t border-gray-100 px-3 sm:px-4 py-3 bg-gray-50/50">
          <button
            onClick={onClose}
            className="w-full px-4 py-2.5 bg-brand text-white font-medium rounded-xl hover:bg-brand/90 active:bg-brand/80 transition text-[14px] shadow-sm"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
