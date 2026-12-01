"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { employeeSchema, employeeCreateSchema } from "@/lib/validations";
import {
  createEmployee,
  updateEmployee,
} from "@/app/(dashboard)/employees/actions";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

function FieldError({ error }) {
  if (!error) return null;
  return <p className="text-sm text-red-600">{error.message}</p>;
}

export default function EmployeeForm({ departments, managers, employee }) {
  const router = useRouter();
  const isEdit = Boolean(employee);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEdit ? employeeSchema : employeeCreateSchema),
    defaultValues: {
      name: employee?.name ?? "",
      email: employee?.email ?? "",
      phone: employee?.phone ?? "",
      departmentId: employee?.departmentId ?? "",
      designationId: employee?.designationId ?? "",
      managerId: employee?.managerId ?? "",
      joiningDate: employee?.joiningDate ?? "",
    },
  });

  const departmentId = watch("departmentId");
  const designations =
    departments.find((d) => d.id === departmentId)?.designations ?? [];
  const today = new Date().toLocaleDateString("en-CA");
  const backUrl = isEdit ? `/employees/${employee.id}` : "/employees";

  async function onSubmit(values) {
    const result = isEdit
      ? await updateEmployee(employee.id, values)
      : await createEmployee(values);

    if (result?.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([field, message]) =>
        setError(field, { message })
      );
      return;
    }
    if (result?.error) {
      toast.error(result.error);
      return;
    }

    toast.success(
      isEdit ? "Employee updated" : "Employee added. Onboarding checklist created."
    );
    router.push(backUrl);
    router.refresh();
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{isEdit ? "Edit Employee" : "Add Employee"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="Arun Kumar" {...register("name")} />
              <FieldError error={errors.name} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="arun@company.com"
                {...register("email")}
              />
              <FieldError error={errors.email} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                {...register("phone")}
              />
              <FieldError error={errors.phone} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="joiningDate">Joining Date</Label>
              <Input
                id="joiningDate"
                type="date"
                min={isEdit ? undefined : today}
                suppressHydrationWarning
                {...register("joiningDate")}
              />
              <FieldError error={errors.joiningDate} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="departmentId">Department</Label>
              <select
                id="departmentId"
                className={selectClass}
                {...register("departmentId", {
                  onChange: () => setValue("designationId", ""),
                })}
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <FieldError error={errors.departmentId} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="designationId">Designation</Label>
              <select
                id="designationId"
                className={selectClass}
                {...register("designationId")}
              >
                <option value="">
                  {departmentId ? "Select designation" : "Select a department first"}
                </option>
                {designations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <FieldError error={errors.designationId} />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="managerId">Reporting Manager</Label>
              <select
                id="managerId"
                className={selectClass}
                {...register("managerId")}
              >
                <option value="">No manager</option>
                {managers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <FieldError error={errors.managerId} />
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(backUrl)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}