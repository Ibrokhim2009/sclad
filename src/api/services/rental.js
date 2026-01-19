// api/services/rental.js
import { callRPC } from "../rpcClient.js";

export const RentalApi = {
  get_dashboard: async (rental_id) => {
    return await callRPC("get_dashboard", { rental_id });
  },
  record_payment: async (params) => {
    return await callRPC("record_payment", params);
  },
  close_tenant_debts: async (params) => {
    return await callRPC("close_tenant_debts", params);
  },
  create_rental: async (params) => {
    return await callRPC("create_rental", params);
  },
  create_invoice: async (params) => {
    return await callRPC("create_invoice", params);
  },
  terminate_rental: async ({ rental_id, reason, terminate_date }) => {
    return await callRPC("terminate_rental", {
      rental_id,
      reason,
      terminate_date,
    });
  },
  change_tenant: async ({ warehouse_id, tenant_id, start_date }) => {
    return await callRPC("change_tenant", {
      warehouse_id,
      tenant_id,
      start_date,
    });
  },
};
