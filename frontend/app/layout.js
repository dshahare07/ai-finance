import "./globals.css";
import { AppProviders } from "@/components/providers";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata = {
  title: "AI Powered Personal Finance Intelligence Platform",
  description: "Track Smarter. Spend Better. Save More with AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          <SiteHeader />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
