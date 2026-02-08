import { Request, Response } from "express";
import { verifyOtp, sendOtp } from "../services/auth.service.ts";
import { findUserByPhone, createUser, findUserById } from "../services/user.service.ts";
import { sendSuccess, sendError } from "../utils/apiResponse.ts";
import jwt from "jsonwebtoken";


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
    const { fullName, phone, otp, pin } = req.body;
    await verifyOtp(phone, otp);
    const user = await createUser(fullName, phone, pin);
    
    if (!user) {
      return res.status(400).json({ message: "Failed to create user" });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" }
    );
    
    return res.status(200).json({
      success: true,
      message: "Signup successful",
      data: user,
      token: token
    });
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
    const user = await findUserByPhone(phone);
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user!.id },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" }
    );
    
    return res.status(200).json({
      success: true,
      message: "Signin successful",
      data: user,
      token: token
    });
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const user = await findUserById(userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    return sendSuccess(res, user, "User profile fetched successfully");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    // User info already attached by authMiddleware
    return sendSuccess(res, {
      id: req.user.id,
      fullName: req.user.fullName,
      phone: req.user.phone,
      role: req.user.role,
      isBank: req.user.role === "BANK",
    }, "Current user info");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};
