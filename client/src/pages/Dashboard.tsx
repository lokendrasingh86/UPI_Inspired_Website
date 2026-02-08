import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getWalletBalance, type WalletBalance } from "@/services/wallet.service";
import PaymentModal from "@/components/PaymentModal";
import AddMoneyModal from "@/components/AddMoneyModal";
import SetPinModal from "@/components/SetPinModal";
import TransactionHistory from "@/components/TransactionHistory";
import CreditRequests from "@/components/CreditRequests";
import { Wallet, Send, Plus, RefreshCw, AlertCircle, History, Clock } from "lucide-react";

const Dashboard: React.FC = () => {
  const { logoutUser, user, refreshUserProfile } = useAuth();
  const [balance, setBalance] = useState<WalletBalance | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [addMoneyModalOpen, setAddMoneyModalOpen] = useState(false);
  const [setPinModalOpen, setSetPinModalOpen] = useState(false);

  const fetchBalance = async () => {
    setLoading(true);
    try {
      const data = await getWalletBalance();
      setBalance(data);
    } catch (error) {
      console.error("Failed to fetch balance:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
    // Fetch user profile to get UPI ID if not already present
    if (user && !user.upiId) {
      refreshUserProfile();
    }
  }, []);

  const formatBalance = (amount: number) => {
    return (amount / 100).toFixed(2);
  };

  const handleTransactionSuccess = () => {
    fetchBalance();
  };

  const handlePinSetSuccess = () => {
    fetchBalance();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.fullName || "User"}
            </p>
          </div>
          <div className="flex gap-2">
            {user?.role === "BANK" && (
              <Button
                onClick={() => window.location.href = "/bank-admin"}
                variant="outline"
              >
                🏦 Bank Admin
              </Button>
            )}
            <Button onClick={logoutUser} variant="outline">
              Logout
            </Button>
          </div>
        </div>

        {balance && !balance.hasPin && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">Transaction PIN Required</h3>
              <p className="text-sm text-amber-800 mt-1">
                You need to set up a transaction PIN before you can send money or make payments.
              </p>
              <Button
                onClick={() => setSetPinModalOpen(true)}
                size="sm"
                className="mt-3 bg-amber-600 hover:bg-amber-700"
              >
                Set PIN Now
              </Button>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card className="col-span-full md:col-span-2">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  <CardTitle>Wallet Balance</CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={fetchBalance}
                  disabled={loading}
                >
                  <RefreshCw
                    className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  />
                </Button>
              </div>
              <CardDescription>Your current balance</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold mb-4">
                ₹{balance ? formatBalance(balance.balance) : "0.00"}
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={() => setAddMoneyModalOpen(true)}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Money
                </Button>
                <Button
                  onClick={() => setPaymentModalOpen(true)}
                  variant="outline"
                  className="flex items-center gap-2"
                  disabled={!balance?.hasPin}
                  title={!balance?.hasPin ? "Set up PIN first" : ""}
                >
                  <Send className="h-4 w-4" />
                  Send Money
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account Info</CardTitle>
              <CardDescription>Your profile details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{user?.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{user?.phone}</p>
              </div>
              {user?.upiId && user.upiId.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground">UPI ID</p>
                  <p className="font-medium text-blue-600">
                    {user.upiId.find(upi => upi.isPrimary)?.upiId || user.upiId[0]?.upiId}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-medium text-green-600">
                  {balance?.status || "Active"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="transactions" className="space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              Transactions
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Credit Requests
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="transactions">
            <TransactionHistory />
          </TabsContent>
          
          <TabsContent value="requests">
            <CreditRequests />
          </TabsContent>
        </Tabs>

        <PaymentModal
          open={paymentModalOpen}
          onOpenChange={setPaymentModalOpen}
          onSuccess={handleTransactionSuccess}
        />

        <AddMoneyModal
          open={addMoneyModalOpen}
          onOpenChange={setAddMoneyModalOpen}
          onSuccess={handleTransactionSuccess}
        />

        <SetPinModal
          open={setPinModalOpen}
          onOpenChange={setSetPinModalOpen}
          onSuccess={handlePinSetSuccess}
        />
      </div>
    </div>
  );
};

export default Dashboard;
