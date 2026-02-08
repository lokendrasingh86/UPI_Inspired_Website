import apiClient from "@/lib/api";

export interface WalletBalance {
  balance: number;
  status: string;
  hasPin?: boolean;
}

export interface PaymentRequest {
  payeeUpiId: string;
  amount: number;
  pin: string;
  note?: string;
}

export interface AddMoneyRequest {
  amount: number;
  note?: string;
}

export const getWalletBalance = async (): Promise<WalletBalance> => {
  const response = await apiClient.get("/api/wallet/balance");
  return response.data.data;
};

export const addMoneyToWallet = async (
  data: AddMoneyRequest
): Promise<void> => {
  await apiClient.post("/api/wallet/add-money", data);
};

export const payUsingUpi = async (data: PaymentRequest): Promise<any> => {
  const response = await apiClient.post("/api/wallet/pay", data);
  return response.data.data;
};

export const setWalletPin = async (data: { pin: string }): Promise<void> => {
  await apiClient.post("/api/wallet/set-pin", data);
};

export interface CreditRequest {
  id: string;
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  note?: string;
  rejectionReason?: string;
  createdAt: string;
  approvedAt?: string;
  user?: {
    id: string;
    fullName: string;
    phone: string;
  };
}

export const getMyCreditRequests = async (): Promise<CreditRequest[]> => {
  const response = await apiClient.get("/api/wallet/credit-requests");
  return response.data.data;
};

export const getPendingCreditRequests = async (): Promise<CreditRequest[]> => {
  const response = await apiClient.get("/api/bank/credit-requests");
  return response.data.data;
};

export const approveCreditRequest = async (requestId: string): Promise<void> => {
  await apiClient.post("/api/bank/approve-request", { requestId });
};

export const rejectCreditRequest = async (requestId: string, reason?: string): Promise<void> => {
  await apiClient.post("/api/bank/reject-request", { requestId, reason });
};
