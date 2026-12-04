import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { Toaster } from "@/components/atoms/sonner";
import { clerkAppearance } from "@/config/clerk-appearance";
import { DEFAULT_SIGNED_IN_ROUTE, ROUTES } from "@/config/routes";
import { SITE } from "@/config/site";
import { ConvexClientProvider } from "./providers";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["300", "400"],
});

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s · ${SITE.name}` },
  description: SITE.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ClerkProvider
          appearance={clerkAppearance}
          signInUrl={ROUTES.AUTH.LOGIN}
          signUpUrl={ROUTES.AUTH.REGISTER}
          signInFallbackRedirectUrl={DEFAULT_SIGNED_IN_ROUTE}
          signUpFallbackRedirectUrl={DEFAULT_SIGNED_IN_ROUTE}
          afterSignOutUrl={ROUTES.HOME}
        >
          <ConvexClientProvider>{children}</ConvexClientProvider>
          <Toaster position="bottom-right" />
        </ClerkProvider>
      </body>
    </html>
  );
}
