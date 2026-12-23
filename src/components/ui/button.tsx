import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// shadcn/ui button, restyled as the reference's pills.
const buttonVariants = cva(
  "group/btn inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium transition-[background-color,color,border-color,transform] duration-300 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-0.5",
  {
    variants: {
      variant: {
        default: "bg-ink text-paper hover:bg-accent hover:text-accent-ink",
        accent: "bg-accent text-accent-ink hover:bg-ink hover:text-paper",
        cream: "bg-[#f1ece4] text-[#161112] hover:bg-white",
        glass: "border border-white/25 bg-black/35 text-white backdrop-blur-md hover:border-white/60 hover:bg-black/55",
        outline: "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
        ghost: "text-ink hover:bg-ink/8",
      },
      size: {
        default: "h-12 px-6 text-[0.95rem]",
        sm: "h-9 px-4 text-sm",
        lg: "h-14 px-8 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
