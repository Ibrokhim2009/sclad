import React, { useState, useEffect } from "react";
import { WarehousesApi } from "../../api/services/warehouses";
import { X, Save, AlertTriangle, Calculator } from "lucide-react";

export default function EditWarehouseModal({ warehouse, isOpen, onClose, onSuccess }) {
    const isCreateMode = !warehouse;

    const [number, setNumber] = useState("");
    const [areaSqm, setAreaSqm] = useState("");

    // Price state
    const [priceMode, setPriceMode] = useState("total"); // 'total' | 'sqm'
    const [priceTotal, setPriceTotal] = useState("");
    const [priceSqm, setPriceSqm] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [confirmationRequired, setConfirmationRequired] = useState(false);
    const [confirmationMessage, setConfirmationMessage] = useState("");

    useEffect(() => {
        if (isOpen) {
            if (warehouse) {
                setNumber(warehouse.number);
                setAreaSqm(warehouse.area_sqm);
                setPriceTotal(Math.round(warehouse.price_per_month_rub)); // Ensure integer
                // Calculate initial sqm price
                if (warehouse.area_sqm > 0) {
                    setPriceSqm(Math.round(warehouse.price_per_month_rub / warehouse.area_sqm));
                } else {
                    setPriceSqm("");
                }
            } else {
                // Create mode reset
                setNumber("");
                setAreaSqm("");
                setPriceTotal("");
                setPriceSqm("");
            }
            setError(null);
            setConfirmationRequired(false);
            setConfirmationMessage("");
            setPriceMode("total");
        }
    }, [warehouse, isOpen]);

    // Recalculate logic when inputs change
    useEffect(() => {
        if (!areaSqm || isNaN(areaSqm) || Number(areaSqm) === 0) return;

        if (priceMode === "total") {
            // User is editing Total Price -> Update Sqm Price
            if (priceTotal && !isNaN(priceTotal)) {
                const calculatedSqm = Number(priceTotal) / Number(areaSqm);
                setPriceSqm(Math.round(calculatedSqm)); // Integer constraint
            } else {
                setPriceSqm("");
            }
        } else {
            // User is editing Sqm Price -> Update Total Price
            if (priceSqm && !isNaN(priceSqm)) {
                const rawTotal = Number(priceSqm) * Number(areaSqm);
                // Round up to nearest 500 sum
                const roundedTotal = Math.ceil(rawTotal / 500) * 500;
                setPriceTotal(roundedTotal);
            } else {
                setPriceTotal("");
            }
        }
    }, [priceTotal, priceSqm, areaSqm, priceMode]);

    const handlePriceChange = (val) => {
        if (priceMode === "total") {
            setPriceTotal(val);
            // Effect will update Sqm
        } else {
            setPriceSqm(val);
            // Effect will update Total
        }
    };

    const handleSubmit = async (forceConfirm = false) => {
        setLoading(true);
        setError(null);

        const params = {
            number: number,
            area_sqm: Number(areaSqm),
            price_per_sqm_cents: Math.round((Number(priceTotal) * 100) / Number(areaSqm)),
        };

        if (warehouse?.id) {
            params.warehouse_id = warehouse.id;
        }

        if (forceConfirm) {
            params.confirm = true;
        }

        try {
            let res;
            if (isCreateMode) {
                res = await WarehousesApi.create_warehouses(params);
            } else {
                res = await WarehousesApi.update_warehouses(params);
            }

            if (res.status === true || res.success) {
                onSuccess?.();
                onClose();
            } else {
                if (res.error === "need_confirmation") {
                    setConfirmationRequired(true);
                    setConfirmationMessage(res.message);
                } else {
                    setError(res.error || res.message || "Ошибка");
                }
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
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4 overflow-y-auto"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl max-w-lg w-full overflow-hidden relative"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900">
                        {isCreateMode ? "Добавить склад" : "Редактировать склад"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-md transition"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">
                    {error && (
                        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    {confirmationRequired && (
                        <div className="bg-amber-50 border border-amber-200 p-4 rounded-md">
                            <div className="flex gap-3">
                                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                                <div className="text-sm text-amber-800">
                                    <p className="font-medium mb-1">Требуется подтверждение</p>
                                    <p>{confirmationMessage}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Номер склада
                            </label>
                            <input
                                type="text"
                                value={number}
                                onChange={(e) => setNumber(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none transition"
                                placeholder="Например: A-101"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Площадь (м²)
                            </label>
                            <input
                                type="number"
                                value={areaSqm}
                                onChange={(e) => setAreaSqm(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none transition"
                                placeholder="50"
                            />
                        </div>

                        {/* Price Section */}
                        <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-4">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                    <Calculator className="w-4 h-4 text-gray-400" />
                                    Стоимость аренды
                                </label>

                                {/* Mode Toggle */}
                                <div className="flex bg-white rounded-md border border-gray-300 p-0.5">
                                    <button
                                        onClick={() => setPriceMode("total")}
                                        className={`px-3 py-1 text-xs font-medium rounded transition ${priceMode === "total"
                                            ? "bg-brand text-white shadow-sm"
                                            : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                    >
                                        За месяц
                                    </button>
                                    <button
                                        onClick={() => setPriceMode("sqm")}
                                        className={`px-3 py-1 text-xs font-medium rounded transition ${priceMode === "sqm"
                                            ? "bg-brand text-white shadow-sm"
                                            : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                    >
                                        За м²
                                    </button>
                                </div>
                            </div>

                            <div className="grid gap-4">
                                {priceMode === "total" ? (
                                    <>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">
                                                Цена за месяц (сум)
                                            </label>
                                            <input
                                                type="number"
                                                value={priceTotal}
                                                onChange={(e) => handlePriceChange(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none font-medium text-gray-900"
                                                placeholder="40000"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">
                                                Авторматический расчет за м²
                                            </label>
                                            <div className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-600 text-sm">
                                                {priceSqm ? `${Number(priceSqm).toLocaleString()} сум` : "---"}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">
                                                Цена за м² (сум)
                                            </label>
                                            <input
                                                type="number"
                                                value={priceSqm}
                                                onChange={(e) => handlePriceChange(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-brand focus:border-brand outline-none font-medium text-gray-900"
                                                placeholder="500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">
                                                Автоматический расчет за месяц
                                            </label>
                                            <div className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-600 text-sm">
                                                {priceTotal ? `${Number(priceTotal).toLocaleString()} сум` : "---"}
                                            </div>
                                        </div>
                                    </>
                                )}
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

                    {confirmationRequired ? (
                        <button
                            onClick={() => handleSubmit(true)}
                            disabled={loading}
                            className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition text-sm font-medium disabled:opacity-70 flex items-center gap-2"
                        >
                            {loading ? "Сохранение..." : "Подтвердить изменение"}
                        </button>
                    ) : (
                        <button
                            onClick={() => handleSubmit(false)}
                            disabled={loading}
                            className="px-4 py-2 bg-brand text-white rounded-md hover:bg-brand/90 transition text-sm font-medium disabled:opacity-70 flex items-center gap-2"
                        >
                            <Save className="w-4 h-4" />
                            {loading ? "Сохранение..." : (isCreateMode ? "Создать" : "Сохранить")}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
