"use client";

import dynamic from "next/dynamic";

const ParticleBackground = dynamic(() => import("@/components/ui/particle-background").then(m => m.ParticleBackground), { ssr: false });
const CursorSpotlight = dynamic(() => import("@/components/ui/cursor-spotlight").then(m => m.CursorSpotlight), { ssr: false });
const LoadingScreen = dynamic(() => import("@/components/ui/loading-screen").then(m => m.LoadingScreen), { ssr: false });
const LiveTicker = dynamic(() => import("@/components/ui/live-ticker").then(m => m.LiveTicker), { ssr: false });
const BottomNav = dynamic(() => import("@/components/layout/bottom-nav").then(m => m.BottomNav), { ssr: false });
const NotificationToastContainer = dynamic(() => import("@/components/ui/notification-toast").then(m => m.NotificationToastContainer), { ssr: false });
const WhatsAppButton = dynamic(() => import("@/components/ui/whatsapp-button").then(m => m.WhatsAppButton), { ssr: false });

export function ClientShells() {
  return (
    <>
      <ParticleBackground />
      <CursorSpotlight />
      <LoadingScreen />
      <LiveTicker />
      <BottomNav />
      <NotificationToastContainer />
      <WhatsAppButton />
    </>
  );
}
