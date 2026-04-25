"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Brain, CircleDollarSign, FileSpreadsheet, Goal, Mic, Receipt, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { featureCards } from "@/lib/utils";

const steps = [
  "Add income and expenses",
  "Track transactions and budgets",
  "AI analyzes spending behavior",
  "Get predictions and suggestions",
  "Save more and improve financial health",
];

const reasons = [
  "Smart AI insights",
  "Easy expense tracking",
  "Better budget control",
  "Personalized financial suggestions",
  "Modern responsive dashboard",
  "Secure user data",
];

export function LandingPage() {
  return (
    <div className="pb-20">
      <section className="hero-grid overflow-hidden">
        <div className="page-shell grid gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="mb-4 inline-flex rounded-full bg-[var(--secondary)] px-4 py-2 text-sm font-medium text-[var(--primary)]">
              Premium final year project with AI-powered finance intelligence
            </span>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
              AI Powered Personal Finance Intelligence Platform
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-muted">
              Track income, control expenses, predict future spending, and improve your savings with intelligent AI-driven financial insights.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/register">
                <Button className="h-12 rounded-2xl px-6">
                  Get Started
                  <ArrowRight className="ml-2" size={18} />
                </Button>
              </Link>
              <Link href="/features">
                <Button variant="outline" className="h-12 rounded-2xl px-6">
                  View Features
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-muted">
              <span className="rounded-full bg-white/10 px-4 py-2">AI Expense Prediction</span>
              <span className="rounded-full bg-white/10 px-4 py-2">Financial Health Score</span>
              <span className="rounded-full bg-white/10 px-4 py-2">Reports, Bills & Goals</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid gap-5"
          >
            <Card className="space-y-4 rounded-[32px] bg-gradient-to-br from-emerald-500/20 via-white/5 to-amber-400/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted">AI Financial Health Score</p>
                  <h3 className="text-4xl font-bold">88 / 100</h3>
                </div>
                <Sparkles className="text-[var(--accent)]" size={28} />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <MiniStat icon={CircleDollarSign} label="Remaining Balance" value="₹24,500" />
                <MiniStat icon={Brain} label="Risk Level" value="Medium" />
                <MiniStat icon={Goal} label="Goal Progress" value="67%" />
                <MiniStat icon={ShieldCheck} label="Bills On Track" value="5 / 6" />
              </div>
            </Card>
            <div className="grid gap-5 sm:grid-cols-3">
              <FeatureTile icon={Receipt} label="Receipt Scanner" />
              <FeatureTile icon={Mic} label="Voice Entry" />
              <FeatureTile icon={FileSpreadsheet} label="CSV Import" />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="page-shell py-10">
        <SectionIntro eyebrow="Features" title="Everything needed for smarter money management" />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {featureCards.map((feature, index) => (
            <motion.div
              key={feature}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.04 }}
            >
              <Card className="h-full rounded-[28px]">
                <p className="font-medium">{feature}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="page-shell py-10">
        <SectionIntro eyebrow="How It Works" title="A workflow that stays simple even when the analysis gets powerful" />
        <div className="mt-8 grid gap-4 lg:grid-cols-5">
          {steps.map((step, index) => (
            <Card key={step} className="rounded-[28px]">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary)] font-semibold text-[var(--primary)]">
                {index + 1}
              </div>
              <p className="font-medium">{step}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="page-shell py-10">
        <SectionIntro eyebrow="Why Choose This Platform" title="Built to look premium and stay practical" />
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reasons.map((reason) => (
            <Card key={reason} className="rounded-[28px]">
              <p className="font-medium">{reason}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="page-shell py-12">
        <Card className="rounded-[36px] bg-gradient-to-r from-[var(--primary)]/90 to-emerald-500/80 px-8 py-10 text-[var(--primary-foreground)]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-white/70">Final CTA</p>
              <h2 className="mt-2 text-3xl font-bold">Start managing your money smarter with AI.</h2>
            </div>
            <Link href="/register">
              <Button variant="secondary" className="h-12 rounded-2xl px-6">
                Create Your Account
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}

function SectionIntro({ eyebrow, title }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--primary)]">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold">{title}</h2>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/10 p-4">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
        <Icon size={18} />
      </div>
      <p className="text-sm text-white/70">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function FeatureTile({ icon: Icon, label }) {
  return (
    <Card className="rounded-[28px]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
        <Icon size={20} />
      </div>
      <p className="font-medium">{label}</p>
    </Card>
  );
}
