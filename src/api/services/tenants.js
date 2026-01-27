import { callRPC } from "../rpcClient.js";

export const TenantApi = {
  list_tenants: async (params) => {
    return await callRPC("accountant_list_tenants", params);
  },
  create_tenant: async (params) => {
    return await callRPC("create_tenant", params);
  },
  update_tenant: async (params) => {
    return await callRPC("update_tenant", params);
  },
  delete_tenant: async (params) => {
    return await callRPC("delete_tenant", params);
  },
  my_warehouses: async (params) => {
    return await callRPC("my_warehouses", params);
  },
  tenant_dashboard: async (params) => {
    return await callRPC("tenant_dashboard", params);
  },
  tenant_payment_history: async (params) => {
    return await callRPC("my_payment_history", params);
  },
  tenant_notifications: async (params) => {
    return await callRPC("my_notifications", params);
  },
  update_payment_plan: async (params) => {
    return await callRPC("set_tenant_payment_plan", params);
  }
};
