"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    monthlyIncome: "",
  });
  const [status, setStatus] = useState({ type: "info", message: "" });

  return (
    <div className="page-shell py-16">
      <Card className="mx-auto max-w-2xl rounded-[36px] p-8">
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-muted">Start tracking income, expenses, budgets, and AI insights.</p>
        <form
          className="mt-8 grid gap-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              await register({ ...form, monthlyIncome: Number(form.monthlyIncome) });
              setStatus({ type: "success", message: "Registration successful." });
            } catch (err) {
              setStatus({ type: "error", message: err.message });
            }
          }}
        >
          <Input placeholder="Full Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <Input type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          <Input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={6} required />
          <Input placeholder="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          <Input className="md:col-span-2" type="number" placeholder="Monthly Income" value={form.monthlyIncome} onChange={(event) => setForm({ ...form, monthlyIncome: event.target.value })} required />
          <div className="md:col-span-2 space-y-4">
            <StatusMessage type={status.type} message={status.message} />
            <Button type="submit" className="h-12 w-full rounded-2xl">
              Register
            </Button>
          </div>
        </form>
        <p className="mt-6 text-sm text-muted">
          Already have an account? <Link href="/login">Login here</Link>
        </p>
      </Card>
    </div>
  );
}
