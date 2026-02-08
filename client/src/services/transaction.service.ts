import apiClient from "@/lib/api";

export interface Transaction {
  id: string;
  type: "CREDIT" | "DEBIT";
  amount: number;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REVERSED";
  note?: string;
  referenceId: string;
  balanceAfter: number;
  createdAt: string;
  fromUser?: {
    id: string;
    fullName: string;
    phone: string;
  };
  toUser?: {
    id: string;
    fullName: string;
    phone: string;
  };
}

export interface TransactionHistoryParams {
  type?: "CREDIT" | "DEBIT";
  limit?: number;
  offset?: number;
}

export interface PassbookResponse {
  transactions: Transaction[];
  limit: number;
  offset: number;
}

export const getTransactionHistory = async (
  params?: TransactionHistoryParams
): Promise<Transaction[]> => {
  const response = await apiClient.get("/transaction/history", { params });
  return response.data.data;
};

export const getTransactionDetails = async (
  referenceId: string
): Promise<Transaction> => {
  const response = await apiClient.get(`/transaction/${referenceId}`);
  return response.data.data;
};

export const getPassbook = async (
  limit: number = 20,
  offset: number = 0
): Promise<PassbookResponse> => {
  const response = await apiClient.get("/transaction/passbook", {
    params: { limit, offset },
  });
  return response.data.data;
};
