// src/components/warehouses/WarehouseMonthsTable.jsx
import React, { useState, useMemo } from "react";

const fmt = (n) =>
  n == null || isNaN(n)
    ? "—"
    : Math.abs(n).toLocaleString("ru-RU", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }) + " сум";

const monthNames = [
  "Янв",
  "Фев",
  "Мар",
  "Апр",
  "Май",
  "Июн",
  "Июл",
  "Авг",
  "Сен",
  "Окт",
  "Ноя",
  "Дек",
];

function getShortMonth(dateStr) {
  const d = new Date(dateStr);
  return `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}

export default function WarehouseMonthsTable({
  periods = [],
  monthlyCostRub = 0,
  openPayment = () => { },
}) {
  const [expanded, setExpanded] = useState(null);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const processed = useMemo(() => {
    if (periods.length === 0) return [];

    let globalAdvance = 0; // Аванс переносится между периодами

    return periods.map((p) => {
      const start = new Date(p.period_start);
      const end = new Date(p.period_end);
      const days = Math.floor((end - start) / 86400000) + 1;
      const dueFull = p.amount_due_rub || monthlyCostRub || 0;
      const paid = p.amount_paid_rub || 0;

      const dailyRate = dueFull / days; // точная ставка с копейками

      // Посуточная разбивка
      const daily = [];
      let runningBalance = paid + globalAdvance; // стартуем с оплаты + аванса

      for (let i = 0; i < days; i++) {
        const currentDate = new Date(start);
        currentDate.setDate(start.getDate() + i);

        const isPast = currentDate < today;
        const isToday = currentDate.toDateString() === today.toDateString();
        const isFuture = currentDate > today;

        const accrued = isPast || isToday ? dailyRate : 0;
        runningBalance -= accrued;

        // Определяем статус дня
        let status = "Ожидание";
        let effectiveBalance = runningBalance;

        if (isPast || isToday) {
          status = runningBalance >= 0 ? "Оплачен" : "Долг";
        } else if (isFuture) {
          // Будущий день — считаем, покрыт ли авансом
          status = runningBalance >= dailyRate ? "Оплачен" : "Ожидание";
        }

        daily.push({
          date: currentDate,
          accrued,
          paid: i === days - 1 ? paid : 0,
          balance: runningBalance,
          status,
          isPast,
          isToday,
          isFuture,
          coveredByAdvance: isFuture && runningBalance >= dailyRate,
        });
      }

      // Финальный баланс периода
      const finalBalance = runningBalance;
      const isFullyPaid = finalBalance >= 0;
      const hasAdvance = finalBalance > 0;

      // Переносим аванс в следующий период
      globalAdvance = Math.max(0, finalBalance);

      // Начислено на сегодня
      const passedDays = daily.filter((d) => d.isPast || d.isToday).length;
      const dueCurrent = passedDays * dailyRate;

      const periodStatus =
        start > today
          ? "Ожидание оплаты"
          : end < today
            ? finalBalance >= 0
              ? "Оплачен"
              : "Долг"
            : finalBalance >= 0
              ? "Оплачен"
              : "Долг";

      return {
        ...p,
        start,
        end,
        days,
        dueFull,
        dueCurrent,
        paid,
        balance: finalBalance,
        isFullyPaid,
        hasAdvance,
        dailyRate,
        daily,
        shortMonth: getShortMonth(p.period_start),
        displayPeriod: `${start.toLocaleDateString(
          "ru-RU"
        )} – ${end.toLocaleDateString("ru-RU")}`,
        isCurrent: start <= today && today <= end,
        status: periodStatus,
        debt: Math.max(0, -finalBalance),
      };
    });
  }, [periods, monthlyCostRub, today]);

  if (processed.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center text-gray-500">
        Нет данных по периодам
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm divide-y divide-gray-200">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 text-left font-semibold text-gray-700">
                Период
              </th>
              <th className="px-6 py-4 text-right font-semibold text-gray-700">
                Начислено
              </th>
              <th className="px-6 py-4 text-right font-semibold text-gray-700">
                Оплачено
              </th>
              <th className="px-6 py-4 text-right font-semibold text-gray-700">
                Баланс
              </th>
              <th className="px-6 py-4 text-center font-semibold text-gray-700">
                Статус
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {processed.map((p, i) => {
              const isExpanded = expanded === i;

              return (
                <React.Fragment key={i}>
                  {/* Основная строка */}
                  <tr
                    onClick={() => openPayment(p.period_start, p.debt)}
                    className={`cursor-pointer transition-colors ${p.isFullyPaid
                        ? "bg-green-50 hover:bg-green-100"
                        : p.status === "Ожидание оплаты"
                          ? "bg-amber-50 hover:bg-amber-100"
                          : "bg-red-50 hover:bg-red-100"
                      } ${p.isCurrent ? "ring-2 ring-blue-400 ring-inset" : ""}`}
                  >
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {p.shortMonth}
                      {p.isCurrent && (
                        <span className="ml-2 text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded">
                          Текущий
                        </span>
                      )}
                      <div className="text-xs text-gray-500">
                        {p.displayPeriod} · {p.days} дн.
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {fmt(p.dueCurrent)}
                    </td>
                    <td className="px-6 py-4 text-right text-green-600">
                      {fmt(p.paid)}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-xl">
                      {p.balance >= 0 ? "+" : ""}
                      {fmt(p.balance)}
                      {p.hasAdvance && (
                        <span className="text-xs ml-1 text-emerald-600">
                          (аванс)
                        </span>
                      )}
                    </td>
                    <td
                      className={`px-6 py-4 text-center font-medium ${p.status === "Оплачен"
                          ? "text-green-600"
                          : p.status === "Долг"
                            ? "text-red-600"
                            : "text-amber-600"
                        }`}
                    >
                      {p.status}
                    </td>
                  </tr>

                  {/* Развернуть */}
                  <tr
                    onClick={() => setExpanded(isExpanded ? null : i)}
                    className="cursor-pointer bg-blue-50 hover:bg-blue-100"
                  >
                    <td
                      colSpan="5"
                      className="px-6 py-3 text-center text-blue-700 font-medium"
                    >
                      {isExpanded ? "Свернуть" : "Развернуть детали по дням"}
                    </td>
                  </tr>

                  {/* Детализация по дням */}
                  {isExpanded &&
                    p.daily.map((d, j) => (
                      <tr
                        key={j}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (d.status === "Долг" || d.status === "Ожидание") {
                            openPayment(p.period_start, d.accrued);
                          }
                        }}
                        className={`cursor-pointer text-xs transition-colors ${d.isToday
                            ? "bg-blue-100 font-bold ring-1 ring-blue-400"
                            : d.status === "Оплачен"
                              ? "bg-green-50 hover:bg-green-100"
                              : d.status === "Ожидание"
                                ? "bg-amber-50 hover:bg-amber-100 text-amber-700"
                                : "bg-red-50 hover:bg-red-100"
                          }`}
                      >
                        <td className="px-8 py-3">
                          {d.date.toLocaleDateString("ru-RU")}
                          {d.isToday && (
                            <span className="ml-2 text-blue-600 font-medium">
                              (Сегодня)
                            </span>
                          )}
                          {d.isFuture && d.status === "Оплачен" && (
                            <span className="ml-2 text-emerald-600 text-xs">
                              (оплачен авансом)
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-right">
                          {d.accrued > 0 ? `+${fmt(d.accrued)}` : "—"}
                        </td>
                        <td className="px-6 py-3 text-right text-green-600">
                          {d.paid > 0 ? fmt(d.paid) : "—"}
                        </td>
                        <td
                          className={`px-6 py-3 text-right font-semibold ${d.balance >= 0 ? "text-green-600" : "text-red-600"
                            }`}
                        >
                          {d.balance >= 0 ? "+" : ""}
                          {fmt(d.balance)}
                        </td>
                        <td className="px-6 py-3 text-center font-medium">
                          {d.status === "Оплачен" && (
                            <span className="text-green-600">Оплачен</span>
                          )}
                          {d.status === "Долг" && (
                            <span className="text-red-600">Долг</span>
                          )}
                          {d.status === "Ожидание" && (
                            <span className="text-amber-600">Ожидание</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
