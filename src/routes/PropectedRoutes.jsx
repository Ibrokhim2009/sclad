// src/routes/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import DashboardLayout from "./DashboardLayout";

// Карта: сырая роль → нормализованная
const rawRoleToNormalized = {
  accountant_primary: "accountant",
  accountant_secondary: "accountant",
  director: "director",
  tenant: "tenant",
};

// Допустимые нормализованные роли

export default function ProtectedRoute({ children, roles = [] }) {
  const token = localStorage.getItem("access_token");
  const rawRole = (localStorage.getItem("role") || "").trim();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Нормализуем роль пользователя
  const userRole = rawRoleToNormalized[rawRole] || rawRole;

  // Если передан массив ролей — нормализуем и их тоже!
  const requiredRoles = roles.map((r) => rawRoleToNormalized[r] || r);

  // Проверяем доступ
  if (requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
    console.warn(
      `Доступ запрещён. Пользователь: "${userRole}" (из "${rawRole}"), требуется одна из:`,
      requiredRoles
    );
    return <Navigate to="/login" replace />;
  }

  // Всё ок — передаём нормализованную роль в Layout
  return <DashboardLayout userRole={userRole}>{children}</DashboardLayout>;
}
