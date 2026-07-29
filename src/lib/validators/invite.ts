import { z } from "zod";

export const InviteSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export type InviteInput = z.infer<typeof InviteSchema>;
