import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Menu,
  X,
  Home,
  Package,
  Users,
  CreditCard,
  UserPlus,
  FileText,
  Bell,
  BarChart3,
  ChevronLeft,
  LogOut,
  Settings,
} from "lucide-react";

const menuConfig = {
  director: [
    { label: "Главная", path: "/", icon: Home },
    { label: "Склады", path: "/warehouses", icon: Package },
    { label: "Арендаторы", path: "/tenants", icon: Users },
    { label: "Платежи", path: "/payments", icon: CreditCard },
    { label: "Архив", path: "/archive", icon: FileText }, // Changed icon to FileText for Archive
  ],
  accountant: [
    { label: "Главная", path: "/", icon: Home },
    { label: "Склады", path: "/warehouses", icon: Package },
    { label: "Арендаторы", path: "/tenants", icon: Users },
    { label: "Платежи", path: "/payments", icon: CreditCard },
    { label: "Архив", path: "/archive", icon: FileText },
  ],
  tenant: [
    { label: "Дашборд", path: "/tenant/dashboard", icon: BarChart3 },
    { label: "Мои склады", path: "/tenant/warehouses", icon: Package },
    { label: "Мои платежи", path: "/tenant/payments", icon: CreditCard },
    { label: "Уведомления", path: "/tenant/notifications", icon: Bell },
  ],
};

const roleMap = {
  accountant_primary: "accountant",
  accountant_secondary: "accountant",
  director: "director",
  tenant: "tenant",
};

const roleLabels = {
  director: "Директор",
  accountant: "Бухгалтер",
  tenant: "Арендатор",
};

export default function Sidebar({ role: rawRole }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const role = roleMap[rawRole] || rawRole;
  const items = menuConfig[role] || [];

  const toggleSidebar = () => setIsOpen(!isOpen);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-3 left-3 z-50 p-2.5 bg-sidebar text-sidebar-foreground rounded-lg shadow-md border border-sidebar-border hover:bg-sidebar-accent transition-all active:scale-95"
        aria-label="Toggle menu"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          ${isCollapsed ? "lg:w-[72px]" : "w-72 lg:w-64"}
          bg-sidebar border-r border-sidebar-border
          flex flex-col h-screen
          transition-all duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          shadow-2xl lg:shadow-none
        `}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border/50">
          <div className={`flex items-center gap-3 overflow-hidden ${isCollapsed ? "w-full justify-center" : ""}`}>
            {/* Logo Icon */}
            <div className="flex-shrink-0 w-8 h-8 bg-sidebar-primary text-sidebar-primary-foreground rounded-lg flex items-center justify-center shadow-sm">
              <Package size={18} strokeWidth={2.5} />
            </div>

            {/* Logo Text */}
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-lg leading-none tracking-tight text-sidebar-foreground">
                  Sklad
                </span>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-0.5">
                  CRM System
                </span>
              </div>
            )}
          </div>

          {/* Collapse Button (Desktop) */}
          <button
            onClick={toggleCollapse}
            className="hidden lg:flex p-1.5 text-muted-foreground hover:text-foreground hover:bg-sidebar-accent rounded-md transition-colors"
          >
            <ChevronLeft
              size={16}
              className={`transition-transform duration-300 ${isCollapsed ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                   ${isCollapsed ? "justify-center" : ""}
                   ${isActive
                    ? "bg-sidebar-accent text-sidebar-primary font-semibold shadow-sm ring-1 ring-sidebar-border"
                    : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50"
                  }
                  `
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={20}
                      className={`flex-shrink-0 transition-colors ${isActive ? "text-sidebar-primary" : "text-muted-foreground group-hover:text-foreground"
                        }`}
                      strokeWidth={isActive ? 2.5 : 2}
                    />

                    {!isCollapsed && (
                      <span className="text-sm truncate">{item.label}</span>
                    )}

                    {/* Tooltip for collapsed state */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-popover text-popover-foreground text-xs font-medium rounded-md shadow-md border border-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 whitespace-nowrap">
                        {item.label}
                      </div>
                    )}

                    {/* Active Indicator for collapsed state */}
                    {isCollapsed && isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-sidebar-primary rounded-r-full -ml-3" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer / User Profile */}
        <div className="p-3 border-t border-sidebar-border mt-auto">
          <div className={`
                flex items-center gap-3 p-2 rounded-xl transition-colors
                ${isCollapsed ? "justify-center" : "bg-sidebar-accent/50 border border-sidebar-border"}
            `}>
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-sidebar-primary to-violet-500 text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
              {roleLabels[role]?.[0] || "U"}
            </div>

            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-sidebar-foreground truncate">
                  {roleLabels[role]}
                </div>
                <div className="text-[11px] text-muted-foreground truncate">
                  {role}
                </div>
              </div>
            )}

            {!isCollapsed && (
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = "/login";
                }}
                className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                title="Выйти"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>

          {/* Logout button for collapsed state */}
          {isCollapsed && (
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = "/login";
              }}
              className="mt-2 w-full flex items-center justify-center p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors group relative"
            >
              <LogOut size={20} />
              <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-popover text-popover-foreground text-xs font-medium rounded-md shadow-md border border-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 whitespace-nowrap">
                Выйти
              </div>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
