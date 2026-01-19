// src/pages/accountant/Archive.jsx
import React, { useState, useMemo, useEffect } from "react";
import {
  Archive as ArchiveIcon,
  Search,
  X,
  Calendar,
  User,
  Phone,
  DollarSign,
  Clock,
  AlertCircle,
  Filter,
  Receipt,
  Eye,
  Building2,
} from "lucide-react";
import { PaymentsApi } from "../../api/services/payments";

// Helper functions (same as TenantsDesktopTable)
const formatSum = (n) =>
  n != null
    ? Math.abs(n).toLocaleString("ru-RU", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " sum"
    : "0 sum";

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatPhone = (p) =>
  p
    ? `${p.slice(0, 4)} ${p.slice(4, 6)} ${p.slice(6, 9)} ${p.slice(9)}`
    : "—";

function Archive() {
  const [archive, setArchive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadArchive = async () => {
    try {
      setLoading(true);
      setError(false);
      const res = await PaymentsApi.get_archive();
      if (res === false || !res || !res.archived_rentals) {
        setError(true);
        setArchive(null);
      } else {
        setArchive(res);
      }
    } catch (err) {
      console.error("Ошибка загрузки архива:", err);
      setError(true);
      setArchive(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArchive();
  }, []);

  const [selectedRental, setSelectedRental] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Filter Logic
  const filteredRentals = useMemo(() => {
    if (!archive?.archived_rentals?.length) return [];

    let filtered = archive.archived_rentals.filter((rental) => {
      const matchesSearch =
        rental.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rental.warehouse_number
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        rental.tenant_phone?.includes(searchTerm);

      const matchesFilter =
        filterStatus === "all" ||
        (filterStatus === "with_debt" && rental.final_balance_rub > 0) ||
        (filterStatus === "no_debt" && rental.final_balance_rub === 0);

      return matchesSearch && matchesFilter;
    });

    // Default Sort: Archived date desc
    filtered.sort((a, b) => new Date(b.archived_at) - new Date(a.archived_at));

    return filtered;
  }, [archive, searchTerm, filterStatus]);

  const totalRentals = archive?.total || 0;

  const openModal = (rental) => {
    setSelectedRental(rental);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setSelectedRental(null);
    document.body.style.overflow = "unset";
  };

  return (
    <div className="min-h-screen py-4 px-3 sm:py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header - Matching TenantsHeader */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              Архив
            </h1>
            <p className="text-sm text-gray-500 mt-1 font-medium">
              Всего записей: <span className="text-gray-900">{totalRentals}</span>
            </p>
          </div>
          {/* Info Badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 text-xs font-medium rounded-lg border border-amber-100">
            <Clock className="w-3.5 h-3.5" />
            <span>Хранение 30 дней</span>
          </div>
        </div>

        {/* Filters - Matching TenantsFilters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Поиск по имени, складу, телефону..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-400 shadow-sm hover:border-gray-300"
            />
          </div>
          <div className="relative sm:w-56">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer shadow-sm hover:border-gray-300 text-gray-700 font-medium"
            >
              <option value="all">Все записи</option>
              <option value="with_debt">С долгом</option>
              <option value="no_debt">Без долга</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        {/* Table - Matching TenantsDesktopTable */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500 text-sm">Загрузка...</div>
          ) : filteredRentals.length === 0 ? (
            <div className="p-12 text-center text-gray-500 text-sm">Ничего не найдено</div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block">
                <table className="w-full">
                  <thead className="bg-gray-50/50 border-b border-gray-200 backdrop-blur-sm">
                    <tr>
                      <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
                        Склад
                      </th>
                      <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
                        Арендатор
                      </th>
                      <th className="px-4 py-3 text-center text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
                        Период аренды
                      </th>
                      <th className="px-4 py-3 text-center text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
                        Фин. итог
                      </th>
                      <th className="px-4 py-3 text-center text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
                        Удаление
                      </th>
                      <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        Действия
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredRentals.map((rental) => (
                      <tr key={rental.rental_id} className="hover:bg-gray-50/50 transition-colors duration-150 group">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 bg-brand/5 rounded-xl flex items-center justify-center border border-brand/10">
                              <Building2 className="w-4 h-4 text-brand" />
                            </div>
                            <div>
                              <div className="font-bold text-[14px] text-gray-900 font-mono">
                                {rental.warehouse_number}
                              </div>
                              <div className="text-[11px] text-gray-500 font-medium">
                                {rental.area_sqm} м²
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="font-medium text-[13px] text-gray-900">{rental.tenant_name}</div>
                          <div className="text-[11px] text-gray-500 font-mono mt-0.5">{formatPhone(rental.tenant_phone)}</div>
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <div className="text-[13px] text-gray-700 font-medium">
                            {formatDate(rental.start_date)} — {formatDate(rental.end_date)}
                          </div>
                          <div className="text-[11px] text-gray-400 mt-0.5">
                            Архив: {formatDate(rental.archived_at)}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          {rental.final_balance_rub !== 0 ? (
                            <span className={`text-[13px] font-bold font-mono tabular-nums ${rental.final_balance_rub > 0 ? "text-red-600" : "text-emerald-600"}`}>
                              {rental.final_balance_rub > 0 ? "-" : "+"}{formatSum(Math.abs(rental.final_balance_rub))}
                            </span>
                          ) : (
                            <span className="text-[13px] text-gray-400 font-mono">0 sum</span>
                          )}
                          <div className="text-[10px] text-gray-400 lowercase">баланс</div>
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <div className="text-[13px] font-bold text-amber-600 tabular-nums">
                            {rental.days_until_deletion} дн.
                          </div>
                          <div className="text-[10px] text-gray-400">
                            {formatDate(rental.will_be_deleted_on)}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            onClick={() => openModal(rental)}
                            className="p-1.5 text-brand hover:bg-brand/5 rounded-lg transition-colors duration-150 inline-flex items-center justify-center border border-transparent hover:border-brand/10"
                            title="Подробнее"
                          >
                            <Receipt className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile List View (Simplified) */}
              <div className="lg:hidden divide-y divide-gray-100">
                {filteredRentals.map((rental) => (
                  <div key={rental.rental_id} className="p-4" onClick={() => openModal(rental)}>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-700">
                          {rental.warehouse_number}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-gray-900">{rental.tenant_name}</div>
                          <div className="text-xs text-gray-500">{rental.area_sqm} м²</div>
                        </div>
                      </div>
                      <div className={`text-sm font-bold ${rental.final_balance_rub > 0 ? "text-red-600" : "text-emerald-600"}`}>
                        {rental.final_balance_rub > 0 ? "-" : "+"}{formatSum(Math.abs(rental.final_balance_rub))}
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-500 mt-3">
                      <div>
                        {formatDate(rental.start_date)} - {formatDate(rental.end_date)}
                      </div>
                      <div className="font-medium text-amber-600">
                        Удаление: {rental.days_until_deletion} дн.
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRental && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Архив: Склад {selectedRental.warehouse_number}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">{selectedRental.tenant_name}</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {/* Key Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1">Баланс</div>
                  <div className={`text-lg font-bold ${selectedRental.final_balance_rub > 0 ? "text-red-600" : "text-emerald-600"}`}>
                    {formatSum(selectedRental.final_balance_rub)}
                  </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1">Оплачено</div>
                  <div className="text-lg font-bold text-gray-900">
                    {formatSum(selectedRental.total_paid_during_rental_rub)}
                  </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1">Площадь</div>
                  <div className="text-lg font-bold text-gray-900">
                    {selectedRental.area_sqm} м²
                  </div>
                </div>
                <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                  <div className="text-[11px] text-amber-700 uppercase tracking-wider font-semibold mb-1">Удаление</div>
                  <div className="text-lg font-bold text-amber-800">
                    {selectedRental.days_until_deletion} дн.
                  </div>
                </div>
              </div>

              {/* Payments Table */}
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-gray-400" />
                  История платежей ({selectedRental.payments?.length || 0})
                </h4>

                {!selectedRental.payments?.length ? (
                  <p className="text-center text-gray-400 text-sm py-8 italic border border-dashed border-gray-200 rounded-lg">Платежей не найдено</p>
                ) : (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-2 text-left text-[11px] font-semibold text-gray-500 uppercase">Сумма</th>
                          <th className="px-4 py-2 text-left text-[11px] font-semibold text-gray-500 uppercase">Метод</th>
                          <th className="px-4 py-2 text-right text-[11px] font-semibold text-gray-500 uppercase">Дата</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedRental.payments.map((p, bg_idx) => (
                          <tr key={bg_idx}>
                            <td className="px-4 py-2.5 text-sm font-bold text-gray-900 tabular-nums">
                              {formatSum(p.amount_rub)}
                              {p.comment && (
                                <div className="text-[11px] font-normal text-gray-500 italic mt-0.5 max-w-[200px] truncate">{p.comment}</div>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-sm text-gray-600">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 text-gray-700">
                                {p.method}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right text-[12px] text-gray-500 font-medium">
                              {formatDate(p.created_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Archive;
