import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { payUsingUpi } from "@/services/wallet.service";

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [upiId, setUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!upiId || !amount || !pin) {
      setError("Please fill all required fields");
      return;
    }

    if (pin.length < 4) {
      setError("PIN must be at least 4 digits");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setLoading(true);

    try {
      await payUsingUpi({
        payeeUpiId: upiId,
        amount: Math.floor(amountNum * 100), // Convert to paise
        pin: pin,
        note: note || undefined,
      });

      setUpiId("");
      setAmount("");
      setPin("");
      setNote("");
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      setError(err.response?.data?.message || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle  className="text-gray-900">Send Money via UPI</DialogTitle>
            <DialogDescription  className="text-gray-600">
              Enter the recipient's UPI ID and the amount to send.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="upiId" className="text-gray-700">UPI ID *</Label>
              <Input
                id="upiId"
                placeholder="example@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                disabled={loading}
                required
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="amount" className="text-gray-700">Amount (₹) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={loading}
                required
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pin" className="text-gray-700">Transaction PIN *</Label>
              <Input
                id="pin"
                type="password"
                placeholder="Enter your 4-6 digit PIN"
                value={pin}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  if (value.length <= 6) {
                    setPin(value);
                  }
                }}
                maxLength={6}
                disabled={loading}
                required
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="note" className="text-gray-700">Note (Optional)</Label>
              <Input
                id="note"
                placeholder="Add a note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={loading}
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Processing..." : "Send Money"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
