import React, { useState, useEffect } from "react";
import { TenantApi } from "../../api/services/tenants";
import { X, Save, Eye, EyeOff, User, Phone, Lock, AlertTriangle, Clock } from "lucide-react";

export default function EditTenantModal({ tenant, isOpen, onClose, onSuccess }) {
    const isCreateMode = !tenant;

    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("+998");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen) {
            if (tenant) {
                setFullName(tenant.full_name || "");
                setPhone(tenant.phone || "+998");
                setPassword(""); // Don't show existing password
            } else {
                setFullName("");
                setPhone("+998");
                setPassword("");
            }
            setError(null);
            setShowPassword(false);
        }
    }, [tenant, isOpen]);

    const handleChange = (input) => {
        let val = input;
        // Simple Uzbekistan phone format enforcement
        if (val.length < 4) val = "+998";
        if (!val.startsWith("+998")) {
            const numbers = val.replace(/\D/g, "");
            val = "+998" + numbers.substring(0, 9);
        }
        setPhone(val);
    }


    const handleSubmit = async () => {
        setLoading(true);
        setError(null);

        // Validation
        if (!fullName.trim() || !phone.trim()) {
            setError("Заполните ФИО и телефон");
            setLoading(false);
            return;
        }
        if (phone.length !== 13) {
            setError("Неверный формат телефона (+998...)");
            setLoading(false);
            return;
        }
        if (isCreateMode && !password) {
            setError("Укажите пароль при создании");
            setLoading(false);
            return;
        }

        const params = {
            full_name: fullName,
            phone: phone,
        };

        if (password) {
            params.password = password;
        }

        if (!isCreateMode) {
            params.tenant_id = tenant.tenant_id || tenant.id || tenant.user_id; // Try to resolve best ID
        }


        try {
            let res;
            if (isCreateMode) {
                res = await TenantApi.create_tenant(params);
            } else {
                res = await TenantApi.update_tenant(params);
            }

            if (res.status === true || res.success) {
                onSuccess?.();
                onClose();
            } else {
                setError(res.error || res.message || "Ошибка");
            }
        } catch (err) {
            console.error(err);
            setError("Ошибка соединения с сервером");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl max-w-lg w-full overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900">
                        {isCreateMode ? "Новый арендатор" : "Редактировать арендатора"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-md transition"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    {error && (
                        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                <User className="w-4 h-4 text-gray-400" />
                                ФИО
                            </label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none transition"
                                placeholder="Иванов Иван"
                            />
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                <Phone className="w-4 h-4 text-gray-400" />
                                Телефон
                            </label>
                            <input
                                type="text"
                                value={phone}
                                onChange={(e) => handleChange(e.target.value)}
                                maxLength={13}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none transition font-mono"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                <Lock className="w-4 h-4 text-gray-400" />
                                {isCreateMode ? "Пароль" : "Новый пароль (необязательно)"}
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none transition pr-10"
                                    placeholder="******"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 p-5 border-t border-gray-200 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition text-sm font-medium"
                    >
                        Отмена
                    </button>

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-4 py-2 bg-brand text-white rounded-md hover:bg-brand/90 transition text-sm font-medium disabled:opacity-70 flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        {loading ? "Сохранение..." : (isCreateMode ? "Создать" : "Сохранить")}
                    </button>
                </div>
            </div>
        </div>
    );
}
