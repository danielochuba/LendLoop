import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type Appearance = NonNullable<
  ComponentProps<typeof ClerkProvider>["appearance"]
>;

/**
 * Clerk's prebuilt UI themed with our semantic Tailwind tokens, so the
 * sign-in pages follow styles/tokens.css with no duplicated colour values.
 * `cssLayerName` puts Clerk's CSS in a layer our utilities can override.
 */
export const clerkAppearance = {
  cssLayerName: "clerk",
  elements: {
    card: "rounded-sm border border-border shadow-none",
    headerTitle: "font-heading text-2xl font-light text-foreground",
    headerSubtitle: "text-muted-foreground",
    formButtonPrimary:
      "rounded-sm bg-primary text-primary-foreground shadow-none hover:bg-primary/90",
    formFieldInput: "rounded-sm",
    socialButtonsBlockButton: "rounded-sm",
    footerActionLink: "text-primary hover:text-primary/80",
  },
} satisfies Appearance;
