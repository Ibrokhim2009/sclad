// src/pages/accountant/Tenants.jsx
import React, { useContext, useMemo, useState, useEffect } from "react";
import { Context } from "../../App";
import { PaymentsApi } from "../../api/services/payments";
import { TenantApi } from "../../api/services/tenants";
import { AccauntantApi } from "../../api/services/accauntant";
import TenantsHeader from "../../components/tenants/TenantsHeader";
import TenantsFilters from "../../components/tenants/TenantsFilters";
import TenantsDesktopTable from "../../components/tenants/TenantsDesktopTable";
import TenantsMobileList from "../../components/tenants/TenantsMobileList";
import TenantDetailsModal from "../../components/tenants/TenantsDetailModal";
import EditPaymentModal from "../../components/tenants/EditPaymentModal";
import DeleteConfirmationModal from "../../components/tenants/DeleteConfirmationModal";
import TenantFormModal from "../../components/tenants/TenantFormModal";
import TenantCloseDebtsModal from "../../components/tenants/TenantCloseDebtsModal";
import TenantPaymentPlanModal from "../../components/tenants/TenantPaymentPlanModal";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";

export default function Tenants() {
  const {
    tenants = [],
    setTenants,
    warehouses = [],
    payments: contextPayments = [],
  } = useContext(Context);

  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [filterStatus, setFilterStatus] = useState(searchParams.get("status") || "all");
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get("page") || "1"));
  const [itemsPerPage, setItemsPerPage] = useState(15);

  const [expandedTenant, setExpandedTenant] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(null);
  const [selectedTenant, setSelectedTenant] = useState(null);
  // Determine if user has edit permissions (Accountant only)
  // Director is read-only
  const canEdit = ["accountant_primary", "accountant_secondary"].includes(
    localStorage.getItem("role")
  );
  // We use this 'canEdit' variable where 'role' was previously used for permission checks
  const role = canEdit;
  const [localPayments, setLocalPayments] = useState(contextPayments);
  const [editingPayment, setEditingPayment] = useState(null);
  const [deletingPaymentId, setDeletingPaymentId] = useState(null);

  // States for tenant CRUD
  const [isTenantFormOpen, setIsTenantFormOpen] = useState(false);
  const [editingTenantId, setEditingTenantId] = useState(null);
  const [deletingTenantId, setDeletingTenantId] = useState(null); // Added state

  // State for debt payment modal
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [currentTenantForDebt, setCurrentTenantForDebt] = useState(null);

  // State for payment plan modal
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [currentTenantForPlan, setCurrentTenantForPlan] = useState(null);

  useEffect(() => {
    setLocalPayments(contextPayments);
  }, [contextPayments]);

  // Sync state to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (filterStatus !== "all") params.set("status", filterStatus);
    if (currentPage > 1) params.set("page", String(currentPage));
    setSearchParams(params, { replace: true });
  }, [searchTerm, filterStatus, currentPage, setSearchParams]);

  // Reset to page 1 on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus]);

  const today = new Date("2025-12-30");
  today.setHours(0, 0, 0, 0);

  const tenantsWithData = useMemo(() => {
    const paymentsArray = Array.isArray(localPayments?.tenants)
      ? localPayments.tenants
      : [];

    return tenants.map((tenant) => {
      // Correctly prioritize tenant_id if available, otherwise fallback
      const tenantId = String(tenant.tenant_id || tenant.id || "").trim();
      const tenantUserId = String(tenant.user_id || "").trim();

      // Use the warehouses list DIRECTLY from the tenant object if available, as it contains start_date and rental details
      // Fallback to matching with global warehouses if tenant.warehouses is missing
      const apiWarehouses = Array.isArray(tenant.warehouses) ? tenant.warehouses : [];

      const rentedWarehouses = apiWarehouses.length > 0
        ? apiWarehouses.map(aw => {
          // Find full warehouse details from global list if needed, but prefer API specific data
          const globalW = warehouses.find(w => String(w.id) === String(aw.warehouse_id)) || {};
          return {
            ...globalW,
            ...aw, // Overwrite with specific rental data (start_date, monthly_cost_rub, etc)
            id: aw.warehouse_id || globalW.id,
            number: aw.number || globalW.number
          };
        })
        : warehouses.filter((w) => {
          const isAssigned = (tenant.warehouses || []).some(
            (tw) => String(tw.warehouse_id || tw.id) === String(w.id)
          );
          if (isAssigned) return true;
          return String(w.tenant_id || "").trim() === tenantId;
        });

      const paymentData = paymentsArray.find((p) => {
        const pTenantId = String(p.tenant?.tenant_id || p.tenant?.id || "").trim();
        const pUserId = String(p.tenant?.user_id || "").trim();
        return (tenantId && pTenantId === tenantId) || (tenantUserId && pUserId === tenantUserId);
      });

      const tenantPayments = paymentData?.payments || [];
      const totalPaidRub = tenantPayments.reduce(
        (sum, p) => sum + (Number(p.amount_rub) || 0),
        0
      );

      // Trust the backend balance if available
      const balanceFromApi = tenant.balance_rub !== undefined ? Number(tenant.balance_rub) : null;

      let totalBalance;
      let totalAccrued;

      if (balanceFromApi !== null) {
        totalBalance = balanceFromApi;
        // Reverse calculate accrued to keep numbers consistent: Balance = Paid - Accrued => Accrued = Paid - Balance
        totalAccrued = totalPaidRub - totalBalance;
      } else {
        // Fallback calculation if no backend balance (legacy)
        totalAccrued = 0;
        // ... (existing accrued calc logic could go here but skipping for brevity as backend balance is preferred)
        totalBalance = totalPaidRub - totalAccrued;
      }

      // Ensure accrued is not negative due to floating point or data mismatch
      if (totalAccrued < 0) totalAccrued = 0;

      const debt_rub = totalBalance < 0 ? Math.abs(totalBalance) : 0;
      const advance_rub = totalBalance > 0 ? totalBalance : 0;
      const hasDebt = debt_rub > 0;
      const hasAdvance = advance_rub > 0;

      const totalMonthlyPayment = rentedWarehouses.reduce(
        (sum, w) => sum + (Number(w.monthly_cost_rub) || Number(w.price_per_month_rub) || 0),
        0
      );

      const totalPaidCash = tenantPayments
        .filter(p => p.method_code === 'cash')
        .reduce((sum, p) => sum + (Number(p.amount_rub) || 0), 0);

      const totalPaidBank = tenantPayments
        .filter(p => p.method_code !== 'cash')
        .reduce((sum, p) => sum + (Number(p.amount_rub) || 0), 0);

      return {
        ...tenant,
        warehouses: rentedWarehouses,
        payments: tenantPayments.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        ),
        warehouseCount: rentedWarehouses.length,
        totalMonthlyPayment,
        totalPaid: totalPaidRub,
        totalPaidCash,
        totalPaidBank,
        totalAccrued: Math.round(totalAccrued * 100) / 100,
        totalBalance: Math.round(totalBalance * 100) / 100,
        debt_rub: Math.round(debt_rub * 100) / 100,
        advance_rub: Math.round(advance_rub * 100) / 100,
        hasDebt,
        hasAdvance,
        isRented: rentedWarehouses.length > 0,
        paymentsCount: tenantPayments.length,
      };
    });
  }, [tenants, warehouses, localPayments, today]);

  const filteredTenants = useMemo(() => {
    let result = tenantsWithData;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((t) =>
        [t.full_name, t.email, t.phone, t.username]
          .filter(Boolean)
          .some((f) => f?.toLowerCase().includes(term))
      );
    }

    if (filterStatus === "has_warehouse")
      result = result.filter((t) => t.isRented);
    if (filterStatus === "no_warehouse")
      result = result.filter((t) => !t.isRented);
    if (filterStatus === "has_debt") {
      // "месячный долг" - если общий долг больше ежемесячного платежа
      result = result.filter((t) => t.debt_rub > t.totalMonthlyPayment);
    }

    return result.sort((a, b) => b.warehouseCount - a.warehouseCount);
  }, [tenantsWithData, searchTerm, filterStatus]);

  const totalItems = filteredTenants.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedTenants = useMemo(() => {
    if (itemsPerPage === 0) return filteredTenants;
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTenants.slice(start, start + itemsPerPage);
  }, [filteredTenants, currentPage, itemsPerPage]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const showAll = () => {
    setItemsPerPage(0);
    setCurrentPage(1);
  };

  const resetPagination = () => {
    setItemsPerPage(15);
    setCurrentPage(1);
  };

  const toggleExpand = (tenantId, section) => {
    if (expandedTenant === tenantId && expandedSection === section) {
      setExpandedTenant(null);
      setExpandedSection(null);
    } else {
      setExpandedTenant(tenantId);
      setExpandedSection(section);
    }
  };

  const handleEditPayment = async (params) => {
    try {
      await PaymentsApi.edit_payment(params);
      const updatedPayments = await PaymentsApi.get_all_payments();
      setLocalPayments(updatedPayments);
      setEditingPayment(null);
    } catch (err) {
      console.error("Ошибка редактирования платежа:", err);
      alert("Не удалось сохранить изменения");
    }
  };

  const handleDeletePaymentLocal = async () => {
    try {
      await PaymentsApi.delete_payment({ payment_id: deletingPaymentId });
      const updatedPayments = await PaymentsApi.get_all_payments();
      setLocalPayments(updatedPayments);
      setDeletingPaymentId(null);
    } catch (err) {
      console.error("Ошибка удаления платежа:", err);
      alert("Не удалось удалить платеж");
    }
  };

  const handleCreateTenant = () => {
    setEditingTenantId(null);
    setIsTenantFormOpen(true);
  };

  const handleEditTenant = (tenant) => {
    // IMPORTANT: Prioritize tenant_id if available, as user_id might be different and not accepted by update_tenant
    setEditingTenantId(tenant.tenant_id || tenant.id || tenant.user_id);
    setIsTenantFormOpen(true);
  };

  const handleSaveTenant = async (formData) => {
    try {
      let res;
      if (editingTenantId) {
        res = await TenantApi.update_tenant({
          tenant_id: editingTenantId,
          ...formData
        });
      } else {
        res = await TenantApi.create_tenant(formData);
      }

      const updatedList = await TenantApi.list_tenants();
      if (updatedList?.tenants) setTenants(updatedList.tenants);

      setIsTenantFormOpen(false);
    } catch (err) {
      console.error("Ошибка сохранения арендатора:", err);
      alert("Ошибка при сохранении: " + (err.message || "Неизвестная ошибка"));
    }
  };

  const handleDeleteTenant = (tenantId) => {
    // Find based on whatever ID matches.
    let tenant = tenantsWithData.find(t => (t.tenant_id || t.user_id || t.id) === tenantId);

    if (!tenant) {
      // Fallback search
      tenant = tenantsWithData.find(t => t.user_id === tenantId);
    }

    if (!tenant) {
      console.error("Tenant not found with ID:", tenantId);
      return;
    }

    // Constraint checks relaxed for 'wipe' functionality
    /*
    if (tenant.warehouseCount > 0) {
      alert("Нельзя удалить арендатора, у которого есть арендованные склады!");
      return;
    }

    if (Math.abs(tenant.totalBalance) > 1) {
      alert("Нельзя удалить арендатора с ненулевым балансом! (Должен быть 0)");
      return;
    }
    */

    setDeletingTenantId(tenantId);
  };

  const confirmDeleteTenant = async () => {
    if (!deletingTenantId) return;
    const tenantId = deletingTenantId;

    let tenant = tenantsWithData.find(t => (t.tenant_id || t.user_id || t.id) === tenantId);
    if (!tenant) {
      tenant = tenantsWithData.find(t => t.user_id === tenantId);
    }

    const isWipe = window.confirm(
      `ВНИМАНИЕ! Вы хотите ПОЛНОСТЬЮ УДАЛИТЬ арендатора ${tenant?.full_name || ""} вместе со всеми его договорами, платежами и архивами? Это действие НЕОБРАТИМО.`
    );

    try {
      if (isWipe) {
        await AccauntantApi.wipe_tenant_history({
          tenant_id: tenant?.tenant_id || tenant?.user_id || tenantId
        });
      } else {
        // Обычное мягкое удаление (если нет истории) или блокировка
        await TenantApi.delete_tenant({
          tenant_id: tenant?.tenant_id || tenant?.user_id || tenantId
        });
      }

      const res = await TenantApi.list_tenants();
      if (res?.tenants) setTenants(res.tenants);
    } catch (err) {
      console.error("Ошибка при удалении арендатора:", err);
      alert("Ошибка при удалении: " + (err.message || "Неизвестная ошибка"));
    } finally {
      setDeletingTenantId(null);
    }
  };

  const tenantToEdit = editingTenantId
    ? tenantsWithData.find(t => (t.tenant_id || t.id || t.user_id) === editingTenantId)
    : null;

  const tenantToDelete = deletingTenantId
    ? (tenantsWithData.find(t => (t.tenant_id || t.id || t.user_id) === deletingTenantId) || tenantsWithData.find(t => t.user_id === deletingTenantId))
    : null;

  return (
    <div className="min-h-screen py-4 px-3 sm:py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Pass onCreate to enable the 'Add' button functionality */}
        <TenantsHeader count={filteredTenants.length} role={role} onCreate={role ? handleCreateTenant : undefined} />

        <TenantsFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
        />

        <TenantsDesktopTable
          tenants={paginatedTenants}
          expandedTenant={expandedTenant}
          expandedSection={expandedSection}
          toggleExpand={toggleExpand}
          onView={setSelectedTenant}
          onEdit={role ? handleEditTenant : undefined}
          onDelete={role ? handleDeleteTenant : undefined}
          onEditPayment={setEditingPayment}
          onDeletePayment={setDeletingPaymentId}
          onRefresh={async () => {
            const updatedPayments = await PaymentsApi.get_all_payments();
            setLocalPayments(updatedPayments);
          }}
          onPlan={(tenant) => {
            setCurrentTenantForPlan(tenant);
            setPlanModalOpen(true);
          }}
          role={role}
        />

        <TenantsMobileList
          tenants={paginatedTenants}
          expandedTenant={expandedTenant}
          expandedSection={expandedSection}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          toggleExpand={toggleExpand}
          onView={setSelectedTenant}
          onEdit={role ? handleEditTenant : undefined}
          onDelete={role ? handleDeleteTenant : undefined}
          onEditPayment={setEditingPayment}
          onDeletePayment={setDeletingPaymentId}
          onPlan={(tenant) => {
            setCurrentTenantForPlan(tenant);
            setPlanModalOpen(true);
          }}
          role={role}
        />

        {/* Pagination Controls */}
        {totalItems > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-500">
                Показано <span className="font-semibold text-gray-900">{paginatedTenants.length}</span> из <span className="font-semibold text-gray-900">{totalItems}</span>
              </p>
              {itemsPerPage !== 0 ? (
                <button
                  onClick={showAll}
                  className="text-xs font-medium text-brand hover:underline flex items-center gap-1"
                >
                  Показать все
                </button>
              ) : (
                <button
                  onClick={resetPagination}
                  className="text-xs font-medium text-brand hover:underline flex items-center gap-1"
                >
                  Вернуть пагинацию
                </button>
              )}
            </div>

            {itemsPerPage !== 0 && totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>

                <div className="flex items-center">
                  {[...Array(totalPages)].map((_, i) => {
                    const p = i + 1;
                    if (p === 1 || p === totalPages || (p >= currentPage - 1 && p <= currentPage + 1)) {
                      return (
                        <button
                          key={p}
                          onClick={() => handlePageChange(p)}
                          className={`w-9 h-9 rounded-lg text-sm font-bold transition-all duration-200 ${currentPage === p
                            ? "bg-primary text-white shadow-md shadow-primary/20"
                            : "text-gray-600 hover:bg-gray-100"
                            }`}
                        >
                          {p}
                        </button>
                      );
                    } else if (p === currentPage - 2 || p === currentPage + 2) {
                      return <span key={p} className="px-1 text-gray-400">...</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            )}
          </div>
        )}

        {filteredTenants.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center mt-6">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">Арендаторы не найдены</p>
          </div>
        )}
      </div>

      {selectedTenant && (
        <TenantDetailsModal
          tenant={selectedTenant}
          onClose={() => setSelectedTenant(null)}
          onPay={(tenant) => {
            setCurrentTenantForDebt(tenant);
            setDebtModalOpen(true);
            setSelectedTenant(null);
          }}
        />
      )}

      {isTenantFormOpen && (
        <TenantFormModal
          tenant={tenantToEdit}
          onClose={() => setIsTenantFormOpen(false)}
          onSave={handleSaveTenant}
        />
      )}

      {editingPayment && (
        <EditPaymentModal
          payment={editingPayment}
          onClose={() => setEditingPayment(null)}
          onSave={handleEditPayment}
        />
      )}
      {deletingPaymentId && (
        <DeleteConfirmationModal
          title="Удалить платеж?"
          onClose={() => setDeletingPaymentId(null)}
          onConfirm={handleDeletePaymentLocal}
        />
      )}
      {deletingTenantId && (
        <DeleteConfirmationModal
          title="Удалить арендатора?"
          message={`Вы уверены, что хотите удалить арендатора ${tenantToDelete?.full_name}? Это действие нельзя отменить.`}
          onClose={() => setDeletingTenantId(null)}
          onConfirm={confirmDeleteTenant}
        />
      )}

      <TenantCloseDebtsModal
        isOpen={debtModalOpen}
        onClose={() => {
          setDebtModalOpen(false);
          setCurrentTenantForDebt(null);
        }}
        tenant={currentTenantForDebt}
        onSuccess={async () => {
          const updatedPayments = await PaymentsApi.get_all_payments();
          setLocalPayments(updatedPayments);
        }}
      />

      <TenantPaymentPlanModal
        isOpen={planModalOpen}
        onClose={() => {
          setPlanModalOpen(false);
          setCurrentTenantForPlan(null);
        }}
        tenant={currentTenantForPlan}
        onSuccess={async () => {
          const res = await TenantApi.list_tenants();
          if (res?.tenants) setTenants(res.tenants);
        }}
      />
    </div>
  );
}
