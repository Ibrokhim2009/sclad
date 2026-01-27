import { callRPC } from "../rpcClient.js";


export const AccauntantApi = {
    accountant_main_dashboard: async (params) => {
        return await callRPC("accountant_main_dashboard", params)
    },
    add_company_expense: async (params) => {
        return await callRPC("add_company_expense", params)
    },
    edit_company_expense: async (params) => {
        return await callRPC("edit_company_expense", params)
    },
    delete_company_expense: async (params) => {
        return await callRPC("delete_company_expense", params)
    },
    wipe_tenant_history: async (params) => {
        return await callRPC("wipe_tenant_history", params)
    }
}