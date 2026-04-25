"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState({ type: "info", message: "" });

  return (
    <div className="page-shell py-16">
      <Card className="mx-auto max-w-xl rounded-[36px] p-8">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-muted">Login to access your personal finance dashboard.</p>
        <form
          className="mt-8 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              await login(form);
              setStatus({ type: "success", message: "Login successful." });
            } catch (err) {
              setStatus({ type: "error", message: err.message });
            }
          }}
        >
          <Input type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          <Input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          <StatusMessage type={status.type} message={status.message} />
          <Button type="submit" className="h-12 w-full rounded-2xl">
            Login
          </Button>
        </form>
        <div className="mt-6 flex items-center justify-between text-sm text-muted">
          <Link href="/forgot-password">Forgot password?</Link>
          <Link href="/register">Create account</Link>
        </div>
      </Card>
    </div>
  );
}
