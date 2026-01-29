import { Request, Response } from "express";
import { verifyOtp, sendOtp } from "../services/auth.service.ts";
import { findUserByPhone, createUser } from "../services/user.service.ts";
import { sendSuccess, sendError } from "../utils/apiResponse.ts";


export const signUpRequestOtp = async (req: Request, res: Response) => {
  try {
    const { fullName, phone } = req.body;
    if (!fullName ) {
      return res
        .status(400)
        .json({ message: " Full Name Required" });
    }
    const userExists = await findUserByPhone(phone);
    if (userExists) {
      return res.status(400).json({ message: " User Already Exist " });
    }

    await sendOtp(phone);
    return sendSuccess(res, null, "OTP sent for signup");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};
export const signUpVerifyOtp = async (req: Request, res: Response) => {
  try {
    const { fullName, phone, otp } = req.body;
    await verifyOtp(phone, otp);
    const user = await createUser(fullName, phone);
    return sendSuccess(res, user, "Signup successful");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};
export const signInRequestOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    const user = await findUserByPhone(phone);
    if (!user) {
      return res.status(404).json({ message: "User not registered" });
    }

    await sendOtp(phone);
     return sendSuccess(res, null, "OTP sent for signin");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};
export const signInVerifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    await verifyOtp(phone, otp);
     return sendSuccess(res, null, "Signin successful");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};
