import { z } from "zod";

export const employeeSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  phone: z.string().trim().regex(/^\d{10}$/, "Phone must be exactly 10 digits"),
  departmentId: z.string().min(1, "Select a department"),
  designationId: z.string().min(1, "Select a designation"),
  managerId: z.string().optional(),
  joiningDate: z.string().min(1, "Joining date is required"),
});

export const employeeCreateSchema = employeeSchema.refine(
  (v) => {
    const joining = new Date(v.joiningDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return joining >= today;
  },
  { message: "Joining date cannot be in the past", path: ["joiningDate"] }
);