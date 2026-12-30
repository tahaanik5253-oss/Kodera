"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { headerFont } from "@/components/marketing/page-hero";
import { Logo } from "@/components/shell/logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { api, ApiError, unwrap } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { emailRule, safeNext } from "@/lib/validation";

const schema = z.object({ email: emailRule, password: z.string().min(1, "Enter your password.") });
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  // Accounts with two-step sign-in: after the right password, the app's code.
  const [needCode, setNeedCode] = useState(false);
  const [code, setCode] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      const me = await unwrap(api.POST("/auth/login", { body: { ...values, code } }));
      const next = safeNext(params.get("next"));
      // A client user is never sent into /admin, whatever the link said.
      router.replace(next && (me.home === "/admin" || next.startsWith("/app")) ? next : me.home);
    } catch (e) {
      if (e instanceof ApiError && e.code === "two_factor_required") {
        setNeedCode(true); // the password was right: ask for the code, keep the password
        return;
      }
      setError(e instanceof ApiError ? e.message : "Could not sign in. Try again.");
      setShake((n) => n + 1);
      if (e instanceof ApiError && e.code === "invalid_code") {
        setCode("");
        return;
      }
      setNeedCode(false);
      setCode("");
      form.setValue("password", "");
      form.setFocus("password");
    }
  });

  return (
    <div className="grid gap-8">
      <Logo className="lg:hidden" />
      <div className="enter grid gap-2">
        <h1 className={cn(headerFont.className, "text-[48px] font-semibold leading-[1.15] tracking-[-0.025em]")}>Sign <em className="text-accent-text">in</em></h1>
        <p className="text-md text-ink-2">Use the e-mail and password from your invitation.</p>
      </div>
      <motion.form
        key={shake}
        noValidate
        onSubmit={onSubmit}
        className={cn("grid gap-5 [&_input]:h-13 [&_input]:rounded-xl [&_input]:bg-bg [&_input]:px-4 [&_input]:text-[16px] [&_label]:text-[16px]", !shake && "enter [animation-delay:120ms]")}
        animate={shake ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
        transition={{ duration: 0.36 }}
      >
        {!error && params.get("reason") === "idle" && (
          <p role="status" className="rounded-md border border-border bg-sunken px-3 py-2.5 text-base text-ink-2">
            You were signed out after a while without activity, to keep patient data private. Sign in again to continue.
          </p>
        )}
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-err/30 bg-err-soft px-3 py-2.5 text-base text-err">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </div>
        )}
        <Field label="E-mail" error={form.formState.errors.email?.message}>
          <Input type="email" autoComplete="username" autoFocus {...form.register("email")} />
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <PasswordInput autoComplete="current-password" {...form.register("password")} />
        </Field>
        {needCode && (
          <Field label="6-digit code" help="From the authenticator app on your phone.">
            <Input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className="font-mono tracking-widest" />
          </Field>
        )}
        <Button type="submit" variant="primary" size="lg" loading={form.formState.isSubmitting} className="group mt-1 h-13 w-full rounded-xl border-transparent bg-[linear-gradient(95deg,#b3123f,#d13d14)] text-[17px] text-white hover:bg-[linear-gradient(95deg,#9a0d35,#b9330e)]">
          Sign in <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
        </Button>
      </motion.form>
      <p className="enter text-md text-ink-2 [animation-delay:240ms]">
        Forgot your password?{" "}
        <Link href="/forgot-password" className="font-medium text-accent-text underline-offset-4 hover:underline">
          Reset it
        </Link>
      </p>
    </div>
  );
}
