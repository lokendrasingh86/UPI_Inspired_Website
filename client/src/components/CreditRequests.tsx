import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getMyCreditRequests, type CreditRequest } from "@/services/wallet.service";
import { Clock, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const CreditRequests: React.FC = () => {
  const [requests, setRequests] = useState<CreditRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await getMyCreditRequests();
      setRequests(data);
    } catch (error) {
      console.error("Failed to fetch credit requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const formatAmount = (amount: number) => {
    return `₹${(amount / 100).toFixed(2)}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "APPROVED":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case "REJECTED":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">My Credit Requests</h3>
          <p className="text-sm text-muted-foreground">
            Track your add money requests and their status
          </p>
        </div>
        <Button onClick={fetchRequests} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Clock className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-muted-foreground">No credit requests yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Click "Add Money" to create a new request
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((request) => (
            <Card key={request.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {formatAmount(request.amount)}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {formatDate(request.createdAt)}
                    </CardDescription>
                  </div>
                  {getStatusBadge(request.status)}
                </div>
              </CardHeader>
              <CardContent>
                {request.note && (
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Note:</span> {request.note}
                  </p>
                )}
                {request.status === "REJECTED" && request.rejectionReason && (
                  <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
                    <span className="font-medium">Rejection Reason:</span>{" "}
                    {request.rejectionReason}
                  </p>
                )}
                {request.status === "APPROVED" && request.approvedAt && (
                  <p className="text-sm text-green-600">
                    <span className="font-medium">Approved at:</span>{" "}
                    {formatDate(request.approvedAt)}
                  </p>
                )}
                {request.status === "PENDING" && (
                  <p className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
                    ⏳ Waiting for bank approval
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CreditRequests;
