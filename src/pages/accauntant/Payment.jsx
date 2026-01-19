// src/pages/accountant/Payment.jsx
import React, { useState, useMemo, useContext } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Wallet,
  Calendar,
  CreditCard,
  Building2,
  User,
  Banknote,
  ArrowUpRight
} from "lucide-react";
import { Context } from "../../App";

const monthNames = [
  "Янв", "Фев", "Мар", "Апр", "Май", "Июн",
  "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек",
];

// Маппинг способов оплаты
const methodMap = {
  cash: "Наличные",
  card: "Карта",
  bank_transfer: "Безнал",
  online: "Онлайн",
};

const methodStyles = {
  cash: "bg-emerald-50 text-emerald-700 border-emerald-100",
  card: "bg-blue-50 text-blue-700 border-blue-100",
  bank_transfer: "bg-purple-50 text-purple-700 border-purple-100",
  online: "bg-orange-50 text-orange-700 border-orange-100",
  default: "bg-gray-50 text-gray-700 border-gray-100"
};

// Formatting helpers
const formatPeriod = (period) => {
  if (!period) return "—";
  const [m, y] = period.split(".");
  if (!m || !y) return period;
  return `${monthNames[+m - 1]} 20${y}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const formatRub = (num) => {
  if (num === undefined || num === null) return "0 сум";
  if (Math.abs(num) >= 1_000_000) return (num / 1_000_000).toFixed(1) + " млн сум";
  if (Math.abs(num) >= 1_000) return (num / 1_000).toFixed(0) + " тыс сум";
  return num.toLocaleString("ru-RU") + " сум";
};

const formatRubFull = (num) => {
  if (num === undefined || num === null) return "0 сум";
  return new Intl.NumberFormat("uz-UZ", {
    style: "currency",
    currency: "UZS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num).replace('UZS', 'сум');
};


export default function PaymentsPage() {
  const { payments } = useContext(Context);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [sortBy, setSortBy] = useState("date"); // "amount" or "date"
  const [showFilters, setShowFilters] = useState(false);

  const tenants = useMemo(() => {
    if (!payments?.tenants) return [];
    let list = [...payments.tenants];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (t) =>
          t.tenant.full_name.toLowerCase().includes(term) ||
          t.tenant.phone.includes(searchTerm) ||
          (t.tenant.email && t.tenant.email.toLowerCase().includes(term))
      );
    }

    // Сортировка
    if (sortBy === "amount") {
      return list.sort((a, b) => b.total_paid_rub - a.total_paid_rub);
    } else {
      // По дате последнего платежа
      return list.sort((a, b) => {
        const dateA = new Date(a.last_payment_date || 0);
        const dateB = new Date(b.last_payment_date || 0);
        return dateB - dateA;
      });
    }
  }, [payments?.tenants, searchTerm, sortBy]);

  if (!payments) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  const {
    grand_total_rub = 0,
    total_payments = 0,
    total_tenants = 0,
  } = payments;

  return (
    <div className="min-h-screen py-4 px-3 sm:py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-brand to-brand/80 rounded-2xl p-6 text-white shadow-lg shadow-brand/20 relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-brand-100 text-sm font-medium mb-1">Общая сумма поступлений</p>
              <h2 className="text-3xl font-bold tracking-tight" title={formatRubFull(grand_total_rub)}>
                {formatRub(grand_total_rub)}
              </h2>
            </div>
            <div className="absolute right-0 top-0 p-4 opacity-10">
              <Wallet className="w-24 h-24" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">Всего платежей</p>
              <h2 className="text-2xl font-bold text-gray-900">{total_payments}</h2>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Banknote className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">Активных плательщиков</p>
              <h2 className="text-2xl font-bold text-gray-900">{total_tenants}</h2>
            </div>
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по имени, телефону"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all shadow-sm"
            />
          </div>

          <div className="relative">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 bg-white border rounded-xl font-medium transition-all shadow-sm ${showFilters ? "border-brand text-brand ring-2 ring-brand/10" : "border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Сортировка</span>
            </button>

            {showFilters && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-20 animate-in fade-in zoom-in-95 duration-200">
                <button
                  onClick={() => { setSortBy("date"); setShowFilters(false); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sortBy === "date" ? "bg-brand/10 text-brand" : "text-gray-600 hover:bg-gray-50"
                    }`}
                >
                  По дате (сначала новые)
                </button>
                <button
                  onClick={() => { setSortBy("amount"); setShowFilters(false); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sortBy === "amount" ? "bg-brand/10 text-brand" : "text-gray-600 hover:bg-gray-50"
                    }`}
                >
                  По сумме (по убыванию)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50/50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Плательщик</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Всего оплачено</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Последний платеж</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {tenants.map((item) => {
                const isOpen = expandedId === item.tenant.id;
                return (
                  <React.Fragment key={item.tenant.id}>
                    <tr className={`hover:bg-gray-50/50 transition-colors ${isOpen ? "bg-gray-50/50" : ""}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-sm">
                            {item.tenant.full_name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{item.tenant.full_name}</div>
                            <div className="text-sm text-gray-500">{item.tenant.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-gray-900 tabular-nums">
                          {formatRub(item.total_paid_rub)}
                        </div>
                        <div className="text-xs text-gray-500">{item.payments_count} платежей</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="text-sm text-gray-900 font-medium">
                          {formatDate(item.last_payment_date)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setExpandedId(isOpen ? null : item.tenant.id)}
                          className={`p-2 rounded-lg transition-colors ${isOpen ? "bg-white shadow-sm text-brand" : "hover:bg-gray-100 text-gray-500"}`}
                        >
                          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr>
                        <td colSpan="4" className="px-6 py-4 bg-gray-50/30 border-t border-gray-100">
                          <div className="grid grid-cols-1 gap-3">
                            {item.payments?.map((p, idx) => (
                              <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-4">
                                  <div className={`p-2.5 rounded-lg ${methodStyles[p.method] || methodStyles.default}`}>
                                    {p.method === 'card' ? <CreditCard className="w-5 h-5" /> :
                                      p.method === 'bank_transfer' ? <Building2 className="w-5 h-5" /> :
                                        <Wallet className="w-5 h-5" />}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-gray-900 text-lg tabular-nums">
                                        {formatRub(p.amount_rub)}
                                      </span>
                                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full font-medium">
                                        {methodMap[p.method] || p.method}
                                      </span>
                                    </div>
                                    <div className="text-sm text-gray-500 mt-0.5 flex items-center gap-2">
                                      <span>{formatDate(p.created_at || p.date)}</span>
                                      •
                                      <span>{formatPeriod(p.paid_for_period)}</span>
                                    </div>
                                  </div>
                                </div>
                                {p.comment && (
                                  <div className="text-sm text-gray-500 italic bg-gray-50 px-3 py-1.5 rounded-lg max-w-xs truncate">
                                    {p.comment}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile List View */}
        <div className="lg:hidden space-y-3">
          {tenants.map((item) => {
            const isOpen = expandedId === item.tenant.id;
            return (
              <div key={item.tenant.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div
                  onClick={() => setExpandedId(isOpen ? null : item.tenant.id)}
                  className="p-4 flex items-center justify-between active:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-sm">
                      {item.tenant.full_name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">{item.tenant.full_name}</div>
                      <div className="text-xs text-gray-500 font-medium">
                        {formatRub(item.total_paid_rub)} • {item.payments_count} пл.
                      </div>
                    </div>
                  </div>
                  {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </div>

                {isOpen && (
                  <div className="bg-gray-50/50 border-t border-gray-100 p-3 space-y-2">
                    {item.payments?.map((p, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${methodStyles[p.method] || methodStyles.default}`}>
                              {methodMap[p.method] || p.method}
                            </span>
                            <span className="text-xs text-gray-400">{formatDate(p.created_at || p.date)}</span>
                          </div>
                          <div className="font-bold text-gray-900 tabular-nums">
                            {formatRub(p.amount_rub)}
                          </div>
                        </div>
                        <div className="flex justify-between items-end text-xs">
                          <div className="text-gray-500 font-medium">Period: {formatPeriod(p.paid_for_period)}</div>
                          {p.comment && (
                            <div className="bg-gray-50 px-2 py-1 rounded text-gray-500 italic max-w-[150px] truncate">
                              {p.comment}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {tenants.length === 0 && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200 border-dashed">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-lg font-medium">Платежи не найдены</p>
            <p className="text-sm">Попробуйте изменить параметры поиска</p>
          </div>
        )}
      </div>
    </div>
  );
}
