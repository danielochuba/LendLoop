import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type Appearance = NonNullable<
  ComponentProps<typeof ClerkProvider>["appearance"]
>;

/** Clerk UI themed with our tokens; `cssLayerName` lets our utilities override it. */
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
