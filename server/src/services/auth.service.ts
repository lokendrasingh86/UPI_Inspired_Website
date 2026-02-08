import { supabase } from "../lib/supabase.ts";

// 🧪 TEST MOCK DATA - Use these in Postman for testing
// Phone: +919876543210, OTP: 123456, Name: Test User 1
// Phone: +919876543211, OTP: 123456, Name: Test User 2
// Phone: +919876543212, OTP: 123456, Name: Test User 3
// Phone: +919625448112, OTP: 123456, Name: Loki Bank (BANK ACCOUNT)

const TEST_PHONES = ["+919876543210", "+919876543211", "+919876543212", "+919625448112"];
const TEST_OTP = "123456";

export const sendOtp = async (phone: string) => {
  if (!phone) throw new Error("Phone Number Required");

  // Skip actual OTP for test phones
  if (TEST_PHONES.includes(phone)) {
    console.log(`🧪 TEST MODE: OTP for ${phone} is ${TEST_OTP}`);
    return;
  }

  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) throw new Error(error.message);
};

export const verifyOtp = async (phone: string, otp: string) => {
  // Bypass OTP verification for test phones
  if (TEST_PHONES.includes(phone)) {
    if (otp === TEST_OTP) {
      console.log(`🧪 TEST MODE: OTP verified for ${phone}`);
      return { id: phone }; // Mock user object
    } else {
      throw new Error("Invalid OTP");
    }
  }

  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token: otp,
    type: "sms",
  });
  if (error) throw new Error("Invalid OTP");
  return data.user;
};
