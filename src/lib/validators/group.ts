import { z } from "zod";
import { GroupType } from "@prisma/client";

export const GroupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be at most 50 characters"),
  type: z.nativeEnum(GroupType).default(GroupType.OTHER),
  description: z.string().max(500).optional().or(z.literal("")),
  budget: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    z.coerce.number().positive("Budget must be greater than 0").max(99999999.99).optional()
  ),
  startDate: z.coerce.date().optional().nullable(),
  endDate: z.coerce.date().optional().nullable(),
});

export type GroupInput = z.infer<typeof GroupSchema>;

export const GroupExpenseSchema = z.object({
  description: z.string().min(1, "Description is required").max(200, "Description too long"),
  amount: z.coerce
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .max(99999999.99, "Amount is too large"),
  paidBy: z.string().min(1, "Paid by is required"),
  expenseDate: z.coerce.date({ invalid_type_error: "Invalid date" }),
  splits: z
    .array(
      z.object({
        userId: z.string().min(1),
        amount: z.coerce.number().positive(),
      })
    )
    .min(1, "At least one split is required"),
});

export type GroupExpenseInput = z.infer<typeof GroupExpenseSchema>;
