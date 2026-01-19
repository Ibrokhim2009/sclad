import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Eye,
  EyeOff,
  Loader2,
  User,
  Phone,
  Lock,
  AlertCircle,
} from "lucide-react";
import { TenantApi } from "../../api/services/tenants";

export default function TenantForm({ onBack }) {
  const { id: tenantId } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(tenantId);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [showPassword, setShowPassword] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "+998",
    password: "",
  });

  // Загрузка данных при редактировании
  useEffect(() => {
    if (isEditMode) {
      loadTenant();
    }
  }, [tenantId]);

  const loadTenant = async () => {
    setFetching(true);
    try {
      // const data = await TenantApi.get_tenant(tenantId);

      // Симуляция данных (без email)
      await new Promise((r) => setTimeout(r, 800));
      setFormData({
        full_name: "Анна Сидорова",
        phone: "+998901234568",
        password: "",
      });
    } catch (err) {
      alert("Ошибка загрузки данных арендатора");
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    let formattedValue = value;

    // Форматирование телефона только для Узбекистана
    if (name === "phone") {
      let digits = value.replace(/\D/g, "");
      if (digits.startsWith("998")) digits = digits.slice(3);
      if (digits.length > 9) digits = digits.slice(0, 9);
      formattedValue = "+998" + digits;
    }

    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const err = {};

    if (!formData.full_name.trim()) {
      err.full_name = "Введите ФИО";
    }

    if (!formData.phone || formData.phone.length !== 13) {
      err.phone = "Номер должен быть в формате +998XXXXXXXXX";
    }

    // Пароль обязателен только при создании или если явно меняем
    const needPassword = !isEditMode || changePassword;
    if (needPassword && !formData.password.trim()) {
      err.password = "Введите пароль";
    }
    if (
      needPassword &&
      formData.password.length > 0 &&
      formData.password.length < 6
    ) {
      err.password = "Пароль должен содержать минимум 6 символов";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        full_name: formData.full_name.trim(),
        phone: formData.phone,
      };

      // Добавляем id только если это обновление и бэкенд требует его в теле
      if (isEditMode) {
        payload.id = Number(tenantId); // если нужно — убери эту строку
      }

      // Добавляем пароль только при создании или при явной смене
      if (!isEditMode || changePassword) {
        payload.password = formData.password;
      }

      if (isEditMode) {
        console.log("Обновление арендатора:", payload);
        await TenantApi.update_tenant(Number(tenantId), payload);
      } else {
        console.log("Создание арендатора:", payload);
        await TenantApi.create_tenant(payload);
      }

      // Симуляция задержки
      await new Promise((r) => setTimeout(r, 1000));

      alert(
        isEditMode ? "Арендатор успешно обновлён!" : "Арендатор успешно создан!"
      );

      if (onBack) onBack();
      else navigate(-1);
    } catch (err) {
      console.error(err);
      alert("Произошла ошибка. Попробуйте позже.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-brand mx-auto mb-4" />
          <p className="text-lg text-gray-600">Загрузка данных...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={onBack || (() => navigate(-1))}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Назад
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditMode ? "Редактирование арендатора" : "Новый арендатор"}
        </h1>
        <p className="text-gray-600 mb-8">
          {isEditMode
            ? "Измените данные арендатора. Пароль меняется только при необходимости."
            : "Заполните форму для добавления нового арендатора"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
            {/* ФИО */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4" />
                ФИО <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Иванов Иван Иванович"
                className={`w-full px-4 py-3 rounded-lg border transition ${
                  errors.full_name
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-300 focus:border-brand"
                } focus:ring-2 focus:ring-brand/20 outline-none`}
              />
              {errors.full_name && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.full_name}
                </p>
              )}
            </div>

            {/* Телефон */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4" />
                Телефон <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+998 XX XXX XX XX"
                className={`w-full px-4 py-3 rounded-lg border font-mono transition ${
                  errors.phone
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-300 focus:border-brand"
                } focus:ring-2 focus:ring-brand/20 outline-none`}
              />
              {errors.phone && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Пароль */}
            {isEditMode ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Lock className="w-4 h-4" />
                    Пароль
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setChangePassword(!changePassword);
                      if (!changePassword) {
                        setFormData((p) => ({ ...p, password: "" }));
                      }
                    }}
                    className={`text-sm font-medium transition-colors ${
                      changePassword
                        ? "text-brand"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {changePassword ? "Отменить смену" : "Изменить пароль"}
                  </button>
                </div>

                {changePassword && (
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Новый пароль (мин. 6 символов)"
                      className={`w-full px-4 py-3 pr-12 rounded-lg border transition ${
                        errors.password
                          ? "border-red-500"
                          : "border-gray-300 focus:border-brand"
                      } focus:ring-2 focus:ring-brand/20 outline-none`}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-brand"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                    {errors.password && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {errors.password}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Lock className="w-4 h-4" />
                  Пароль <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Минимум 6 символов"
                    className={`w-full px-4 py-3 pr-12 rounded-lg border transition ${
                      errors.password
                        ? "border-red-500"
                        : "border-gray-300 focus:border-brand"
                    } focus:ring-2 focus:ring-brand/20 outline-none`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-brand"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.password}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Кнопки */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              type="button"
              onClick={onBack || (() => navigate(-1))}
              className="flex-1 px-6 py-3.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-medium"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3.5 bg-brand text-white rounded-xl hover:bg-brand/90 transition font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {isEditMode ? "Сохранить" : "Создать арендатора"}
                </>
              )}
            </button>
          </div>
        </form>

        {isEditMode && !changePassword && (
          <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-5">
            <p className="text-sm text-amber-800">
              <strong>Напоминание:</strong> Пароль не будет изменён, если не
              нажать «Изменить пароль».
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
