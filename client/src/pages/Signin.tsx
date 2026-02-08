import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { signinRequestOtp, signinVerifyOtp } from "@/services/auth.service";
import { useAuth } from "@/context/AuthContext";

const Signin: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [step, setStep] = useState<"request" | "verify">("request");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    phone: "",
    otp: "",
  });

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
    
    // If user starts typing, auto-add +91
    if (value.length > 0 && !value.startsWith('91')) {
      value = '91' + value;
    }
    
    // Limit to 12 digits (91 + 10 digits)
    if (value.length > 12) {
      value = value.slice(0, 12);
    }
    
    // Format with +91 prefix
    const formatted = value.length > 0 ? '+' + value : '';
    setFormData({ ...formData, phone: formatted });
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await signinRequestOtp({
        phone: formData.phone,
      });

      if (response.success) {
        setStep("verify");
      } else {
        setError(response.message || "Failed to send OTP");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to send OTP. Please check your phone number.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await signinRequestOtp({
        phone: formData.phone,
      });

      if (response.success) {
        setError("");
        // Optionally show success message
      } else {
        setError(response.message || "Failed to send OTP");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await signinVerifyOtp({
        phone: formData.phone,
        otp: formData.otp,
      });

      if (response.success && response.data) {
        // Update auth context
        setUser(response.data);
        
        // Navigate to dashboard
        console.log("✅ Login successful! Redirecting to dashboard...");
        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 100);
      } else {
        setError(response.message || "Invalid OTP");
      }
    } catch (err: any) {
      console.error("❌ Signin error:", err);
      setError(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-center">
            {step === "request"
              ? "Enter your phone number to sign in"
              : "Enter the OTP sent to your phone"}
          </CardDescription>
          {/* Mock Credentials Info */}
          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs">
            <p className="font-semibold text-blue-900 mb-1">🧪 Test Mode - Use these credentials:</p>
            <p className="text-blue-800"><span className="font-medium">Phone:</span> +919876543210, +919876543211, or +919876543212</p>
            <p className="text-blue-800"><span className="font-medium">OTP:</span> 123456</p>
            <p className="text-blue-600 mt-1 italic">Note: You must signup first before signing in</p>
          </div>
        </CardHeader>
        <CardContent>
          {step === "request" ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="9876543210 (country code +91 auto-added)"
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  required
                  disabled={loading}
                  autoComplete="tel"
                />
                {formData.phone && (
                  <p className="text-xs text-green-600">Formatted: {formData.phone}</p>
                )}
              </div>
              {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Sending OTP..." : "Send OTP"}
              </Button>
              <div className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/auth/signup")}
                  className="text-primary hover:underline font-medium"
                >
                  Sign Up
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">OTP Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={formData.otp}
                  onChange={(e) =>
                    setFormData({ ...formData, otp: e.target.value })
                  }
                  maxLength={6}
                  required
                  disabled={loading}
                  autoComplete="one-time-code"
                />
                <p className="text-xs text-muted-foreground">
                  OTP sent to {formData.phone}
                </p>
              </div>
              {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                  {error}
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("request")}
                  disabled={loading}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? "Verifying..." : "Verify OTP"}
                </Button>
              </div>
              <Button
                type="button"
                variant="link"
                onClick={handleResendOtp}
                disabled={loading}
                className="w-full"
              >
                Resend OTP
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Signin;
