import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTransactionHistory } from "@/services/transaction.service";
import type { Transaction } from "@/services/transaction.service";
import { ArrowDownLeft, ArrowUpRight, RefreshCw } from "lucide-react";

const TransactionHistory: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"ALL" | "CREDIT" | "DEBIT">("ALL");

  const fetchTransactions = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTransactionHistory({
        type: filter === "ALL" ? undefined : filter,
        limit: 50,
      });
      setTransactions(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filter]);

  const formatAmount = (amount: number) => {
    return (amount / 100).toFixed(2);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return <Badge variant="success">Success</Badge>;
      case "PENDING":
        return <Badge variant="warning">Pending</Badge>;
      case "FAILED":
        return <Badge variant="destructive">Failed</Badge>;
      case "REVERSED":
        return <Badge variant="secondary">Reversed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>Your recent transactions</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={fetchTransactions}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>

        <div className="flex gap-2 mt-4">
          <Button
            variant={filter === "ALL" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("ALL")}
          >
            All
          </Button>
          <Button
            variant={filter === "CREDIT" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("CREDIT")}
          >
            Received
          </Button>
          <Button
            variant={filter === "DEBIT" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("DEBIT")}
          >
            Sent
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {loading && (
          <p className="text-center text-muted-foreground">
            Loading transactions...
          </p>
        )}

        {error && <p className="text-center text-red-500">{error}</p>}

        {!loading && !error && transactions.length === 0 && (
          <p className="text-center text-muted-foreground">
            No transactions found
          </p>
        )}

        {!loading && !error && transactions.length > 0 && (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-full ${
                      transaction.type === "CREDIT"
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {transaction.type === "CREDIT" ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>

                  <div>
                    <p className="font-medium">
                      {transaction.type === "CREDIT" ? "Received from" : "Sent to"}{" "}
                      {transaction.type === "CREDIT"
                        ? transaction.fromUser?.fullName || "Unknown"
                        : transaction.toUser?.fullName || "Unknown"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(transaction.createdAt)}
                    </p>
                    {transaction.note && (
                      <p className="text-sm text-muted-foreground italic">
                        {transaction.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      transaction.type === "CREDIT"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {transaction.type === "CREDIT" ? "+" : "-"}₹
                    {formatAmount(transaction.amount)}
                  </p>
                  {getStatusBadge(transaction.status)}
                  <p className="text-xs text-muted-foreground mt-1">
                    Ref: {transaction.referenceId.slice(-8)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TransactionHistory;
