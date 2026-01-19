// src/pages/tenant/TenantNotifications.jsx
import React, { useContext } from "react";
import { Context } from "../../App";
import {
    Bell,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";

export default function TenantNotifications() {
    const { tenantNotifications } = useContext(Context);
    const data = tenantNotifications?.notifications ? tenantNotifications : (tenantNotifications?.data || {});
    const notifications = data.notifications || [];

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight italic">Уведомления</h1>
                {notifications.length > 0 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-widest rounded-full border border-gray-200">
                        Всего: {notifications.length}
                    </span>
                )}
            </div>

            {notifications.length > 0 ? (
                <div className="space-y-4">
                    {notifications.map((n, idx) => (
                        <div
                            key={idx}
                            className={`group relative bg-white p-6 rounded-[2rem] border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${!n.is_read ? 'border-brand/30 bg-brand/5 shadow-brand/5' : 'border-gray-100 shadow-sm'
                                }`}
                        >
                            <div className="flex items-start gap-5">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border ${!n.is_read ? 'bg-brand text-white border-brand' : 'bg-gray-50 text-gray-400 border-gray-100'
                                    }`}>
                                    <Bell className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-black text-gray-900 text-lg leading-tight group-hover:text-brand transition-colors">
                                            {n.title || "Уведомление"}
                                        </h3>
                                        {!n.is_read && (
                                            <span className="w-2 h-2 bg-brand rounded-full animate-ping" />
                                        )}
                                    </div>
                                    <p className="text-gray-600 font-medium leading-relaxed mb-4">
                                        {n.message}
                                    </p>
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                        <span className="w-1.5 h-1.5 bg-gray-200 rounded-full" />
                                        {n.created_at}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-[3rem] border border-dashed border-gray-200 p-20 text-center flex flex-col items-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6 relative">
                        <Bell className="w-12 h-12 text-gray-200" />
                        <div className="absolute top-0 right-0 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm">
                            <span className="w-2 h-2 bg-gray-300 rounded-full" />
                        </div>
                    </div>
                    <p className="font-black text-2xl text-gray-900 tracking-tight mb-2">Здесь пока пусто</p>
                    <p className="text-gray-400 font-medium max-w-[240px]">
                        Мы отправим вам уведомление, как только произойдет что-то важное
                    </p>
                </div>
            )}
        </div>
    );
}
