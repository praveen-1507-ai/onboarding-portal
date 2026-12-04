"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { exitRequestSchema } from "@/lib/offboarding";
import { initiateExit } from "@/app/(dashboard)/offboarding/actions";

const formSchema = exitRequestSchema.refine(
  (v) => v.lastWorkingDay >= new Date().toLocaleDateString("en-CA"),
  { message: "Last working day cannot be in the past", path: ["lastWorkingDay"] }
);

const fieldClass =
  "w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

function FieldError({ error }) {
  if (!error) return null;
  return <p className="text-sm text-red-600">{error.message}</p>;
}

export default function ExitRequestForm({ employees }) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { employeeId: "", reason: "", lastWorkingDay: "" },
  });

  const today = new Date().toLocaleDateString("en-CA");

  async function onSubmit(values) {
    const result = await initiateExit(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Exit request submitted");
    router.push(`/offboarding/${result.id}`);
    router.refresh();
  }

  if (employees.length === 0) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Initiate Exit</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-600">
            There are no active employees available for an exit request. Only
            active employees without an open request can be selected.
          </p>
          <Button variant="outline" onClick={() => router.push("/offboarding")}>
            Back
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Initiate Exit</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="employeeId">Employee</Label>
            <select
              id="employeeId"
              className={`${fieldClass} h-9`}
              {...register("employeeId")}
            >
              <option value="">Select employee</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.department})
                </option>
              ))}
            </select>
            <FieldError error={errors.employeeId} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastWorkingDay">Last Working Day</Label>
            <Input
              id="lastWorkingDay"
              type="date"
              min={today}
              suppressHydrationWarning
              {...register("lastWorkingDay")}
            />
            <FieldError error={errors.lastWorkingDay} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for leaving</Label>
            <textarea
              id="reason"
              rows={4}
              className={`${fieldClass} py-2`}
              placeholder="e.g. Resignation for higher studies"
              {...register("reason")}
            />
            <FieldError error={errors.reason} />
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/offboarding")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}