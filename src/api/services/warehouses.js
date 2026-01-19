import { callRPC } from "../rpcClient.js";

export const WarehousesApi = {
  list_warehouses: async (params) => {
    return await callRPC("accountant_list_warehouses", params);
  },
  create_warehouses: async (params) => {
    return await callRPC("create_warehouse", params);
  },
  update_warehouses: async (params) => {
    return await callRPC("update_warehouse", params);
  },
  delete_warehouse: async (params) => {
    return await callRPC("delete_warehouse", params);
  },
  
};
