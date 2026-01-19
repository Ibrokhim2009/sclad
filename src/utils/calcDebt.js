export const calculateDebtFromDashboard = (
  periods = [],
  monthlyCostRub = 0,
  todayDate = new Date()
) => {
  if (!periods.length) {
    return {
      debt_rub: 0,
      advance_rub: 0,
      balance_rub: 0,
    };
  }

  const today = new Date(todayDate);
  today.setHours(0, 0, 0, 0);

  let globalAdvance = 0;
  let totalDebt = 0;

  for (const p of periods) {
    const start = new Date(p.period_start);
    const end = new Date(p.period_end);

    const days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;

    const dueFull = p.amount_due_rub ?? monthlyCostRub ?? 0;
    const paid = p.amount_paid_rub ?? 0;

    const dailyRate = dueFull / days;
    let runningBalance = paid + globalAdvance;

    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);

      if (d > today) break;

      runningBalance -= dailyRate;
    }

    if (runningBalance < 0) {
      totalDebt += Math.abs(runningBalance);
      globalAdvance = 0;
    } else {
      globalAdvance = runningBalance;
    }
  }

  return {
    debt_rub: Number(totalDebt.toFixed(2)),
    advance_rub: Number(globalAdvance.toFixed(2)),
    balance_rub: Number((globalAdvance - totalDebt).toFixed(2)),
  };
};
