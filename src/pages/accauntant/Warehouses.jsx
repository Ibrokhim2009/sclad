// src/pages/accauntant/Warehouses.jsx
import React, { useContext, useState, useMemo, useEffect } from "react";
import { Context } from "../../App";
import { useNavigate, useSearchParams } from "react-router-dom";
import AssignTenantModal from "./AssignTenantModal";
import EditWarehouseModal from "./EditWarehouseModal";
import { WarehousesApi } from "../../api/services/warehouses";
import WarehousesHeader from "../../components/warehouses/WarehousesHeader";
import WarehousesFilters from "../../components/warehouses/WarehousesFilters";
import WarehousesDesktopTable from "../../components/warehouses/WarehousesDesktopTable";
import WarehousesMobileList from "../../components/warehouses/WarehousesMobileList";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function WarehousesList() {
  const { warehouses = [], tenants = [] } = useContext(Context);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Roles and Url Params
  // Director is read-only
  const role =
    localStorage.getItem("role") === "accountant_primary" ||
    localStorage.getItem("role") === "accountant_secondary";

  const page = parseInt(searchParams.get("page") || "1");
  const search = searchParams.get("search") || "";
  const statusFilter = searchParams.get("status") || "all";

  const [searchTerm, setSearchTerm] = useState(search);
  const [selectedFilter, setSelectedFilter] = useState(statusFilter);
  const [currentPage, setCurrentPage] = useState(page);

  // Modals
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);

  const itemsPerPage = 15;

  // --- Helpers ---
  const getTenantName = (email) => {
    if (!email) return null;
    const t = tenants.find((t) => t.email === email);
    return t?.full_name || t?.username || email.split("@")[0];
  };

  // --- Effects ---
  useEffect(() => {
    const params = new URLSearchParams();
    if (currentPage > 1) params.set("page", String(currentPage));
    if (searchTerm) params.set("search", searchTerm);
    if (selectedFilter !== "all") params.set("status", selectedFilter);
    setSearchParams(params, { replace: true });
  }, [currentPage, searchTerm, selectedFilter, setSearchParams]);

  // --- Logic ---
  const processedWarehouses = useMemo(() => {
    return warehouses.map(w => ({
      ...w,
      tenant_name: getTenantName(w.tenant) // Enrich with tenant name lookup
    }));
  }, [warehouses, tenants]);

  const filteredWarehouses = useMemo(() => {
    return processedWarehouses.filter((w) => {
      const matchesSearch =
        w.number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.tenant?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.tenant_phone?.includes(searchTerm);

      const matchesStatus =
        selectedFilter === "all" ||
        (selectedFilter === "rented" && w.status === "Арендован") ||
        (selectedFilter === "free" && w.status !== "Арендован");

      return matchesSearch && matchesStatus;
    });
  }, [processedWarehouses, searchTerm, selectedFilter]);

  const totalPages = Math.ceil(filteredWarehouses.length / itemsPerPage);
  const paginated = filteredWarehouses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (p) => {
    if (p >= 1 && p <= totalPages) {
      setCurrentPage(p);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // --- Actions ---
  const handleDelete = async (warehouse) => {
    if (!confirm(`Вы уверены, что хотите удалить склад ${warehouse.number}?`)) return;

    try {
      const res = await WarehousesApi.delete_warehouse({ warehouse_id: warehouse.id });
      if (res.status === true || res.success) {
        window.location.reload();
      } else {
        alert(res.error || res.message || "Ошибка удаления");
      }
    } catch (e) {
      console.error(e);
      alert("Ошибка сети");
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-[1600px] mx-auto">

        <WarehousesHeader
          count={warehouses.length}
          rentedCount={warehouses.filter(w => w.status === 'Арендован').length}
          onAdd={role ? () => { setSelectedWarehouse(null); setEditModalOpen(true); } : null}
        />

        <WarehousesFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={selectedFilter}
          setFilterStatus={setSelectedFilter}
        />

        {/* Desktop View */}
        <WarehousesDesktopTable
          warehouses={paginated}
          role={role}
          onEdit={(w) => { setSelectedWarehouse(w); setEditModalOpen(true); }}
          onAssign={(w) => { setSelectedWarehouse(w); setAssignModalOpen(true); }}
          onDelete={handleDelete}
          onNavigateToRental={(w) => navigate(`/warehouses/${w.id}/rental/${w.rental_id}/payments`)}
        />

        {/* Mobile View */}
        <WarehousesMobileList
          warehouses={paginated}
          role={role}
          onEdit={(w) => { setSelectedWarehouse(w); setEditModalOpen(true); }}
          onAssign={(w) => { setSelectedWarehouse(w); setAssignModalOpen(true); }}
          onDelete={handleDelete}
          onNavigateToRental={(w) => navigate(`/warehouses/${w.id}/rental/${w.rental_id}/payments`)}
        />

        {/* Empty State */}
        {paginated.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📦</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Склады не найдены</h3>
            <p className="text-gray-500">Попробуйте изменить параметры поиска или фильтры</p>
          </div>
        )}

        {/* Pagination Controls */}
        {filteredWarehouses.length > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-500">
                Показано <span className="font-semibold text-gray-900">{paginated.length}</span> из <span className="font-semibold text-gray-900">{filteredWarehouses.length}</span>
              </p>
            </div>

            {totalPages > 1 && (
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
                            ? "bg-brand text-white shadow-md shadow-brand/20"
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
      </div>

      {/* Modals */}
      <AssignTenantModal
        warehouse={selectedWarehouse}
        isOpen={assignModalOpen}
        onClose={() => { setAssignModalOpen(false); setSelectedWarehouse(null); }}
        onSuccess={() => window.location.reload()}
      />

      <EditWarehouseModal
        warehouse={selectedWarehouse}
        isOpen={editModalOpen}
        onClose={() => { setEditModalOpen(false); setSelectedWarehouse(null); }}
        onSuccess={() => window.location.reload()}
      />
    </div>
  );
}
