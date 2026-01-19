// src/pages/tenant/TenantWarehouses.jsx
import React, { useContext } from "react";
import { Context } from "../../App";
import {
    Building2,
    Tag
} from "lucide-react";
import Sidebar from "../../components/Sidebar";

export default function TenantWarehouses() {
    const { tenantWarehouses } = useContext(Context);
    const data = tenantWarehouses?.warehouses ? tenantWarehouses : (tenantWarehouses?.data || {});
    const warehouses = data.warehouses || [];

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight italic">Мои склады</h1>

            {warehouses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {warehouses.map((w, idx) => (
                        <div key={idx} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
                            {/* Decorative Background Icon */}
                            <div className="absolute right-0 top-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-125 transition-transform duration-700 -rotate-12 translate-x-8 -translate-y-8">
                                <Building2 size={240} />
                            </div>

                            <div className="relative z-10">
                                <div className="flex items-start justify-between mb-8">
                                    <div className="flex items-center gap-5">
                                        <div className="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg shadow-gray-900/10 group-hover:bg-brand transition-colors duration-300">
                                            {w.warehouse_number}
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1.5">Общая площадь</p>
                                            <div className="flex items-center gap-2">
                                                <Tag className="w-4 h-4 text-brand" />
                                                <span className="text-xl font-black text-gray-900">{w.area_sqm} м²</span>
                                            </div>
                                        </div>
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${w.discount_percent > 0
                                            ? 'bg-red-50 text-red-600 border-red-100'
                                            : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                        }`}>
                                        {w.discount_percent > 0 ? `-${w.discount_percent}% скидка` : 'Активен'}
                                    </span>
                                </div>

                                <div className="space-y-6 pt-6 border-t border-gray-100/80">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-2">Месячная плата</p>
                                            <p className="text-2xl font-black text-gray-900 tabular-nums">
                                                {Number(w.monthly_cost_rub).toLocaleString()} <span className="text-sm font-medium text-gray-400">сум/мес</span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-gray-50 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 bg-emerald-400 rounded-full shadow-sm" />
                                            <p className="text-xs text-gray-500 font-bold uppercase tracking-tighter">Начало аренды</p>
                                        </div>
                                        <p className="text-sm font-black text-gray-900">{w.start_date}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-[3rem] border border-dashed border-gray-200 p-24 text-center flex flex-col items-center">
                    <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mb-8 relative">
                        <Building2 size={64} className="text-gray-100" strokeWidth={1} />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Building2 size={48} className="text-gray-200" strokeWidth={1.5} />
                        </div>
                    </div>
                    <p className="font-black text-3xl text-gray-900 tracking-tight mb-3">Склады не найдены</p>
                    <p className="text-gray-400 font-medium max-w-[280px] leading-relaxed">
                        На данный момент у вас нет активных арендованных складских помещений
                    </p>
                </div>
            )}
        </div>
    );
}
