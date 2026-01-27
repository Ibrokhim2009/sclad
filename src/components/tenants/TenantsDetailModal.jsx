// src/components/tenants/TenantsDetailModal.jsx
import React from "react";
import {
  X,
  Phone,
  Building2,
  Calendar,
  TrendingUp,
  Wallet,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Hash,
  ArrowUpRight,
  Maximize2,
  Activity,
  User,
  ExternalLink
} from "lucide-react";

export default function TenantDetailsModal({ tenant, onClose, onPay }) {
  if (!tenant) return null;

  const formatSum = (n) =>
    n != null
      ? Math.abs(n).toLocaleString("ru-RU").replace(/,/g, " ") + " sum"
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
      month: "short",
      year: "numeric",
    });
  };

  const totalArea = tenant.warehouses?.reduce((acc, w) => acc + (parseFloat(w.area_sqm) || 0), 0) || 0;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6 animate-in fade-in duration-300">
      <div className="bg-gray-50 rounded-[2rem] shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col border border-white/20">

        {/* Premium Header */}
        <div className="relative overflow-hidden bg-white px-6 py-8 flex-shrink-0 border-b border-gray-100 shadow-sm z-10">
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center font-bold text-2xl shadow-lg shadow-blue-200">
                {tenant.full_name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-gray-900 tracking-tight leading-none">
                    {tenant.full_name || "Без имени"}
                  </h2>
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${tenant.isRented ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-gray-50 text-gray-500 border-gray-100'}`}>
                    {tenant.isRented ? "Активен" : "Неактивен"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-gray-500 text-xs font-semibold">
                  <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg">
                    <Phone className="w-3.5 h-3.5 text-blue-500" />
                    <span className="font-mono tracking-wide">{formatPhone(tenant.phone)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg">
                    <Hash className="w-3.5 h-3.5 text-blue-500" />
                    <span>ID: {tenant.tenant_id || tenant.id}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center">
              <button
                onClick={() => onPay?.(tenant)}
                className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-gray-800 transition-all shadow-lg active:scale-95 flex items-center gap-2"
              >
                <Wallet className="w-4 h-4" />
                Оплатить
              </button>
              <button
                onClick={onClose}
                className="p-3 bg-white hover:bg-gray-50 text-gray-400 hover:text-gray-900 rounded-xl transition-all border border-gray-200 shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-8">

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Текущий Баланс"
                value={formatSum(tenant.balance_rub)}
                icon={<Activity className="w-5 h-5" />}
                color={tenant.balance_rub < 0 ? "text-rose-600" : "text-emerald-600"}
                bg="bg-white"
                trend={tenant.balance_rub < 0 ? "Долг" : "Аванс"}
              />
              <StatCard
                label="Дата начала оплат"
                value={tenant.payment_start_date ? formatDate(tenant.payment_start_date) : "—"}
                icon={<Calendar className="w-5 h-5" />}
                color="text-indigo-600"
                bg="bg-white"
                trend="Ежемесячно"
              />
              <StatCard
                label="Оборот"
                value={formatSum(tenant.totalAccrued)}
                icon={<TrendingUp className="w-5 h-5" />}
                color="text-gray-900"
                bg="bg-white"
              />
              <StatCard
                label="Площадь"
                value={`${totalArea} м²`}
                icon={<Maximize2 className="w-5 h-5" />}
                color="text-blue-600"
                bg="bg-white"
                sub={`${tenant.warehouseCount || 0} складов`}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Plan & Warehouses */}
              <div className="lg:col-span-2 space-y-8">

                {/* Plan Card (Updated) */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                  <SectionHeader title="Финансовый план" icon={<Wallet className="w-5 h-5" />} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                    <div className="relative overflow-hidden bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-5 border border-orange-100/50">
                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <Wallet size={80} />
                      </div>
                      <div className="flex flex-col h-full justify-between relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-lg bg-white/60 flex items-center justify-center text-orange-500 shadow-sm">
                            <Wallet size={16} />
                          </div>
                          <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">Наличные</span>
                        </div>
                        <div>
                          <div className="text-2xl font-black text-gray-900 tracking-tight mb-1">
                            {formatSum(tenant.planned_cash_rub)}
                          </div>
                          <div className="text-xs font-medium text-orange-600/80">Ежемесячный платеж</div>
                        </div>
                      </div>
                    </div>

                    <div className="relative overflow-hidden bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-5 border border-indigo-100/50">
                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <CreditCard size={80} />
                      </div>
                      <div className="flex flex-col h-full justify-between relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-lg bg-white/60 flex items-center justify-center text-indigo-500 shadow-sm">
                            <CreditCard size={16} />
                          </div>
                          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Безнал</span>
                        </div>
                        <div>
                          <div className="text-2xl font-black text-gray-900 tracking-tight mb-1">
                            {formatSum(tenant.planned_bank_rub)}
                          </div>
                          <div className="text-xs font-medium text-indigo-600/80">Ежемесячный платеж</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Warehouses List */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                  <SectionHeader
                    title="Объекты"
                    icon={<Building2 className="w-5 h-5" />}
                    badge={tenant.warehouseCount}
                  />
                  <div className="space-y-3 mt-5">
                    {tenant.warehouses?.map((w) => (
                      <div key={w.id} className="group bg-gray-50/50 hover:bg-white border border-transparent hover:border-gray-200 p-4 rounded-2xl transition-all duration-200 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl border border-gray-100 flex items-center justify-center text-gray-400 group-hover:text-blue-600 group-hover:border-blue-100 transition-colors shadow-sm">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-bold text-gray-900 text-sm">Склад №{w.number}</div>
                            <div className="text-xs font-medium text-gray-500">
                              {w.area_sqm} м² • {formatSum(w.monthly_cost_rub)}
                            </div>
                          </div>
                        </div>
                        <div className="text-xs font-semibold bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-gray-600 shadow-sm">
                          Активен
                        </div>
                      </div>
                    ))}
                    {!tenant.warehouses?.length && (
                      <div className="text-center py-8 text-gray-400 text-sm">
                        Нет активных складов
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: History */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 h-fit">
                <SectionHeader title="История" icon={<Activity className="w-5 h-5" />} />
                <div className="space-y-3 mt-5 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
                  {tenant.payments?.map((p) => (
                    <div key={p.id} className="relative pl-4 pb-4 border-l border-gray-100 last:pb-0">
                      <div className={`absolute -left-[5px] top-[2px] w-2.5 h-2.5 rounded-full border-2 border-white ${p.confirmed ? 'bg-emerald-400 ring-2 ring-emerald-50' : 'bg-amber-400 ring-2 ring-amber-50'}`} />
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-baseline">
                          <span className="text-xs font-bold text-gray-900">{formatSum(p.amount_rub)}</span>
                          <span className="text-[10px] text-gray-400 font-medium">{formatDate(p.created_at)}</span>
                        </div>
                        <div className="text-[10px] text-gray-500 font-medium flex gap-2">
                          <span className="uppercase tracking-wider">{p.method}</span>
                          {p.comment && <span className="text-gray-300">•</span>}
                          {p.comment && <span className="truncate max-w-[120px]" title={p.comment}>{p.comment}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                  {!tenant.payments?.length && (
                    <div className="text-center py-10 text-gray-400 text-xs">
                      История пуста
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, bg, sub, trend }) {
  return (
    <div className={`${bg} p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 group`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
        <div className={`p-2 rounded-lg ${color.replace('text-', 'bg-').replace('600', '50')} ${color}`}>
          {icon}
        </div>
      </div>
      <div className={`text-xl font-black text-gray-900 tracking-tight`}>
        {value}
      </div>
      {(sub || trend) && (
        <div className="flex items-center gap-2 mt-2 text-xs font-semibold">
          {trend && (
            <span className={`${trend === 'Долг' ? 'text-rose-500' : (trend === 'Аванс' ? 'text-emerald-500' : 'text-gray-500')} px-2 py-0.5 rounded-md bg-gray-50`}>
              {trend}
            </span>
          )}
          {sub && <span className="text-gray-400">{sub}</span>}
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title, icon, badge }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-gray-50 text-gray-600 rounded-lg flex items-center justify-center shadow-sm">
          {icon}
        </div>
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">{title}</h3>
      </div>
      {badge !== undefined && (
        <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-md text-xs font-bold">
          {badge}
        </span>
      )}
    </div>
  );
}
