import {z} from "zod";
export const setPinSchema = z.object ({
    pin : z.string().length(4,"PIN must be of 4 Length")
})

export const payschema = z.object({
    payeeUpiId: z.string().min(3),
  amount: z.number().positive(),
  pin: z.string().length(4),
})