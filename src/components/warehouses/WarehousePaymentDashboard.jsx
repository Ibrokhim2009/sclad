import React, { useState, useEffect, useContext, useCallback } from "react";
import WarehouseDebtHeader from "./WarehouseDebtHeader";
import WarehouseMonthsTable from "./WarehouseMonthsTable";
import WarehouseAddPaymentButton from "./WarehouseAddPaymentButton";
import WarehousePaymentModal from "./WarehousePaymentModal";
import { RentalApi } from "../../api/services/rental";
import TerminateRentalModal from "./TerminateRentalModal";
import ChangeTenantModal from "./ChangeTenantModal";
import { Context } from "../../App";

/**
 * Расчёт общего долга по договору на сегодня
 * ЛОГИКА = WarehouseMonthsTable, но без UI
 */
const calculateTotalDebt = (periods = [], monthlyCostRub = 0) => {
  if (!periods.length) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let globalAdvance = 0;
  let totalDebt = 0;

  for (const p of periods) {
    const start = new Date(p.period_start);
    const end = new Date(p.period_end);

    const days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;

    const dueFull = p.amount_due_rub || monthlyCostRub || 0;
    const paid = p.amount_paid_rub || 0;
    const dailyRate = dueFull / days;

    let runningBalance = paid + globalAdvance;

    for (let i = 0; i < days; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);

      if (currentDate > today) break;

      runningBalance -= dailyRate;
    }

    if (runningBalance < 0) {
      totalDebt += Math.abs(runningBalance);
      globalAdvance = 0;
    } else {
      globalAdvance = runningBalance;
    }
  }

  return Number(totalDebt.toFixed(2));
};

export default function WarehousePaymentDashboard({ rentalId, userRole }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState(null);
  const [initialPayment, setInitialPayment] = useState(null);

  const { setTenantDebt, tenantDebt } = useContext(Context);

  const load = useCallback(async () => {
    if (!rentalId) return;

    setLoading(true);
    try {
      const res = await RentalApi.get_dashboard(rentalId);
      setData(res);

      // ⬇️ КЛЮЧЕВОЕ МЕСТО
      const totalDebt = calculateTotalDebt(
        res?.periods || [],
        res?.monthly_cost_full_rub || 0
      );

      setTenantDebt(totalDebt);
    } catch (e) {
      console.error(e);
      alert("Нет связи с сервером");
    } finally {
      setLoading(false);
    }
  }, [rentalId, setTenantDebt]);

  useEffect(() => {
    load();
  }, [load]);

  const canManage = ["director", "accountant_primary"].includes(userRole);

  const openPaymentModal = (periodStart, amount) => {
    setInitialPayment({ periodStart, amount });
    setModalType("payment");
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">Загрузка договора...</div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center text-red-600">Договор не найден</div>
    );
  }
  console.log(tenantDebt);
  return (
    <div className="max-w-5xl mx-auto">
      <WarehouseDebtHeader data={data} />

      <div className="flex flex-wrap gap-4 mb-8">
        <WarehouseAddPaymentButton onClick={() => openPaymentModal(null, 0)} />

        {canManage && (
          <>
            <button
              onClick={() => setModalType("terminate")}
              className="px-6 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition shadow"
            >
              Расторгнуть договор
            </button>

            <button
              onClick={() => setModalType("change_tenant")}
              className="px-6 py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 transition shadow"
            >
              Сменить арендатора
            </button>
          </>
        )}
      </div>

      <WarehouseMonthsTable
        periods={data?.periods || []}
        monthlyCostRub={data?.monthly_cost_full_rub || 0}
        openPayment={openPaymentModal}
      />

      {/* Модальные окна */}
      <WarehousePaymentModal
        isOpen={modalType === "payment"}
        onClose={() => {
          setModalType(null);
          setInitialPayment(null);
        }}
        months={data?.periods?.filter((m) => m.remaining_rub > 0) || []}
        rentalId={rentalId}
        onSuccess={load}
        initialPayment={initialPayment}
      />

      <TerminateRentalModal
        isOpen={modalType === "terminate"}
        onClose={() => setModalType(null)}
        rentalId={rentalId}
        warehouse={data.warehouse}
        onSuccess={load}
      />

      <ChangeTenantModal
        isOpen={modalType === "change_tenant"}
        onClose={() => setModalType(null)}
        warehouseId={data?.warehouse_id}
        currentTenant={data.tenant}
        onSuccess={load}
      />
    </div>
  );
}
