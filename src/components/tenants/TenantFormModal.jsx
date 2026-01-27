// src/components/tenants/TenantFormModal.jsx
import React, { useState, useEffect } from "react";
import { X, Eye, EyeOff } from "lucide-react";

export default function TenantFormModal({ tenant, onClose, onSave }) {
    const [formData, setFormData] = useState({
        password: "",
        full_name: "",
        phone: "",
    });

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (tenant) {
            setFormData({
                password: "", // Пароль не предзаполняем при редактировании
                full_name: tenant.full_name || "",
                phone: tenant.phone || "",
            });
        } else {
            setFormData({
                password: "",
                full_name: "",
                phone: "",
            });
        }
    }, [tenant]);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Use full_name as username if creating a new tenant (or if editing and we want to sync them, but typically username is immutable on edit unless specified. 
        // Here we assume the requirement "instead of login should go FIO" means we send FIO value as username)
        const payload = {
            ...formData,
        };

        // If creating (no tenant prop) or explicit requirement, we map full_name to username.
        // User asked: "remove login field and instead of login should go FIO but with the key of login"
        // This implies for the 'username' key in the API payload, we should use the value from 'full_name'.

        if (!tenant) {
            // For new tenant, username is required. We use full_name.
            payload.username = formData.full_name;
        } else {
            // For editing, we usually don't change username unless backend supports it.
            // If the user wants to update username to match FIO on edit too:
            payload.username = formData.full_name;
        }

        onSave(payload);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-200/50">
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
                    <h2 className="text-lg font-bold text-gray-900 tracking-tight">
                        {tenant ? "Редактировать арендатора" : "Новый арендатор"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">

                    {/* ФИО */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-0.5">
                            ФИО
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.full_name}
                            onChange={(e) =>
                                setFormData({ ...formData, full_name: e.target.value })
                            }
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white outline-none transition-all font-medium placeholder:text-gray-300"
                            placeholder="Иванов Иван Иванович"
                        />
                    </div>

                    {/* Телефон */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-0.5">
                            Телефон
                        </label>
                        <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={(e) =>
                                setFormData({ ...formData, phone: e.target.value })
                            }
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white outline-none transition-all font-medium placeholder:text-gray-300"
                            placeholder="998901234567"
                        />
                    </div>

                    {/* Пароль */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-0.5">
                            Пароль {tenant && "(оставьте пустым, если не меняете)"}
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required={!tenant}
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({ ...formData, password: e.target.value })
                                }
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white outline-none transition-all font-medium placeholder:text-gray-300 pr-10"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                {showPassword ? (
                                    <EyeOff className="w-5 h-5" />
                                ) : (
                                    <Eye className="w-5 h-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-5 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition shadow-sm"
                        >
                            Отмена
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-5 py-3 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary/90 transition shadow-md shadow-primary/25"
                        >
                            Сохранить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
