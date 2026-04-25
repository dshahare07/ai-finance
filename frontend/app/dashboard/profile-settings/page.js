"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";
import { api } from "@/services/api";

export default function ProfileSettingsPage() {
  const { token, user, setUser, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    monthlyIncome: user?.monthlyIncome || "",
    password: "",
  });
  const [status, setStatus] = useState("");

  return (
    <DashboardPageShell title="Profile Settings" description="Update your profile, monthly income, password, and account preferences.">
      <Card className="rounded-[32px]">
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = await api.put("/auth/profile", { ...form, monthlyIncome: Number(form.monthlyIncome) }, token);
            setUser(data.user);
            localStorage.setItem("pf_user", JSON.stringify(data.user));
            setStatus("Profile updated successfully.");
          }}
        >
          <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Name" required />
          <Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone" />
          <Input type="number" value={form.monthlyIncome} onChange={(event) => setForm({ ...form, monthlyIncome: event.target.value })} placeholder="Monthly Income" required />
          <Input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Change Password (optional)" />
          <div className="md:col-span-2 space-y-4">
            <StatusMessage type="success" message={status} />
            <div className="flex gap-3">
              <Button type="submit">Save Changes</Button>
              <Button
                type="button"
                variant="danger"
                onClick={async () => {
                  await api.delete("/auth/profile", token);
                  logout();
                }}
              >
                Delete Account
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </DashboardPageShell>
  );
}
