import { Response } from "express";

export const sendSuccess = (
  res: Response,
  data: any = null,
  message: string = "Success"
) => {
  return res.status(200).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res: Response,
  message: string,
  statusCode: number = 400,
  errorType: "CLIENT_ERROR" | "SERVER_ERROR" = "CLIENT_ERROR",
  retryable: boolean = false
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errorType,
    retryable,
  });
};
