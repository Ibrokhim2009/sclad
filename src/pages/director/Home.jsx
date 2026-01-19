// src/pages/director/Home.jsx
import React, { useContext, useMemo } from "react";
import { Context } from "../../App";
import {
    Building2,
    TrendingUp,
    Wallet,
    ArrowUp,
    ArrowDown,
    Users,
    CreditCard,
    Target,
    BarChart3,
    Calendar,
} from "lucide-react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

const monthNames = [
    "Янв", "Фев", "Мар", "Апр", "Май", "Июн",
    "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек",
];

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

const formatRub = (num) => {
    if (num === undefined || num === null) return "0 сум";
    if (Math.abs(num) >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + " млрд сум";
    if (Math.abs(num) >= 1_000_000) return (num / 1_000_000).toFixed(1) + " млн сум";
    if (Math.abs(num) >= 1_000) return (num / 1_000).toFixed(0) + " тыс сум";
    return num.toLocaleString("ru-RU") + " сум";
};

const formatRubFull = (num) => {
    if (num === undefined || num === null) return "0 сум";
    return new Intl.NumberFormat("uz-UZ", {
        style: "currency",
        currency: "UZS",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num).replace('UZS', 'сум');
};

export default function DirectorDashboard() {
    const { warehouses = [], payments = [] } = useContext(Context);

    // --- Statistics Calculation ---
    const stats = useMemo(() => {
        const rented = warehouses.filter((w) => w.status === "Арендован").length;
        const free = warehouses.filter((w) => w.status === "Свободен").length;
        const occupancyRate = warehouses.length > 0 ? (rented / warehouses.length) * 100 : 0;

        const monthlyIncome = warehouses
            .filter((w) => w.status === "Арендован")
            .reduce((sum, w) => sum + (Number(w.price_per_month_rub) || 0), 0);

        return {
            totalWarehouses: warehouses.length,
            rented,
            free,
            occupancyRate,
            monthlyIncome,
            grandTotalRub: payments?.grand_total_rub || 0,
        };
    }, [warehouses, payments]);

    // --- Financial Summary Calculation ---
    const financialSummary = useMemo(() => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const currentMonthStr = `${currentYear}-${String(currentMonth).padStart(2, "0")}`;

        const prevDate = new Date(currentYear, currentMonth - 2, 1);
        const prevMonth = prevDate.getMonth() + 1;

        const accruedCurrentMonth = warehouses
            .filter((w) => w.status === "Арендован")
            .reduce((sum, w) => sum + (Number(w.price_per_month_rub) || 0), 0);

        let paidCurrentMonth = 0;

        payments?.tenants?.forEach((tenant) => {
            tenant.payments?.forEach((p) => {
                const date = p.created_at || p.date;
                if (!date) return;
                const paymentMonth = date.slice(0, 7);
                if (paymentMonth === currentMonthStr) {
                    const amount = Number(p.amount_rub) || 0;
                    paidCurrentMonth += amount;
                }
            });
        });

        const currentTotalDebt = warehouses
            .filter((w) => Number(w.balance_rub) < 0)
            .reduce((sum, w) => sum + Math.abs(Number(w.balance_rub) || 0), 0);

        // Simplified model
        const debtAtStart = Math.max(0, currentTotalDebt + paidCurrentMonth - accruedCurrentMonth);
        const totalDue = debtAtStart + accruedCurrentMonth;
        const remainingDebt = currentTotalDebt;

        return {
            prevMonthName: monthNames[prevMonth - 1],
            currentMonthName: monthNames[currentMonth - 1],
            debtAtStart,
            accruedCurrentMonth,
            totalDue,
            paidCurrentMonth,
            remainingDebt,
        };
    }, [warehouses, payments]);

    // --- Chart Data ---
    const monthlyData = useMemo(() => {
        const map = {};
        payments?.tenants?.forEach((tenant) => {
            tenant.payments?.forEach((p) => {
                const date = p.created_at || p.date;
                if (!date) return;
                const monthKey = date.slice(0, 7);
                map[monthKey] = (map[monthKey] || 0) + (Number(p.amount_rub) || 0);
            });
        });

        return Object.entries(map)
            .map(([month, amount]) => ({
                month: new Date(month + "-01").toLocaleDateString("ru-RU", { month: "short" }),
                fullDate: month,
                income: Math.round(amount),
            }))
            .sort((a, b) => a.fullDate.localeCompare(b.fullDate))
            .slice(-6); // Last 6 months
    }, [payments]);

    const {
        currentMonthName,
        debtAtStart,
        accruedCurrentMonth,
        totalDue,
        paidCurrentMonth,
        remainingDebt,
    } = financialSummary;

    // --- Render Helpers ---
    const StatCard = ({ icon: Icon, label, value, subValue, trend, colorClass }) => (
        <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-start justify-between hover:shadow-lg transition-shadow duration-300">
            <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</p>
                <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 font-mono tracking-tight">{value}</h3>
                </div>
                {subValue && <p className="text-sm text-gray-500 font-medium">{subValue}</p>}
            </div>
            <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10`}>
                <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 space-y-8 bg-gray-50/50">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Heder */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Панель управления</h1>
                        <p className="text-gray-500 mt-1 font-medium flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {formatDate(new Date())}
                        </p>
                    </div>
                </div>

                {/* Top Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        icon={Building2}
                        label="Склады"
                        value={stats.totalWarehouses}
                        subValue={`${stats.rented} занято / ${stats.free} свободно`}
                        colorClass="bg-blue-600 text-blue-600"
                    />
                    <StatCard
                        icon={Target}
                        label="Заполняемость"
                        value={`${stats.occupancyRate.toFixed(0)}%`}
                        subValue="Целевой показатель: 90%"
                        colorClass="bg-indigo-600 text-indigo-600"
                    />
                    <StatCard
                        icon={Users}
                        label="Активные клиенты"
                        value={payments?.tenants?.length || 0}
                        subValue="+2 за последний месяц"
                        colorClass="bg-purple-600 text-purple-600"
                    />
                    <StatCard
                        icon={TrendingUp}
                        label="Ожидаемый доход"
                        value={formatRub(stats.monthlyIncome)}
                        subValue="Ежемесячный платеж"
                        colorClass="bg-emerald-600 text-emerald-600"
                    />
                </div>

                {/* Dashboard Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Financial Overview (2 cols) */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Monthly Finance Cards */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between">
                                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <Wallet className="w-5 h-5 text-gray-500" />
                                    Финансы: {currentMonthName}
                                </h2>
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-white border border-gray-200 px-2 py-1 rounded-md">LIVE</span>
                            </div>

                            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                                {/* Начислено */}
                                <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 transition-colors hover:bg-blue-50 group">
                                    <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider mb-2">
                                        <ArrowUp className="w-4 h-4" /> Начислено
                                    </div>
                                    <div className="text-2xl font-black text-gray-900 tabular-nums" title={formatRubFull(accruedCurrentMonth)}>
                                        {formatRub(accruedCurrentMonth)}
                                    </div>
                                </div>

                                {/* Оплачено */}
                                <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 transition-colors hover:bg-emerald-50 group">
                                    <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider mb-2">
                                        <ArrowDown className="w-4 h-4" /> Оплачено
                                    </div>
                                    <div className="text-2xl font-black text-gray-900 tabular-nums" title={formatRubFull(paidCurrentMonth)}>
                                        {formatRub(paidCurrentMonth)}
                                    </div>
                                    <div className="mt-2 w-full bg-emerald-200/50 h-1.5 rounded-full overflow-hidden">
                                        <div
                                            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                            style={{ width: `${totalDue > 0 ? Math.min((paidCurrentMonth / totalDue) * 100, 100) : 0}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Текущий долг */}
                                <div className="p-4 rounded-xl bg-red-50/50 border border-red-100 transition-colors hover:bg-red-50 relative overflow-hidden group">
                                    <div className="flex items-center gap-2 text-red-700 font-bold text-xs uppercase tracking-wider mb-2">
                                        <Target className="w-4 h-4" /> Долг (Общий)
                                    </div>
                                    <div className="text-2xl font-black text-red-600 tabular-nums" title={formatRubFull(remainingDebt)}>
                                        {formatRub(remainingDebt)}
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-sm">
                                <span className="text-gray-500 font-medium">Остаток с прошлого месяца:</span>
                                <span className="font-mono font-bold text-gray-900" title={formatRubFull(debtAtStart)}>{formatRub(debtAtStart)}</span>
                            </div>
                        </div>

                        {/* Revenue Chart */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-bold text-gray-900">Динамика поступлений</h2>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                                        <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Выручка
                                    </div>
                                </div>
                            </div>

                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis
                                            dataKey="month"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                                            tickFormatter={(val) => `${val / 1000}к`}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#fff',
                                                borderRadius: '12px',
                                                border: '1px solid #e2e8f0',
                                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                            }}
                                            itemStyle={{ color: '#1e293b', fontWeight: 600 }}
                                            formatter={(value) => [formatRubFull(value), "Выручка"]}
                                            cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="income"
                                            stroke="var(--primary)"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorIncome)"
                                            activeDot={{ r: 6, strokeWidth: 0 }}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                    </div>

                    {/* Right Column: Mini Tables / Lists (1 col) */}
                    <div className="space-y-8">

                        {/* Summary Card */}
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <Wallet size={120} />
                            </div>
                            <div className="relative z-10">
                                <p className="text-gray-400 font-medium mb-1 text-sm uppercase tracking-wider">Итого к оплате за месяц</p>
                                <h3 className="text-4xl font-black tracking-tight mb-6" title={formatRubFull(totalDue)}>{formatRub(totalDue)}</h3>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm border-b border-white/10 pb-2">
                                        <span className="text-gray-400">Собрано</span>
                                        <span className="font-bold text-emerald-400">{totalDue > 0 ? ((paidCurrentMonth / totalDue) * 100).toFixed(1) : 0}%</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm pt-1">
                                        <span className="text-gray-400">Осталось собрать</span>
                                        <span className="font-bold text-white">{formatRub(Math.max(0, totalDue - paidCurrentMonth))}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Warehouse Status Mini List */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-gray-500" />
                                Статус по складам
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-blue-600" />
                                        <span className="text-sm font-medium text-gray-600">Арендовано</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-900">{stats.rented}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-gray-300" />
                                        <span className="text-sm font-medium text-gray-600">Свободно</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-900">{stats.free}</span>
                                </div>
                                <div className="pt-3 border-t border-gray-100">
                                    <div className="flex items-center justify-between text-xs text-gray-500">
                                        <span>Всего площадей</span>
                                        <span className="font-medium">- м²</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
}
