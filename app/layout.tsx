import "./globals.css";
import type { Metadata } from "next";
import { PlayerProvider } from "@/lib/player-context";
import { StickyBar } from "@/components/player/StickyBar";
import { QueueDrawer } from "@/components/player/QueueDrawer";

export const metadata: Metadata = {
  title: "Gaana Discovery Project — Rasa AI",
  description:
    "AI-powered review discovery engine + Rasa AI mood-native music discovery MVP for Gaana. NextLeap PM Fellowship Graduation Project.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen grad pb-24 sm:pb-24">
        <PlayerProvider>
          {children}
          <StickyBar />
          <QueueDrawer />
        </PlayerProvider>
      </body>
    </html>
  );
}
