// src/components/tenants/TenantsMobileList.jsx
import React from "react";
import {
    Building2,
    CreditCard,
    Eye,
    Edit2,
    Trash2,
    MoreVertical,
    ChevronDown,
    ChevronUp,
    CheckCircle,
    AlertCircle,
    Calendar as CalendarIcon,
    DollarSign,
    Wallet,
    TrendingUp,
    Calendar,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import TenantCloseDebtsModal from "./TenantCloseDebtsModal";

export default function TenantsMobileList({
    tenants,
    expandedTenant,
    expandedSection,
    mobileMenuOpen,
    setMobileMenuOpen,
    toggleExpand,
    onView,
    onEditPayment,
    onDeletePayment,
    onRefresh,
    role,
    onEdit,   // Added prop
    onDelete, // Added prop
    onPlan,   // Added prop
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
            ? `+${p.slice(0, 3)} ${p.slice(3, 5)} ${p.slice(5, 8)} ${p.slice(8)}`
            : "—";

    const formatDate = (dateStr) => {
        if (!dateStr) return "—";
        return new Date(dateStr).toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const getPaymentMethodBadge = (method) => {
        const styles = {
            cash: "bg-emerald-50 text-emerald-700 border-emerald-100",
            card: "bg-blue-50 text-blue-700 border-blue-100",
            transfer: "bg-violet-50 text-violet-700 border-violet-100",
        };
        return styles[method] || "bg-gray-50 text-gray-700 border-gray-100";
    };

    return (
        <>
            <div className="lg:hidden space-y-3">
                {tenants.map((tenant) => {
                    const tenantId = tenant.user_id || tenant.id;
                    const isExpanded = expandedTenant === tenantId;
                    const isMenuOpen = mobileMenuOpen === tenantId;

                    return (
                        <div
                            key={tenantId}
                            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                        >
                            {/* Основная карточка */}
                            <div className="p-4">
                                {/* Хедер с именем и меню */}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                        <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                                            {tenant.full_name?.[0]?.toUpperCase() || "?"}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-gray-900 text-[15px] truncate leading-tight">
                                                {tenant.full_name || "Без имени"}
                                            </div>
                                            <div className="text-[13px] text-gray-500 font-mono mt-0.5">
                                                {formatPhone(tenant.phone)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="relative flex-shrink-0">
                                        <button
                                            onClick={() =>
                                                setMobileMenuOpen(isMenuOpen ? null : tenantId)
                                            }
                                            className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                                        >
                                            <MoreVertical className="w-5 h-5" />
                                        </button>
                                        {isMenuOpen && (
                                            <>
                                                <div
                                                    className="fixed inset-0 z-10"
                                                    onClick={() => setMobileMenuOpen(null)}
                                                />
                                                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-20 w-48">
                                                    <button
                                                        onClick={() => {
                                                            onView(tenant);
                                                            setMobileMenuOpen(null);
                                                        }}
                                                        className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 w-full text-left transition-colors font-medium"
                                                    >
                                                        <Eye className="w-4 h-4 text-primary" /> Просмотр
                                                    </button>
                                                    {role && (
                                                        <button
                                                            onClick={() => {
                                                                onEdit && onEdit(tenant);
                                                                setMobileMenuOpen(null);
                                                            }}
                                                            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 w-full text-left transition-colors font-medium"
                                                        >
                                                            <Edit2 className="w-4 h-4 text-gray-500" /> Редактировать
                                                        </button>
                                                    )}
                                                    {role && (
                                                        <button
                                                            onClick={() => {
                                                                onPlan && onPlan(tenant);
                                                                setMobileMenuOpen(null);
                                                            }}
                                                            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 w-full text-left transition-colors font-medium"
                                                        >
                                                            <CalendarIcon className="w-4 h-4 text-amber-500" /> План оплат
                                                        </button>
                                                    )}
                                                    {role && (
                                                        <button
                                                            onClick={() => {
                                                                onDelete && onDelete(tenantId);
                                                                setMobileMenuOpen(null);
                                                            }}
                                                            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full text-left transition-colors font-medium">
                                                            <Trash2 className="w-4 h-4" /> Удалить
                                                        </button>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Статистика */}
                                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1.5 text-sm">
                                            <Building2 className="w-4 h-4 text-gray-400" />
                                            <span className="font-semibold text-gray-700">
                                                {tenant.warehouseCount}
                                            </span>
                                        </div>
                                        <span
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${tenant.isRented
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
                                    </div>
                                    <div className="text-right">
                                        <div
                                            className={`text-[15px] font-bold tabular-nums font-mono ${tenant.balance_rub < 0
                                                ? "text-red-500"
                                                : tenant.balance_rub > 0
                                                    ? "text-emerald-500"
                                                    : "text-gray-400"
                                                }`}
                                        >
                                            {tenant.balance_rub < 0
                                                ? `−${formatSum(Math.abs(tenant.balance_rub))}`
                                                : tenant.balance_rub > 0
                                                    ? `+${formatSum(tenant.balance_rub)}`
                                                    : "0 sum"}
                                        </div>

                                        {/* Planned Payments Info */}
                                        {(tenant.planned_cash_rub > 0 || tenant.planned_bank_rub > 0) && (
                                            <div className="flex items-center justify-end gap-1.5 mt-1 opacity-70">
                                                {tenant.planned_cash_rub > 0 && (
                                                    <div className="flex items-center gap-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                                                        <Wallet className="w-2.5 h-2.5" />
                                                        {formatSum(tenant.planned_cash_rub).replace(" sum", "")}
                                                    </div>
                                                )}
                                                {tenant.planned_bank_rub > 0 && (
                                                    <div className="flex items-center gap-0.5 text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                                                        <CreditCard className="w-2.5 h-2.5" />
                                                        {formatSum(tenant.planned_bank_rub).replace(" sum", "")}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Кнопки действий */}
                            {tenant.isRented && (
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => toggleExpand(tenantId, "warehouses")}
                                        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors border ${isExpanded && expandedSection === "warehouses"
                                            ? "bg-primary/10 text-primary border-primary/20"
                                            : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                                            }`}
                                    >
                                        <Building2 className="w-3.5 h-3.5" />
                                        Склады
                                        {isExpanded && expandedSection === "warehouses" ? (
                                            <ChevronUp className="w-3 h-3" />
                                        ) : (
                                            <ChevronDown className="w-3 h-3" />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => toggleExpand(tenantId, "payments")}
                                        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors border ${isExpanded && expandedSection === "payments"
                                            ? "bg-violet-50 text-violet-700 border-violet-100"
                                            : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                                            }`}
                                    >
                                        <CreditCard className="w-3.5 h-3.5" />
                                        Платежи
                                        {isExpanded && expandedSection === "payments" ? (
                                            <ChevronUp className="w-3 h-3" />
                                        ) : (
                                            <ChevronDown className="w-3 h-3" />
                                        )}
                                    </button>
                                    {(tenant.debt_rub > 0 || true) && (
                                        <button
                                            onClick={() => {
                                                setCurrentTenant(tenant);
                                                setDebtModalOpen(true);
                                            }}
                                            className="col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm active:translate-y-0.5"
                                        >
                                            <Wallet className="w-4 h-4" />
                                            Принять оплату
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Расширенная секция складов */}
                            {isExpanded && expandedSection === "warehouses" && (
                                <div className="border-t border-gray-200 bg-gray-50/50 p-4">
                                    <div className="space-y-3">
                                        {/* Компактная статистика */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                                                <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase font-bold mb-1">
                                                    <DollarSign className="w-3 h-3" />
                                                    Долг
                                                </div>
                                                <div className="text-sm font-bold text-red-600 tabular-nums font-mono">
                                                    {tenant.balance_rub < 0
                                                        ? formatSum(Math.abs(tenant.balance_rub))
                                                        : "0 sum"}
                                                </div>
                                            </div>
                                            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                                                <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase font-bold mb-1">
                                                    <TrendingUp className="w-3 h-3" />
                                                    Оплачено
                                                </div>
                                                <div className="text-sm font-bold text-emerald-600 tabular-nums font-mono">
                                                    {formatSum(tenant.totalPaid)}
                                                </div>
                                            </div>
                                            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 shadow-sm">
                                                <div className="flex items-center gap-1.5 text-emerald-600 text-[10px] uppercase font-bold mb-1">
                                                    <Wallet className="w-3 h-3" />
                                                    Налом
                                                </div>
                                                <div className="text-sm font-bold text-emerald-700 tabular-nums font-mono">
                                                    {formatSum(tenant.totalPaidCash)}
                                                </div>
                                            </div>
                                            <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 shadow-sm">
                                                <div className="flex items-center gap-1.5 text-blue-600 text-[10px] uppercase font-bold mb-1">
                                                    <CreditCard className="w-3 h-3" />
                                                    Безнал
                                                </div>
                                                <div className="text-sm font-bold text-blue-700 tabular-nums font-mono">
                                                    {formatSum(tenant.totalPaidBank)}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Список складов */}
                                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                                            <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
                                                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                                                    Арендованные склады
                                                </h4>
                                            </div>
                                            <div className="divide-y divide-gray-100">
                                                {tenant.warehouses.map((warehouse) => (
                                                    <div
                                                        key={warehouse.id}
                                                        className="px-3 py-3 flex items-center justify-between"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                <Building2 className="w-4 h-4 text-gray-500" />
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-sm text-gray-900">
                                                                    {warehouse.number}
                                                                </div>
                                                                <div className="text-xs text-gray-500">
                                                                    {warehouse.area_sqm} м²
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="text-sm font-semibold text-gray-900 tabular-nums font-mono">
                                                            {formatSum(warehouse.price_per_month_rub)}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Расширенная секция платежей */}
                            {isExpanded && expandedSection === "payments" && (
                                <div className="border-t border-gray-200 bg-gray-50/50 p-4">
                                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                        {tenant.payments.map((p) => (
                                            <div
                                                key={p.id}
                                                className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm"
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-bold text-[15px] text-gray-900 tabular-nums font-mono">
                                                                {formatSum(p.amount_rub)}
                                                            </span>
                                                            <span
                                                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getPaymentMethodBadge(
                                                                    p.method_code
                                                                )}`}
                                                            >
                                                                {p.method}
                                                            </span>
                                                        </div>
                                                        <div className="text-[11px] text-gray-500 space-y-0.5 font-medium">
                                                            <div className="flex items-center gap-1.5">
                                                                <CalendarIcon className="w-3 h-3 text-gray-400" />
                                                                {formatDate(p.created_at)}
                                                            </div>
                                                            {p.warehouse && (
                                                                <div className="flex items-center gap-1.5">
                                                                    <Building2 className="w-3 h-3 text-gray-400" />
                                                                    <span className="text-gray-700">
                                                                        Склад {p.warehouse.number}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        {p.confirmed ? (
                                                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                                                        ) : (
                                                            <AlertCircle className="w-4 h-4 text-amber-500" />
                                                        )}
                                                        <div className="flex gap-1">
                                                            <button
                                                                onClick={() => onEditPayment(p)}
                                                                className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
                                                            >
                                                                <Edit2 className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => onDeletePayment(p.id)}
                                                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                                {p.paid_for_period && (
                                                    <div className="mt-2 text-xs font-semibold text-gray-700 bg-gray-50 px-2 py-1 rounded border border-gray-100">
                                                        {p.paid_for_period}
                                                    </div>
                                                )}
                                                {p.comment && (
                                                    <div className="mt-2 text-[11px] text-gray-500 italic bg-gray-50 px-2 py-1.5 rounded border border-gray-100">
                                                        {p.comment}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <TenantCloseDebtsModal
                isOpen={debtModalOpen}
                onClose={() => {
                    setDebtModalOpen(false);
                    setCurrentTenant(null);
                }}
                tenant={currentTenant}
                onSuccess={onRefresh}
            />
        </>
    );
}
