// src/components/tenants/TenantsDesktopTable.jsx
import React from "react";
import {
  Building2,
  Eye,
  CreditCard,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Wallet,
  TrendingUp,
  Calendar,
  X,
  Calendar as CalendarIcon,
} from "lucide-react";
import TenantCloseDebtsModal from "./TenantCloseDebtsModal";

export default function TenantsDesktopTable({
  tenants,
  expandedTenant,
  expandedSection,
  toggleExpand,
  onView,
  onEditPayment,
  onRefresh,
  onDeletePayment,
  onPlan,
  role,
  onEdit,
  onDelete,
}) {
  const [debtModalOpen, setDebtModalOpen] = React.useState(false);
  const [currentTenant, setCurrentTenant] = React.useState(null);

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
    return new Date(dateStr).toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getPaymentMethodBadge = (method_code) => {
    const styles = {
      cash: "bg-emerald-50 text-emerald-700 border-emerald-100",
      card: "bg-blue-50 text-blue-700 border-blue-100",
      bank_transfer: "bg-violet-50 text-violet-700 border-violet-100",
      online: "bg-indigo-50 text-indigo-700 border-indigo-100",
    };
    return styles[method_code] || "bg-gray-50 text-gray-700 border-gray-100";
  };

  return (
    <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50/50 border-b border-gray-200 backdrop-blur-sm">
          <tr>
            <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
              Арендатор
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
              Контакт
            </th>
            <th className="px-4 py-2.5 text-center text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Склады
            </th>
            <th className="px-4 py-2.5 text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Платеж/мес
            </th>
            <th className="px-4 py-2.5 text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Баланс
            </th>
            <th className="px-4 py-2.5 text-center text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Статус
            </th>
            <th className="px-4 py-2.5 text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Действия
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {tenants.map((tenant) => {
            const tenantId = tenant.user_id || tenant.id;
            const isExpanded = expandedTenant === tenantId;

            return (
              <React.Fragment key={tenantId}>
                <tr className="hover:bg-gray-50/50 transition-colors duration-150">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-gradient-to-br from-brand to-brand/80 text-white rounded-lg flex items-center justify-center font-semibold text-sm shadow-sm ring-1 ring-brand/10">
                        {tenant.full_name?.[0]?.toUpperCase() || "?"}
                      </div>
                      <div className="font-medium text-gray-900 text-[14px]">
                        {tenant.full_name || "Без имени"}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="text-[13px] text-gray-600 font-mono">
                      {formatPhone(tenant.phone)}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    {tenant.isRented ? (
                      <button
                        onClick={() => toggleExpand(tenantId, "warehouses")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand/5 text-brand rounded-lg hover:bg-brand/10 transition-colors duration-150 text-[13px] font-medium border border-brand/10"
                      >
                        <Building2 className="w-3.5 h-3.5" />
                        {tenant.warehouseCount}
                        {isExpanded && expandedSection === "warehouses" ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    ) : (
                      <span className="text-gray-300 text-[13px]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="text-[13px] font-medium font-mono text-gray-900 text-right tabular-nums">
                      {tenant.totalMonthlyPayment > 0 ? (
                        formatSum(tenant.totalMonthlyPayment)
                      ) : (
                        <span className="text-gray-300 font-sans">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex flex-col items-end">
                      {tenant.balance_rub < 0 ? (
                        <span className="text-red-500 font-bold font-mono text-[13px] tabular-nums">
                          −{formatSum(Math.abs(tenant.balance_rub))}
                        </span>
                      ) : tenant.balance_rub > 0 ? (
                        <span className="text-emerald-500 font-bold font-mono text-[13px] tabular-nums">
                          +{formatSum(tenant.balance_rub)}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-[13px]">0 sum</span>
                      )}

                      {/* Planned Payments Info */}
                      {(tenant.planned_cash_rub > 0 || tenant.planned_bank_rub > 0) && (
                        <div className="flex items-center gap-1.5 mt-0.5 opacity-60">
                          {tenant.planned_cash_rub > 0 && (
                            <div className="flex items-center gap-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 px-1 rounded">
                              <Wallet className="w-2.5 h-2.5" />
                              {formatSum(tenant.planned_cash_rub).replace(" sum", "")}
                            </div>
                          )}
                          {tenant.planned_bank_rub > 0 && (
                            <div className="flex items-center gap-0.5 text-[9px] font-bold text-blue-600 bg-blue-50 px-1 rounded">
                              <CreditCard className="w-2.5 h-2.5" />
                              {formatSum(tenant.planned_bank_rub).replace(" sum", "")}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${tenant.isRented
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                        : "bg-gray-50 text-gray-500 border-gray-100"
                        }`}
                    >
                      {tenant.isRented ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <AlertCircle className="w-3 h-3" />
                      )}
                      {tenant.isRented ? "Активен" : "Свободен"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        onClick={() => onView(tenant)}
                        className="p-1.5 text-brand hover:bg-brand/5 rounded-lg transition-colors duration-150"
                        title="Просмотр"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {tenant.paymentsCount > 0 && (
                        <button
                          onClick={() => toggleExpand(tenantId, "payments")}
                          className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors duration-150"
                          title="Платежи"
                        >
                          <CreditCard className="w-4 h-4" />
                        </button>
                      )}
                      {role && (
                        <button
                          onClick={() => onPlan(tenant)}
                          className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors duration-150"
                          title="План оплат"
                        >
                          <CalendarIcon className="w-4 h-4" />
                        </button>
                      )}
                      {role && (
                        <button
                          onClick={() => onEdit(tenant)}
                          className="p-1.5 text-gray-400 hover:bg-gray-50 rounded-lg transition-colors duration-150"
                          title="Редактировать"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      {role && (
                        <button
                          onClick={() => onDelete(tenantId)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-150"
                          title="Удалить"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>

                {isExpanded && expandedSection === "warehouses" && (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-2 bg-gradient-to-b from-gray-50/50 to-transparent"
                    >
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                            <div className="flex items-center gap-2 text-gray-400 text-[11px] uppercase tracking-wider mb-2 font-bold">
                              <DollarSign className="w-3.5 h-3.5" />
                              долг
                            </div>
                            <div className="text-xl font-bold text-red-600 tabular-nums">
                              {tenant.debt_rub > 0
                                ? formatSum(tenant.debt_rub)
                                : "0 sum"}
                            </div>
                          </div>

                          <div className="bg-blue-50/50 p-1 rounded-2xl border border-blue-100 flex items-center justify-center">
                            <button
                              onClick={() => {
                                setCurrentTenant(tenant);
                                setDebtModalOpen(true);
                              }}
                              className="w-full h-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all duration-200 shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2.5 text-sm"
                            >
                              <Wallet className="w-5 h-5" />
                              Оплатить
                            </button>
                          </div>

                          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                            <div className="flex items-center gap-2 text-gray-400 text-[11px] uppercase tracking-wider mb-2 font-bold">
                              <TrendingUp className="w-3.5 h-3.5" />
                              оплачено
                            </div>
                            <div className="text-xl font-bold text-emerald-600 tabular-nums">
                              {formatSum(tenant.totalPaid)}
                            </div>
                          </div>

                          <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 shadow-sm">
                            <div className="flex items-center gap-2 text-emerald-600 text-[11px] uppercase tracking-wider mb-2 font-bold">
                              <Wallet className="w-3.5 h-3.5" />
                              Налом
                            </div>
                            <div className="text-xl font-bold text-emerald-700 tabular-nums">
                              {formatSum(tenant.totalPaidCash)}
                            </div>
                          </div>
                          <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 shadow-sm">
                            <div className="flex items-center gap-2 text-emerald-600 text-[11px] uppercase tracking-wider mb-2 font-bold">
                              <Wallet className="w-3.5 h-3.5" />
                              Налом остаток
                            </div>
                            <div className="text-xl font-bold text-emerald-700 tabular-nums">
                              {formatSum(tenant.planned_cash_rub - tenant.totalPaidCash)}
                            </div>
                          </div>

                          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 shadow-sm">
                            <div className="flex items-center gap-2 text-blue-600 text-[11px] uppercase tracking-wider mb-2 font-bold">
                              <CreditCard className="w-3.5 h-3.5" />
                              Безнал
                            </div>
                            <div className="text-xl font-bold text-blue-700 tabular-nums">
                              {formatSum(tenant.totalPaidBank)}
                            </div>
                          </div>
                          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 shadow-sm">
                            <div className="flex items-center gap-2 text-blue-600 text-[11px] uppercase tracking-wider mb-2 font-bold">
                              <CreditCard className="w-3.5 h-3.5" />
                              Безнал остаток
                            </div>
                            <div className="text-xl font-bold text-blue-700 tabular-nums">
                              {formatSum(tenant.planned_bank_rub - tenant.totalPaidBank)}
                            </div>
                          </div>

                          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                            <div className="flex text-[red] items-center gap-2 text-[11px] uppercase tracking-wider mb-2 font-bold">
                              <Calendar className="w-3.5 h-3.5" />
                              Остаток общий
                            </div>
                            <div className="text-xl font-bold text-[red] tabular-nums">
                              {formatSum(tenant.balance_rub + tenant.totalPaid)}
                            </div>
                          </div>
                        </div>

                        <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                          <div className="px-3 py-2 bg-gradient-to-r from-gray-50 to-gray-50/50 border-b border-gray-100">
                            <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                              Арендованные склады
                            </h4>
                          </div>
                          <div className="divide-y divide-gray-50">
                            {tenant.warehouses.map((warehouse) => (
                              <div
                                key={warehouse.id}
                                className="px-3 py-2.5 flex items-center justify-between hover:bg-gray-50/50 transition-colors duration-150"
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className="w-9 h-9 bg-brand/5 rounded-xl flex items-center justify-center border border-brand/10">
                                    <Building2 className="w-4 h-4 text-brand" />
                                  </div>
                                  <div>
                                    <div className="font-bold text-[15px] text-gray-900">
                                      {warehouse.number}
                                    </div>
                                    <div className="text-[11px] text-gray-500 font-medium">
                                      {warehouse.area_sqm} м²
                                    </div>
                                  </div>
                                </div>
                                <div className="text-[14px] font-semibold text-gray-900 tabular-nums">
                                  {formatSum(warehouse.price_per_month_rub)}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}

                {isExpanded && expandedSection === "payments" && (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-3 bg-gradient-to-b from-gray-50/50 to-transparent"
                    >
                      <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                            История платежей ({tenant.paymentsCount})
                          </h4>
                          <div className="h-px flex-1 bg-gray-100 ml-4"></div>
                        </div>
                        <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                          {tenant.payments.map((p) => (
                            <div
                              key={p.id}
                              className="px-6 py-5 hover:bg-gray-50/50 transition-colors duration-150 flex items-start justify-between group"
                            >
                              <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                  <span className="text-xl font-bold text-gray-900 tabular-nums">
                                    {formatSum(p.amount_rub)}
                                  </span>
                                  <span
                                    className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getPaymentMethodBadge(
                                      p.method_code
                                    )}`}
                                  >
                                    {p.method}
                                  </span>
                                  {!p.confirmed && (
                                    <AlertCircle className="w-4 h-4 text-amber-500" title="Не подтвержден" />
                                  )}
                                  {p.confirmed && (
                                    <CheckCircle className="w-4 h-4 text-emerald-500" title="Подтвержден" />
                                  )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-[12px] text-gray-500">
                                  <div className="flex items-center gap-2 font-medium">
                                    <CalendarIcon className="w-3.5 h-3.5 text-gray-400" />
                                    {formatDate(p.created_at)}
                                  </div>
                                  {p.warehouse && (
                                    <div className="flex items-center gap-2 font-medium">
                                      <Building2 className="w-3.5 h-3.5 text-gray-400" />
                                      <span className="text-gray-900">
                                        {p.warehouse.number}
                                      </span>
                                    </div>
                                  )}
                                  {p.paid_for_period && (
                                    <div className="col-span-full font-bold text-gray-700">
                                      {p.paid_for_period}
                                    </div>
                                  )}
                                </div>

                                {p.comment && (
                                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-[13px] text-gray-600 italic leading-relaxed max-w-2xl">
                                    {p.comment}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => onEditPayment(p)}
                                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                  title="Редактировать"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => onDeletePayment(p.id)}
                                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                  title="Удалить"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
      <TenantCloseDebtsModal
        isOpen={debtModalOpen}
        onClose={() => {
          setDebtModalOpen(false);
          setCurrentTenant(null);
        }}
        tenant={currentTenant}
        onSuccess={onRefresh}
      />
    </div>
  );
}
