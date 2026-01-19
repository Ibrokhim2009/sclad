import React, { useState } from "react";
import {
  ArrowLeft,
  Save,
  Loader2,
  Warehouse,
  Ruler,
  DollarSign,
  AlertCircle,
} from "lucide-react";
import { WarehousesApi } from "../../api/services/warehouses";

export default function WarehousesForm({ onBack, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    number: "",
    area_sqm: "",
    price_per_sqm_usd: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let formatted = value;

    if (name === "area_sqm") {
      // Только цифры
      formatted = value.replace(/\D/g, "");
    }

    if (name === "price_per_sqm_usd") {
      formatted = value.replace(/[^0-9.]/g, "");
      const parts = formatted.split(".");
      if (parts.length > 2) {
        formatted = parts[0] + "." + parts.slice(1).join("");
      }
    }

    setFormData((prev) => ({ ...prev, [name]: formatted }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = () => {
    const err = {};

    if (!formData.number.trim()) {
      err.number = "Введите номер склада";
    }

    const area = Number(formData.area_sqm);
    if (!formData.area_sqm || area <= 0) {
      err.area_sqm = "Укажите площадь больше 0";
    }

    const price = parseFloat(formData.price_per_sqm_usd);
    if (!formData.price_per_sqm_usd || isNaN(price) || price <= 0) {
      err.price_per_sqm_usd = "Укажите цену больше 0";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const payload = {
      number: formData.number.trim(),
      area_sqm: Number(formData.area_sqm),
      price_per_sqm_cents: Math.round(
        parseFloat(formData.price_per_sqm_usd) * 100
      ),
    };

    try {
      console.log("Создаём склад:", payload);
      const respoce = await WarehousesApi.create_warehouses(payload);
      console.log(respoce);
      // Симуляция задержки (удали в продакшене)
      // await new Promise((r) => setTimeout(r, 800));

      // Успешно — уведомляем родителя и возвращаемся назад
      onSuccess?.(); // например, для обновления списка складов
      onBack?.(); // надёжный переход на предыдущую страницу/список

      // Если хочешь остаться на форме и очистить поля:
      // setFormData({ number: "", area_sqm: "", price_per_sqm_usd: "" });
    } catch (err) {
      alert("Склад с таким номером уже есть")

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Кнопка назад */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-8 text-sm font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Назад
        </button>

        {/* Заголовок */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Warehouse className="w-10 h-10 text-brand" />
            Новый склад
          </h1>
          <p className="mt-2 text-gray-600">
            Заполните информацию о новом складе
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            {/* Номер склада */}
            <div className="mb-8">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Warehouse className="w-4 h-4" />
                Номер склада <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="number"
                value={formData.number}
                onChange={handleChange}
                placeholder="Например: A-103, Б-12"
                className={`w-full px-4 py-3 rounded-lg border ${
                  errors.number ? "border-red-500" : "border-gray-300"
                } focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition`}
              />
              {errors.number && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.number}
                </p>
              )}
            </div>

            {/* Площадь */}
            <div className="mb-8">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Ruler className="w-4 h-4" />
                Площадь, м² <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                name="area_sqm"
                value={formData.area_sqm}
                onChange={handleChange}
                placeholder="150"
                className={`w-full px-4 py-3 rounded-lg border font-mono text-lg tracking-wider ${
                  errors.area_sqm ? "border-red-500" : "border-gray-300"
                } focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition`}
              />
              {errors.area_sqm && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.area_sqm}
                </p>
              )}
            </div>

            {/* Цена за м² */}
            <div className="mb-8">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                Цена за 1 м² (UZS) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  сум
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  name="price_per_sqm_usd"
                  value={formData.price_per_sqm_usd}
                  onChange={handleChange}
                  placeholder="100.00"
                  className={`w-full pl-12 pr-4 py-3 rounded-lg border font-mono text-lg tracking-wider ${
                    errors.price_per_sqm_usd
                      ? "border-red-500"
                      : "border-gray-300"
                  } focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition`}
                />
              </div>
              {errors.price_per_sqm_usd && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.price_per_sqm_usd}
                </p>
              )}
            </div>
          </div>

          {/* Кнопки действий */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 px-6 py-3.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-medium"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3.5 bg-brand text-white rounded-xl hover:bg-brand-dark disabled:opacity-60 disabled:cursor-not-allowed transition font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Создание...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Создать склад
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
