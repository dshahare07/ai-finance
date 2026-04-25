"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/services/api";

const starters = [
  "How can I save more money?",
  "Which category has highest spending?",
  "Am I overspending this month?",
  "What is my expected expense next month?",
  "How much balance do I have?",
];

export default function AssistantPage() {
  const { token } = useAuth();
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Ask about spending, savings, overspending, or next month’s expected expense." },
  ]);
  const [question, setQuestion] = useState("");

  const sendMessage = async (preset) => {
    const content = preset || question;
    if (!content.trim()) return;
    setMessages((current) => [...current, { role: "user", content }]);
    setQuestion("");
    const data = await api.post("/ai/assistant", { question: content }, token);
    setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
  };

  return (
    <DashboardPageShell title="AI Financial Assistant" description="A chatbot-style finance helper backed by your transaction and dashboard context.">
      <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <Card className="rounded-[32px] space-y-3">
          <h3 className="text-xl font-semibold">Suggested Questions</h3>
          {starters.map((item) => (
            <Button key={item} variant="outline" className="w-full justify-start" onClick={() => sendMessage(item)}>
              {item}
            </Button>
          ))}
        </Card>

        <Card className="rounded-[32px]">
          <div className="space-y-4">
            <div className="max-h-[480px] space-y-4 overflow-y-auto pr-2">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`max-w-[88%] rounded-3xl px-4 py-3 text-sm ${
                    message.role === "assistant"
                      ? "bg-[var(--secondary)] text-[var(--foreground)]"
                      : "ml-auto bg-[var(--primary)] text-[var(--primary-foreground)]"
                  }`}
                >
                  {message.content}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <Input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a finance question..." />
              <Button onClick={() => sendMessage()}>Send</Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardPageShell>
  );
}
