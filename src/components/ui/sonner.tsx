"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-center"
      // above the case-study progress pill that sits at the bottom of the home page
      offset={{ bottom: 92 }}
      mobileOffset={{ bottom: 84 }}
      toastOptions={{
        classNames: {
          toast: "!bg-ink !text-paper !border-0 !rounded-xl !font-sans",
          description: "!text-paper/75",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
