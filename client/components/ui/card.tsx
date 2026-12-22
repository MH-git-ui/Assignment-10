import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Adapted from the shadcn/ui New York card registry.
export function Card({ className, asChild = false, unstyled = false, ...props }: ComponentProps<"div"> & {
  asChild?: boolean;
  unstyled?: boolean;
}) {
  const Component = asChild ? Slot : "div";
  return (
    <Component
      data-slot="card"
      className={unstyled ? className : cn("flex flex-col gap-6 rounded-xl border border-input bg-background py-6 text-foreground shadow-sm", className)}
      {...props}
    />
  );
}
