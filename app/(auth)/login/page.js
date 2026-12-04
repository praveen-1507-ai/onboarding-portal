"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import {
  Briefcase,
  ClipboardCheck,
  Laptop,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const demoAccounts = [
  { label: "HR", email: "hr@company.com" },
  { label: "IT", email: "it@company.com" },
  { label: "Manager", email: "manager@company.com" },
];
const DEMO_PASSWORD = "Password@123";

const features = [
  {
    icon: ClipboardCheck,
    title: "Guided onboarding",
    text: "Checklists, documents and approvals in one place.",
  },
  {
    icon: Laptop,
    title: "Asset tracking",
    text: "Allocate and recover laptops, cards and phones.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    text: "HR, IT and managers see only what they need.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  function fillDemo(email) {
    setValue("email", email, { shouldValidate: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true });
    setError("");
  }

  async function onSubmit(values) {
    setError("");
    const result = await signIn("credentials", { ...values, redirect: false });

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen">
      {/* Brand panel */}
      <section
        className="relative hidden w-1/2 flex-col justify-between overflow-hidden p-12 text-white lg:flex"
        style={{
          background:
            "linear-gradient(145deg, var(--side-from) 0%, var(--hero-from) 45%, var(--hero-to) 100%)",
        }}
      >
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl shadow-lg"
            style={{
              background:
                "linear-gradient(135deg, var(--brand-from), var(--brand-to))",
            }}
          >
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">Onboarding Portal</span>
        </div>

        <div className="relative space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold leading-tight">
              Onboarding and offboarding,
              <br />
              made simple.
            </h1>
            <p className="max-w-md text-indigo-100">
              One platform for HR, IT and managers to welcome new joiners and
              handle exits smoothly.
            </p>
          </div>

          <ul className="space-y-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <li key={f.title} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium">{f.title}</p>
                    <p className="text-sm text-indigo-100">{f.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative text-xs text-indigo-200">
          Employee Onboarding &amp; Offboarding Management System
        </p>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center bg-background p-6">
        <div className="w-full max-w-md space-y-6 rounded-2xl border bg-white p-8 shadow-lg">
          <div className="space-y-1 text-center">
            <div
              className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl text-white lg:hidden"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-from), var(--brand-to))",
              }}
            >
              <Briefcase className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-semibold">Welcome back</h2>
            <p className="text-sm text-slate-500">
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <p className="rounded-md border border-red-200 bg-red-50 p-2 text-center text-sm text-red-600">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="space-y-2 border-t pt-4">
            <p className="text-center text-xs uppercase tracking-wide text-slate-400">
              Demo accounts
            </p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((a) => (
                <Button
                  key={a.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo(a.email)}
                >
                  {a.label}
                </Button>
              ))}
            </div>
            <p className="text-center text-xs text-slate-400">
              Click a role to fill the form, then press Sign In.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}