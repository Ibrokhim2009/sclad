// src/pages/director/Home.jsx
import React, { useContext, useState } from "react";
import { Context } from "../../App";
import { CreditCard, Plus, Banknote, X, Edit2, Trash2 } from "lucide-react";
import { AccauntantApi } from "../../api/services/accauntant";

const formatHugeNum = (num) => {
    if (num === undefined || num === null) return "0";
    const abs = Math.abs(num);
    if (abs >= 1_000_000) {
        return (num / 1_000_000).toLocaleString("ru-RU", {
            maximumFractionDigits: 2,
            minimumFractionDigits: 0
        }) + " млн";
    }
    if (abs >= 1_000) {
        return (num / 1_000).toLocaleString("ru-RU", {
            maximumFractionDigits: 1,
            minimumFractionDigits: 0
        }) + " тыс";
    }
    return num.toLocaleString("ru-RU");
};

export default function DirectorDashboard() {
    const { accountantDashboardData = {} } = useContext(Context);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [expenseType, setExpenseType] = useState("cash");

    // Form State
    const [expenseAmount, setExpenseAmount] = useState("");
    const [expenseComment, setExpenseComment] = useState("");
    const [expenseCategory, setExpenseCategory] = useState("Разное");
    const [loading, setLoading] = useState(false);

    // Edit State
    const [editingExpenseId, setEditingExpenseId] = useState(null);

    const data = accountantDashboardData || {};
    const financesCash = data.finances_cash || {};
    const financesCashless = data.finances_cashless || {};
    const prevBalances = data.balances_previous_month || {};
    const currentMonthName = data.month_name || "Месяц";
    const stats = data.stats || {};
    const expensesCash = data.expenses_cash || [];
    const expensesCashless = data.expenses_cashless || [];
    const expensesDaily = data.expenses_daily || [];

    // Role detection
    const userRole = localStorage.getItem("role");
    const isSecondary = userRole === "accountant_secondary";

    // Calculations
    const totalPaid = (financesCash.paid_this_month || 0) + (financesCashless.paid_this_month || 0);
    const totalExpenses = [...expensesCash, ...expensesCashless].reduce((sum, e) => sum + (e.amount_rub || 0), 0);
    const netIncome = totalPaid - totalExpenses;

    const handleSaveExpense = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                amount_rub: expenseAmount,
                comment: expenseComment,
                method: expenseType,
                category_name: expenseCategory
            };

            if (editingExpenseId) {
                await AccauntantApi.edit_company_expense({
                    id: editingExpenseId,
                    ...payload
                });
            } else {
                await AccauntantApi.add_company_expense(payload);
            }

            setIsExpenseModalOpen(false);
            setEditingExpenseId(null);
            setExpenseAmount("");
            setExpenseComment("");
            window.location.reload();
        } catch (err) {
            alert("Ошибка при сохранении расхода");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteExpense = async (id) => {
        if (!window.confirm("Вы уверены, что хотите удалить этот расход?")) return;
        try {
            await AccauntantApi.delete_company_expense({ id });
            window.location.reload();
        } catch (err) {
            alert("Ошибка при удалении");
        }
    };

    const openAddModal = (type) => {
        setEditingExpenseId(null);
        // If secondary, always bank_transfer
        setExpenseType(isSecondary ? "bank_transfer" : (type === "cash" ? "cash" : "bank_transfer"));
        setExpenseAmount("");
        setExpenseComment("");
        setExpenseCategory("Разное");
        setIsExpenseModalOpen(true);
    };

    const openEditModal = (exp) => {
        setEditingExpenseId(exp.id);
        setExpenseType(exp.method || "cash");
        setExpenseAmount(exp.amount_rub);
        setExpenseComment(exp.comment || "");
        setExpenseCategory(exp.category || "Разное");
        setIsExpenseModalOpen(true);
    };

    const FinanceCard = ({ title, finances, type, onAddExpense, expenses }) => {
        const isCash = type === "cash";
        const Icon = isCash ? Banknote : CreditCard;

        // Skip rendering cash card for secondary accountant
        if (isCash && isSecondary) return null;

        // Category Expenses Sum
        const categoryExpensesSum = expenses.reduce((sum, e) => sum + (e.amount_rub || 0), 0);
        const categoryNet = (finances.paid_this_month || 0) - categoryExpensesSum;

        return (
            <div className="bg-white rounded-3xl border border-gray-100 p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Icon size={16} className="text-gray-600" />
                        </div>
                        <h3 className="font-semibold text-gray-900 text-base">{title}</h3>
                    </div>
                    {onAddExpense && (
                        <button
                            onClick={onAddExpense}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 px-3 py-1.5 hover:bg-blue-50 rounded-lg transition"
                        >
                            <Plus size={14} />
                            Добавить расход
                        </button>
                    )}
                </div>

                {/* Main Stats Row */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="space-y-1">
                        <p className="text-xs text-gray-400 uppercase tracking-wide">Начислено (мес)</p>
                        <div>
                            <p className="text-2xl font-bold text-gray-900 leading-tight">
                                {formatHugeNum(finances.accrued_this_month)}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">млн</p>
                        </div>
                        <p className="text-xs text-gray-400">
                            СУМ • Всего: {formatHugeNum(finances.accrued_total)}
                        </p>
                    </div>

                    <div className="space-y-1">
                        <p className="text-xs text-gray-400 uppercase tracking-wide">Долг</p>
                        <div>
                            <p className={`text-2xl font-bold leading-tight ${isCash ? 'text-red-500' : 'text-blue-500'}`}>
                                {formatHugeNum(finances.remaining)}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">млн</p>
                        </div>
                    </div>
                </div>

                {/* Finance Cards Row */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className={`rounded-2xl p-4 ${isCash ? 'bg-teal-50' : 'bg-blue-50'}`}>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">СОБРАНО</p>
                        <p className={`text-xl font-bold ${isCash ? 'text-teal-600' : 'text-blue-600'}`}>
                            {formatHugeNum(finances.paid_this_month)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">млн • сум</p>
                    </div>

                    <div className="bg-slate-900 rounded-2xl p-4">
                        <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">ЧИСТЫЙ ОСТАТОК</p>
                        <p className="text-xl font-bold text-white">
                            {formatHugeNum(categoryNet)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">млн • сум</p>
                    </div>
                </div>

                {/* Expenses Section */}
                <div className="border-t border-gray-100 pt-5">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-medium text-gray-700">Журнал расходов</h4>
                        <span className="text-xs text-gray-400">{expenses.length} записей</span>
                    </div>

                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                        {expenses.length > 0 ? (
                            expenses.map((e, idx) => (
                                <div key={idx} className="bg-gray-50 rounded-xl p-3.5 group border border-transparent hover:border-gray-200 transition-all">
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-red-600 text-base">
                                                -{formatHugeNum(e.amount_rub)}
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-medium uppercase mt-0.5">{e.date}</span>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => openEditModal(e)}
                                                className="p-1.5 hover:bg-white rounded-lg text-gray-400 hover:text-blue-600 transition"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteExpense(e.id)}
                                                className="p-1.5 hover:bg-white rounded-lg text-gray-400 hover:text-red-500 transition"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <span className="text-[10px] bg-white px-2 py-0.5 rounded-md font-bold text-gray-500 border border-gray-100 uppercase tracking-tighter">
                                            {e.category}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 leading-relaxed mb-1 italic">“{e.comment || "..."}”</p>
                                    <p className="text-[10px] text-gray-400 font-medium text-right">— {e.created_by}</p>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-sm text-gray-400">
                                История пуста
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 p-5">
            <div className="max-w-7xl mx-auto space-y-5">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Финансовый мониторинг</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            {currentMonthName} • {new Date().toLocaleDateString('ru-RU')} • Сводный отчет
                        </p>
                    </div>
                </div>

                {/* Global Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl border border-gray-100 p-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Арендаторы</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.total_tenants || 0}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 p-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Помещения</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.warehouses_total || 0}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 p-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Выручка</p>
                        <p className={`text-3xl font-bold ${isSecondary ? 'text-blue-600' : 'text-green-600'}`}>
                            {isSecondary ? formatHugeNum(financesCashless.paid_this_month || 0) : formatHugeNum(totalPaid)}
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 p-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Прибыль</p>
                        <p className="text-3xl font-bold text-blue-600">
                            {isSecondary
                                ? formatHugeNum((financesCashless.paid_this_month || 0) - (expensesCashless.reduce((s, e) => s + (e.amount_rub || 0), 0)))
                                : formatHugeNum(netIncome)}
                        </p>
                    </div>
                </div>

                {/* Daily Expenses Section (NEW) */}
                {expensesDaily.filter(e => !isSecondary || e.method !== 'cash').length > 0 && (
                    <div className="bg-amber-50/50 rounded-3xl border border-amber-100/50 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-amber-800 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                Расходы за сегодня
                            </h3>
                            <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {expensesDaily.filter(e => !isSecondary || e.method !== 'cash').length} записей
                            </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {expensesDaily.filter(e => !isSecondary || e.method !== 'cash').map((e) => (
                                <div key={e.id} className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100 flex flex-col justify-between group h-full">
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-lg font-black text-amber-600">-{formatHugeNum(e.amount_rub)}</span>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => openEditModal(e)} className="p-1.5 text-gray-400 hover:text-blue-500 transition"><Edit2 size={12} /></button>
                                            <button onClick={() => handleDeleteExpense(e.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition"><Trash2 size={12} /></button>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <span className="text-[9px] font-black uppercase text-amber-400 tracking-widest">{e.category}</span>
                                        <p className="text-xs text-gray-600 line-clamp-2 leading-tight">“{e.comment || "..."}”</p>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-amber-50 flex items-center justify-between text-[10px] text-amber-400 font-bold">
                                        <span>{e.method === 'cash' ? 'Наличные' : 'Безнал'}</span>
                                        <span className="truncate max-w-[80px] text-gray-400">{e.created_by}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Previous Balances */}
                <div className={`grid ${isSecondary ? 'grid-cols-1' : 'md:grid-cols-2'} gap-4`}>
                    {!isSecondary && (
                        <div className="bg-white rounded-2xl border border-gray-100 p-6">
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">
                                Наличный остаток месяца
                            </p>
                            <div className="flex items-end justify-between">
                                <div>
                                    <p className="text-4xl font-bold text-gray-900 leading-none">
                                        {formatHugeNum(Math.abs(prevBalances.cash_rub))}
                                    </p>
                                    <p className="text-sm text-gray-400 mt-1.5">СУМ</p>
                                </div>
                                <span className={`text-xs px-3 py-1.5 rounded-lg font-medium ${prevBalances.cash_rub > 0 ? 'bg-rose-50 text-rose-600' : 'bg-sky-50 text-sky-600'
                                    }`}>
                                    {prevBalances.cash_rub > 0 ? "Долг" : "Аванс"}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">
                            Безналичный остаток месяца
                        </p>
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-4xl font-bold text-gray-900 leading-none">
                                    {formatHugeNum(Math.abs(prevBalances.bank_rub))}
                                </p>
                                <p className="text-sm text-gray-400 mt-1.5">СУМ</p>
                            </div>
                            <span className={`text-xs px-3 py-1.5 rounded-lg font-medium ${prevBalances.bank_rub > 0 ? 'bg-rose-50 text-rose-600' : 'bg-sky-50 text-sky-600'
                                }`}>
                                {prevBalances.bank_rub > 0 ? "Долг" : "Аванс"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Finance Cards */}
                <div className={`grid ${isSecondary ? 'grid-cols-1' : 'md:grid-cols-2'} gap-5`}>
                    <FinanceCard
                        title="Оборот наличными"
                        finances={financesCash}
                        type="cash"
                        expenses={expensesCash}
                        onAddExpense={() => openAddModal("cash")}
                    />
                    <FinanceCard
                        title="Безналичный расчет"
                        finances={financesCashless}
                        type="cashless"
                        expenses={expensesCashless}
                        onAddExpense={() => openAddModal("cashless")}
                    />
                </div>

            </div>

            {/* Add/Edit Expense Modal */}
            {isExpenseModalOpen && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50"
                    onClick={() => {
                        setIsExpenseModalOpen(false);
                        setEditingExpenseId(null);
                    }}
                >
                    <div
                        className="bg-white rounded-3xl max-w-lg w-full p-7 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{editingExpenseId ? "Редактировать расход" : "Новый расход"}</h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    {expenseType === 'cash' ? 'Касса' : 'Расчетный счет'}
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setIsExpenseModalOpen(false);
                                    setEditingExpenseId(null);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-xl transition"
                            >
                                <X size={20} className="text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveExpense} className="space-y-5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Тип оплаты</label>
                                <div className="flex gap-3">
                                    {!isSecondary && (
                                        <button
                                            type="button"
                                            onClick={() => setExpenseType("cash")}
                                            className={`flex-1 px-5 py-3 rounded-xl text-sm font-semibold transition ${expenseType === "cash"
                                                ? "bg-gray-900 text-white"
                                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                                }`}
                                        >
                                            Касса
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setExpenseType("bank_transfer")}
                                        className={`flex-1 px-5 py-3 rounded-xl text-sm font-semibold transition ${expenseType === "bank_transfer" || (isSecondary && expenseType === "cash")
                                            ? "bg-gray-900 text-white"
                                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                            }`}
                                    >
                                        Безнал
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Сумма операции</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={expenseAmount}
                                        onChange={(e) => setExpenseAmount(e.target.value)}
                                        className="w-full pl-5 pr-16 py-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gray-900/10 focus:bg-white text-gray-900 font-bold text-lg transition"
                                        placeholder="0"
                                        required
                                    />
                                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">сум</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Категория</label>
                                <select
                                    value={expenseCategory}
                                    onChange={(e) => setExpenseCategory(e.target.value)}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gray-900/10 focus:bg-white text-gray-700 font-semibold appearance-none cursor-pointer"
                                >
                                    <option>Разное</option>
                                    <option>Зарплата</option>
                                    <option>Аренда</option>
                                    <option>Коммунальные</option>
                                    <option>Офис</option>
                                    <option>Налоги</option>
                                    <option>Реклама</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Комментарий</label>
                                <textarea
                                    value={expenseComment}
                                    onChange={(e) => setExpenseComment(e.target.value)}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gray-900/10 focus:bg-white resize-none text-sm text-gray-600 leading-relaxed"
                                    rows="4"
                                    placeholder="Детали платежа..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold text-base hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-900/10"
                            >
                                {loading ? "Обработка..." : (editingExpenseId ? "Сохранить изменения" : "Записать расход")}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}