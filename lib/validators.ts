import { z } from "zod";

export const complaintSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Please enter a descriptive title of at least 10 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  category: z.enum([
    "roads",
    "garbage",
    "water",
    "streetlights",
    "drainage",
    "infrastructure",
  ]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  description: z
    .string()
    .trim()
    .min(20, "Please provide at least 20 characters describing the issue.")
    .max(1000, "Description must be 1,000 characters or fewer."),
  wardId: z.string().min(1, "Please select a Solapur municipal ward."),
  address: z
    .string()
    .trim()
    .min(8, "Please provide a specific street address or landmark.")
    .max(240, "Address must be 240 characters or fewer."),
  latitude: z
    .number()
    .min(-90, "Latitude must be valid.")
    .max(90, "Latitude must be valid.")
    .optional(),
  longitude: z
    .number()
    .min(-180, "Longitude must be valid.")
    .max(180, "Longitude must be valid.")
    .optional(),
  isAnonymous: z.boolean(),
  isPublic: z.boolean(),
});

export type ComplaintFormValues = z.infer<typeof complaintSchema>;

export const loginSchema = z.object({
  portal: z.enum(["citizen", "admin"]),
  email: z.string().trim().email("Enter a valid email address (e.g. name@example.com)."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, "Please enter your full name (at least 3 characters)."),
    email: z.string().trim().email("Enter a valid email address."),
    wardId: z.string().min(1, "Select your primary Solapur ward."),
    password: z
      .string()
      .min(8, "Use at least 8 characters including letters and numbers."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter the email address associated with your account."),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
