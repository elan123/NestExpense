import { z } from "zod";

export const ExpenseSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  amount: z.coerce
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .max(99999999.99, "Amount is too large"),
  description: z.string().max(500).optional().or(z.literal("")),
  expenseDate: z.coerce.date({ invalid_type_error: "Invalid date" }),
});

export type ExpenseInput = z.infer<typeof ExpenseSchema>;
