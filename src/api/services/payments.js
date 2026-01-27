import { callRPC } from "../rpcClient.js";

export const PaymentsApi = {
  payment_history: async () => {
    return await callRPC("payment_history", {});
  },
  get_all_payments: async () => {
    return await callRPC("get_all_payments", {});
  },
  edit_payment: async (params) => {
    return await callRPC("edit_payment", params);
  },
  delete_payment: async (params) => {
    return await callRPC("delete_payment", params);
  },
  get_archive: async () => {
    return await callRPC("accountant_archived_rentals", {});
  },
  create_monthly_invoice: async (params) => {
    return await callRPC("create_monthly_invoice", params);
  },
  set_tenant_payment_plan: async (params) => {
    return await callRPC("set_tenant_payment_plan", params);
  },
  
};
