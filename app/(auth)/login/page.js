"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { ArrowLeft, Briefcase, Eye, EyeOff, Laptop, LogIn, ShieldCheck, Users } from "lucide-react";
import FxButton from "@/components/premium/button";
import SceneCarousel from "@/components/premium/scene-carousel";
import { ExpandIconButton } from "@/components/premium/expandables";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const demoAccounts = [
  { label: "HR", email: "hr@company.com", tone: "cyan", icon: <Users className="h-4 w-4" /> },
  { label: "IT", email: "it@company.com", tone: "amber", icon: <Laptop className="h-4 w-4" /> },
  { label: "Manager", email: "manager@company.com", tone: "violet", icon: <ShieldCheck className="h-4 w-4" /> },
];
const DEMO_PASSWORD = "Password@123";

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
    <main className="relative flex min-h-screen items-center overflow-hidden text-white">
      <div className="absolute left-5 top-5 z-20">
        <ExpandIconButton
          href="/"
          native
          tone="slate"
          label="Back to home"
          icon={<ArrowLeft className="h-5 w-5" />}
        />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-24 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="hidden lg:block">
          <span className="fx-icon-chip mb-6" data-tone="light">
            <Briefcase className="h-6 w-6" />
          </span>
          <h1 className="fx-t-h1">
            Welcome<span className="text-[#3b82f6]">.</span>
          </h1>
          <p className="fx-text-gradient fx-display mb-8 mt-2 text-2xl font-semibold">
            Sign in to your workspace
          </p>
          <SceneCarousel />
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="fx-card space-y-6 p-8">
            <div className="space-y-1 text-center">
              <h2 className="fx-t-h2 !text-3xl">Sign in</h2>
              <p className="fx-t-small">Use your HR, IT or manager account</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-semibold text-slate-200">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  aria-invalid={errors.email ? "true" : "false"}
                  className="fx-input"
                  {...register("email")}
                />
                {errors.email && <p className="text-sm text-rose-300">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-semibold text-slate-200">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={errors.password ? "true" : "false"}
                    className="fx-input pr-12"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-sm text-rose-300">{errors.password.message}</p>}
              </div>

              <p
                role="alert"
                aria-live="polite"
                className={
                  error
                    ? "rounded-xl border border-rose-400/30 bg-rose-500/10 p-2.5 text-center text-sm text-rose-200"
                    : "sr-only"
                }
              >
                {error}
              </p>

              <FxButton
                type="submit"
                tone="blue"
                size="lg"
                loading={isSubmitting}
                icon={<LogIn className="h-4 w-4" />}
                className="w-full"
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
              </FxButton>
            </form>

            <div className="space-y-3 border-t border-white/10 pt-5">
              <p className="fx-t-caption text-center">Demo accounts</p>
              <div className="grid grid-cols-3 gap-2">
                {demoAccounts.map((a) => (
                  <FxButton
                    key={a.label}
                    variant="glass"
                    tone={a.tone}
                    size="sm"
                    icon={a.icon}
                    onClick={() => fillDemo(a.email)}
                  >
                    {a.label}
                  </FxButton>
                ))}
              </div>
              <p className="fx-t-small text-center text-xs">
                Pick a role to fill the form, then press Sign In.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}