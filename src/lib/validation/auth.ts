import { z } from "zod";
import { LEARNING_CATEGORIES } from "@/lib/content";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().min(7, "Please enter your phone number"),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(72, "Password is too long"),
  learningCategory: z.enum(LEARNING_CATEGORIES, {
    message: "Please choose your learning category",
  }),
  learningInterests: z.string().trim().max(500).optional().or(z.literal("")),
  academicBackground: z.string().trim().max(500).optional().or(z.literal("")),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Please enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(10, "Password must be at least 10 characters").max(72, "Password is too long"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
