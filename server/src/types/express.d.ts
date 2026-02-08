import { Express } from "express-serve-static-core";

declare global {
  namespace Express {
    interface Request {
      user: {
        id: string;
        role: "CUSTOMER" | "BANK";
        fullName: string;
        phone: string;
      };
    }
  }
}