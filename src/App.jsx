import React, { createContext, useEffect, useState } from "react";
import { Route, Routes, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";

// Директор / Бухгалтер
import Home from "./pages/director/Home";
import Tenants from "./pages/accauntant/Tenants";
import Accountant from "./pages/director/Accauntant";
import WarehousePayments from "./components/warehouses/WarehousePayments";
import Warehouses from "./pages/accauntant/Warehouses";
import TenantForm from "./pages/accauntant/TenantForm";
import Payment from "./pages/accauntant/Payment";
import WarehousesForm from "./pages/accauntant/WarehousesForm";
import Archive from "./pages/accauntant/Archive";

// Tenant Pages
import TenantDashboard from "./pages/tenant/TenantDashboard";
import TenantWarehouses from "./pages/tenant/TenantWarehouses";
import TenantPayments from "./pages/tenant/TenantPayments";
import TenantNotifications from "./pages/tenant/TenantNotifications";

// API
import { TenantApi } from "./api/services/tenants";
import { WarehousesApi } from "./api/services/warehouses";
import { PaymentsApi } from "./api/services/payments";

import ProtectedRoute from "./routes/PropectedRoutes";
import GlobalLoader from "./components/GlobalLoader";
import { AccauntantApi } from "./api/services/accauntant";

export const Context = createContext();

function App() {
  const [tenants, setTenants] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tenantDebt, setTenantDebt] = useState({});
  const [isLoading, setIsLoading] = useState(false); // Start false, set true in effect
  const [accountantDashboardData, setAccountantDashboardData] = useState({});

  // Tenant specific state
  const [tenantDashboard, setTenantDashboard] = useState({});
  const [tenantNotifications, setTenantNotifications] = useState([]);
  const [tenantPayments, setTenantPayments] = useState([]);
  const [tenantWarehouses, setTenantWarehouses] = useState([]);

  useEffect(() => {
    const role = localStorage.getItem("role");

    // Only load data if we have a role (logged in)
    if (!role) return;

    async function loadData() {
      setIsLoading(true);
      try {
        if (role === 'tenant') {
          // Load Tenant Data
          const [payRes, dashRes, notifRes, warRes] = await Promise.all([
            TenantApi.tenant_payment_history(),
            TenantApi.tenant_dashboard(),
            TenantApi.tenant_notifications(),
            TenantApi.my_warehouses()
          ]);
          setTenantPayments(payRes);
          setTenantDashboard(dashRes);
          setTenantNotifications(notifRes);
          setTenantWarehouses(warRes);

        } else if (['director', 'accountant_primary', 'accountant_secondary'].includes(role)) {
          // Load Admin Data
          const [paymentsRes, tenantsRes, warehousesRes, accountantDashboardDataRes] = await Promise.all([
            PaymentsApi.get_all_payments(),
            TenantApi.list_tenants(),
            WarehousesApi.list_warehouses(),
            AccauntantApi.accountant_main_dashboard()
          ]);
          setPayments(paymentsRes);
          setTenants(tenantsRes?.tenants || []);
          setWarehouses(warehousesRes?.warehouses || []);
          setAccountantDashboardData(accountantDashboardDataRes || [])
        }
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);
  console.log(accountantDashboardData)
  if (isLoading) {
    return <GlobalLoader />;
  }

  return (
    <Context.Provider
      value={{
        tenants,
        setTenants,
        warehouses,
        setWarehouses,
        payments,
        setPayments,
        tenantDebt,
        setTenantDebt,
        tenantPayments,
        setTenantPayments,
        tenantDashboard,
        setTenantDashboard,
        tenantNotifications,
        setTenantNotifications,
        tenantWarehouses,
        setTenantWarehouses,
        accountantDashboardData
      }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* --- Director & Accountant Routes --- */}
        <Route
          path="/"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/accauntant"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <Accountant />
            </ProtectedRoute>
          }
        />

        <Route
          path="/warehouses"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <Warehouses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/archive"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <Archive />
            </ProtectedRoute>
          }
        />
        <Route
          path="/warehouses/create"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <WarehousesForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="/warehouses/:warehouseId/rental/:rentalId/payments"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <WarehousePayments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tenants"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <Tenants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenants/create"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <TenantForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenants/edit/:id"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <TenantForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute
              roles={["director", "accountant_primary", "accountant_secondary"]}
            >
              <Payment />
            </ProtectedRoute>
          }
        />

        {/* --- Tenant Routes --- */}
        <Route path="/tenant/dashboard" element={<ProtectedRoute roles={["tenant"]}><TenantDashboard /></ProtectedRoute>} />
        <Route path="/tenant/warehouses" element={<ProtectedRoute roles={["tenant"]}><TenantWarehouses /></ProtectedRoute>} />
        <Route path="/tenant/payments" element={<ProtectedRoute roles={["tenant"]}><TenantPayments /></ProtectedRoute>} />
        <Route path="/tenant/notifications" element={<ProtectedRoute roles={["tenant"]}><TenantNotifications /></ProtectedRoute>} />

      </Routes>
    </Context.Provider>
  );
}

export default App;
