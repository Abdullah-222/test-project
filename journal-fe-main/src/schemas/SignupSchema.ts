import { z } from 'zod';

const fullNameSchema = z
  .string()
  .min(1, { message: "Full name is required" })
  .max(100, { message: "Full name cannot exceed 100 characters" });

const usernameSchema = z
  .string()
  .min(1, { message: "Username is required" })
  .min(3, { message: "Username must be at least 3 characters" })
  .max(30, { message: "Username cannot exceed 30 characters" })
  .regex(/^[a-zA-Z0-9_]+$/, { message: "Username can only contain letters, numbers, and underscores" });

const emailSchema = z
  .string()
  .min(1, { message: "Email is required" })
  .email({ message: "Invalid email address" });

const passwordSchema = z
  .string()
  .min(1, { message: "Password is required" })
  .min(8, { message: "Password must be at least 8 characters" })
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: "Password must contain at least one uppercase letter, one lowercase letter, and one number"
  });

const phoneNumberSchema = z
  .string()
  .min(1, { message: "Phone number is required" })
  .regex(/^\+?[0-9\s\-()]{7,20}$/, { message: "Invalid phone number format" });

const locationSchema = z
  .string()
  .min(1, { message: "Location is required" });

// const roleSchema = z
//   .string()
//   .min(1, { message: "Role is required" });

const orcIdSchema = z
  .string()
  .optional()
  .refine((val) => !val || /^\d{4}-\d{4}-\d{4}-\d{4}$/.test(val), {
    message: "ORCID must be in format 0000-0000-0000-0000"
  });

export const signupSchema = z.object({
  fullName: fullNameSchema,
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  phoneNumber: phoneNumberSchema,
  location: locationSchema,
  orc_id: orcIdSchema,
});

export type SignupFormData = z.infer<typeof signupSchema>;