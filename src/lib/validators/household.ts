import { z } from "zod";

export const HouseholdSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
});

export type HouseholdInput = z.infer<typeof HouseholdSchema>;
