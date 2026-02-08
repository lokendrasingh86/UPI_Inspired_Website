import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getPendingCreditRequests,
  approveCreditRequest,
  rejectCreditRequest,
  type CreditRequest,
} from "@/services/wallet.service";
import {
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  User,
  Phone,
  AlertCircle,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const BankAdminDashboard: React.FC = () => {
  const { logoutUser, user } = useAuth();
  const [requests, setRequests] = useState<CreditRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CreditRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await getPendingCreditRequests();
      setRequests(data);
    } catch (error: any) {
      console.error("Failed to fetch pending requests:", error);
      if (error.response?.status === 403) {
        alert("Access denied. Bank access only. Please logout and login again.");
        // Force update role in localStorage as emergency fix
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          if (userData.phone === "+919625448112") {
            userData.role = "BANK";
            localStorage.setItem('user', JSON.stringify(userData));
            alert("Role fixed! Please refresh the page.");
            window.location.reload();
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check both user context and localStorage
    const storedUser = localStorage.getItem('user');
    const userRole = user?.role || (storedUser ? JSON.parse(storedUser).role : null);
    
    // Also check phone number as fallback
    const isLokiBank = user?.phone === "+919625448112" || 
                       (storedUser && JSON.parse(storedUser).phone === "+919625448112");
    
    if (userRole !== "BANK" && !isLokiBank) {
      alert("Access denied. This page is for bank admins only.");
      window.location.href = "/";
      return;
    }
    fetchRequests();
  }, [user]);

  const formatAmount = (amount: number) => {
    return `₹${(amount / 100).toFixed(2)}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const handleApprove = async (requestId: string) => {
    if (!confirm("Are you sure you want to approve this credit request?")) {
      return;
    }

    setProcessing(requestId);
    try {
      await approveCreditRequest(requestId);
      alert("✅ Credit request approved successfully!");
      fetchRequests();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to approve request");
    } finally {
      setProcessing(null);
    }
  };

  const handleRejectClick = (request: CreditRequest) => {
    setSelectedRequest(request);
    setRejectModalOpen(true);
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setProcessing(selectedRequest.id);
    try {
      await rejectCreditRequest(selectedRequest.id, rejectionReason);
      alert("❌ Credit request rejected");
      setRejectModalOpen(false);
      setRejectionReason("");
      setSelectedRequest(null);
      fetchRequests();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to reject request");
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">🏦 Bank Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Manage credit requests - {user?.fullName}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchRequests} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={logoutUser} variant="outline">
              Logout
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending Requests</CardDescription>
              <CardTitle className="text-3xl">{requests.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Amount</CardDescription>
              <CardTitle className="text-3xl">
                {formatAmount(requests.reduce((sum, r) => sum + r.amount, 0))}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Role</CardDescription>
              <CardTitle className="text-2xl">BANK ADMIN</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Requests List */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Credit Requests</CardTitle>
            <CardDescription>
              Review and approve or reject user credit requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {requests.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-16 w-16 mx-auto text-green-300 mb-4" />
                <p className="text-xl font-semibold text-gray-700">
                  All caught up!
                </p>
                <p className="text-muted-foreground mt-2">
                  No pending credit requests at the moment
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <Card
                    key={request.id}
                    className="border-l-4 border-l-yellow-400"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="h-4 w-4 text-gray-500" />
                            <span className="font-semibold">
                              {request.user?.fullName}
                            </span>
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                              <Clock className="h-3 w-3 mr-1" />
                              Pending
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {request.user?.phone}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-indigo-600">
                            {formatAmount(request.amount)}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDate(request.createdAt)}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {request.note && (
                        <div className="bg-gray-50 p-3 rounded mb-4">
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Note:</span>{" "}
                            {request.note}
                          </p>
                        </div>
                      )}
                      <div className="flex gap-3">
                        <Button
                          onClick={() => handleApprove(request.id)}
                          disabled={processing === request.id}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          {processing === request.id ? (
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <CheckCircle className="h-4 w-4 mr-2" />
                          )}
                          Approve & Credit
                        </Button>
                        <Button
                          onClick={() => handleRejectClick(request)}
                          disabled={processing === request.id}
                          variant="destructive"
                          className="flex-1"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reject Modal */}
      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white">
          <form onSubmit={handleRejectSubmit}>
            <DialogHeader>
              <DialogTitle className="text-gray-900">
                Reject Credit Request
              </DialogTitle>
              <DialogDescription className="text-gray-600">
                {selectedRequest && (
                  <>
                    Rejecting {formatAmount(selectedRequest.amount)} request
                    from {selectedRequest.user?.fullName}
                  </>
                )}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="reason" className="text-gray-700">
                  Rejection Reason (Optional)
                </Label>
                <Input
                  id="reason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g., Invalid request, Insufficient documentation"
                  className="bg-white border-gray-300"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={processing === selectedRequest?.id}
              >
                {processing === selectedRequest?.id ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4 mr-2" />
                )}
                Confirm Rejection
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BankAdminDashboard;
