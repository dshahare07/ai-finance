"use client";

import { useState } from "react";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="page-shell py-16">
      <Card className="mx-auto max-w-xl rounded-[36px] p-8">
        <h1 className="text-3xl font-bold">Forgot password</h1>
        <p className="mt-2 text-muted">This UI is connected to a future-ready backend placeholder.</p>
        <form
          className="mt-8 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = await api.post("/auth/forgot-password", { email });
            setMessage(data.message);
          }}
        >
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email" required />
          <StatusMessage type="success" message={message} />
          <Button type="submit" className="w-full">
            Continue
          </Button>
        </form>
      </Card>
    </div>
  );
}
