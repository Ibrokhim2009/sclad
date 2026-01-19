import React, { useState } from "react";
import {
  Search,
  Plus,
  UserCircle,
  Mail,
  Shield,
  Calendar,
  Edit,
  Trash2,
  Phone,
  X,
} from "lucide-react";

function Accountant() {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    tenant_phone: "",
    password: "",
    role: "Вторичный бухгалтер",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [accountants] = useState([
    {
      id: "9",
      email: "glavbuh@company.uz",
      full_name: "Иванов Пётр Сергеевич",
      tenant_phone: "+998 99 123 45 67",
      role: "Главный бухгалтер",
      is_blocked: false,
      created_at: "2025-11-13T15:00:47.988888+00:00",
    },
    {
      id: "10",
      email: "buh2@company.uz",
      full_name: "Сидорова Анна Викторовна",
      tenant_phone: "+998 90 987 65 43",
      role: "Вторичный бухгалтер",
      is_blocked: false,
      created_at: "2025-11-13T15:00:54+00:00",
    },
    {
      id: "11",
      email: "buh3@company.uz",
      full_name: "",
      tenant_phone: "",
      role: "Вторичный бухгалтер",
      is_blocked: true,
      created_at: "2025-10-20T10:30:00+00:00",
    },
  ]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const filteredAccountants = accountants.filter((acc) => {
    const matchesSearch =
      acc.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.id.includes(searchTerm) ||
      (acc.tenant_phone && acc.tenant_phone.includes(searchTerm));

    const matchesRole = roleFilter === "all" || acc.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const stats = {
    total: accountants.length,
    chief: accountants.filter((a) => a.role === "Главный бухгалтер").length,
    secondary: accountants.filter((a) => a.role === "Вторичный бухгалтер")
      .length,
    blocked: accountants.filter((a) => a.is_blocked).length,
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.full_name.trim()) newErrors.full_name = "Введите ФИО";
    if (!formData.email.trim()) newErrors.email = "Введите email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Некорректный email";
    if (!formData.tenant_phone.trim())
      newErrors.tenant_phone = "Введите телефон";
    else if (
      !/^\+998\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$/.test(
        formData.tenant_phone.replace(/\s/g, "")
      )
    )
      newErrors.tenant_phone = "Формат: +998 99 123 45 67";
    if (!formData.password.trim()) newErrors.password = "Введите пароль";
    else if (formData.password.length < 6)
      newErrors.password = "Минимум 6 символов";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setTimeout(() => {
      console.log("Создан бухгалтер:", formData);
      setLoading(false);
      setIsModalOpen(false);
      setFormData({
        full_name: "",
        email: "",
        tenant_phone: "",
        password: "",
        role: "Вторичный бухгалтер",
      });
    }, 1200);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setErrors({});
    setFormData({
      full_name: "",
      email: "",
      tenant_phone: "",
      password: "",
      role: "Вторичный бухгалтер",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">Бухгалтеры</h1>
          <p className="text-sm text-gray-600 mt-1">
            Управление доступом бухгалтеров
          </p>
        </div>

        {/* Stats – компактные */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: "Всего", value: stats.total, icon: UserCircle },
            {
              label: "Главные",
              value: stats.chief,
              icon: Shield,
              highlight: true,
            },
            { label: "Втор.", value: stats.secondary, icon: UserCircle },
            {
              label: "Блок",
              value: stats.blocked,
              icon: UserCircle,
              danger: true,
            },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-lg px-4 py-3 text-center">
              <stat.icon
                className={`w-5 h-5 mx-auto mb-1 ${stat.highlight
                    ? "text-brand"
                    : stat.danger
                      ? "text-red-600"
                      : "text-gray-500"
                  }`}
              />
              <p className="text-xs text-gray-600">{stat.label}</p>
              <p
                className={`text-lg font-bold ${stat.highlight
                    ? "text-brand"
                    : stat.danger
                      ? "text-red-600"
                      : "text-gray-900"
                  }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Поиск + фильтр */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Поиск..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-brand outline-none bg-white"
            >
              <option value="all">Все роли</option>
              <option value="Главный бухгалтер">Главный бухгалтер</option>
              <option value="Вторичный бухгалтер">Вторичный бухгалтер</option>
            </select>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand text-white px-4 py-2 rounded-md hover:bg-brand/90 transition text-sm font-medium flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Добавить</span>
            </button>
          </div>
        </div>

        {/* Список бухгалтеров – компактные карточки */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAccountants.map((acc) => (
            <div
              key={acc.id}
              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${acc.is_blocked ? "bg-red-100" : "bg-brand/10"
                      }`}
                  >
                    <UserCircle
                      className={`w-6 h-6 ${acc.is_blocked ? "text-red-600" : "text-brand"
                        }`}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm leading-tight">
                      {acc.full_name || "Без имени"}
                    </p>
                    <p className="text-xs text-gray-500">ID: {acc.id}</p>
                  </div>
                </div>
                {acc.is_blocked && (
                  <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">
                    Заблокирован
                  </span>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{acc.email}</span>
                </div>
                {acc.tenant_phone ? (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{acc.tenant_phone}</span>
                  </div>
                ) : null}
                <div className="flex items-center gap-2 text-gray-500">
                  <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{formatDate(acc.created_at)}</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span
                  className={`flex items-center gap-1 px-2 py-1 rounded-md font-medium ${acc.role === "Главный бухгалтер"
                      ? "bg-brand/10 text-brand"
                      : "bg-gray-100 text-gray-700"
                    }`}
                >
                  {acc.role === "Главный бухгалтер" && (
                    <Shield className="w-3 h-3" />
                  )}
                  {acc.role === "Главный бухгалтер" ? "Главный" : "Вторичный"}
                </span>
                <div className="flex gap-1.5">
                  <button className="p-1.5 text-brand hover:bg-brand/10 rounded transition">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1.5 text-red-600 hover:bg-red-50 rounded transition">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Пустое состояние */}
        {filteredAccountants.length === 0 && (
          <div className="text-center py-12">
            <UserCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">Бухгалтеры не найдены</p>
          </div>
        )}
      </div>

      {/* Модальное окно – компактное и чистое */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-sm w-full p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Новый бухгалтер
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  ФИО *
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-1 focus:ring-brand outline-none ${errors.full_name ? "border-red-500" : "border-gray-300"
                    }`}
                  placeholder="Иванов Иван Иванович"
                />
                {errors.full_name && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.full_name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-1 focus:ring-brand outline-none ${errors.email ? "border-red-500" : "border-gray-300"
                    }`}
                  placeholder="buh@company.uz"
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Телефон *
                </label>
                <input
                  type="text"
                  name="tenant_phone"
                  value={formData.tenant_phone}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-1 focus:ring-brand outline-none ${errors.tenant_phone ? "border-red-500" : "border-gray-300"
                    }`}
                  placeholder="+998 99 123 45 67"
                />
                {errors.tenant_phone && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.tenant_phone}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Пароль *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-1 focus:ring-brand outline-none ${errors.password ? "border-red-500" : "border-gray-300"
                    }`}
                  placeholder="Минимум 6 символов"
                />
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Роль
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-brand outline-none"
                >
                  <option value="Вторичный бухгалтер">
                    Вторичный бухгалтер
                  </option>
                  <option value="Главный бухгалтер">Главный бухгалтер</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 text-sm font-medium text-white bg-brand rounded-md hover:bg-brand/90 transition disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Создать
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Accountant;
