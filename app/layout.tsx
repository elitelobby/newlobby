import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { NotificationsProvider } from "@/lib/notifications-context";
import { RoomIdProvider } from "@/lib/room-id-context";
import { WalletProvider } from "@/lib/wallet-context";
import { ClerkProvider } from "@clerk/nextjs";
import { TickerProvider } from "@/lib/ticker-context";
import { ProfileProvider } from "@/lib/profile-context";
import { ClientShells } from "@/components/layout/client-shells";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <ClerkProvider
  publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      signInUrl="/auth/login"
      signUpUrl="/auth/signup"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/profile-setup"
      appearance={{
        elements: {
          developmentModeContainer: { display: "none" },
          developmentModePopoverTrigger: { display: "none" },
          developmentModePopoverCard: { display: "none" },
        },
      }}
    >
      <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
        <body className="font-body antialiased">
          <NotificationsProvider>
            <ProfileProvider>
              <WalletProvider>
                <RoomIdProvider>
                  <TickerProvider>
                  {/* Static blurred background image — zero JS cost */}
                  <div
                    style={{
                      position: "fixed", inset: 0, zIndex: -1,
                      backgroundImage: "url(/bg-eye.jpg)",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      filter: "blur(50px) brightness(0.15) saturate(1.4)",
                      transform: "scale(1.1)",
                      pointerEvents: "none",
                    }}
                  />
                  <div className="grid-bg" />
                  <ClientShells />
                  <Navbar />
                  <main className="relative z-10 min-h-screen pb-16 md:pb-0">
                    {children}
                  </main>
                  <Footer />
                  </TickerProvider>
                </RoomIdProvider>
              </WalletProvider>
            </ProfileProvider>
          </NotificationsProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
