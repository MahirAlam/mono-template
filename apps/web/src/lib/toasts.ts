import { type ExternalToast, toast as sonnerToast } from "sonner";
import { cn } from "@/lib/utils"; // Adjust this import based on where your shadcn cn utility is

type ToastMessage = string | React.ReactNode;

// 1. Create a callable function so `toast("message")` still works
const customToast = (message: ToastMessage, data?: ExternalToast) => {
  return sonnerToast(message, data);
};

// 2. Attach all original properties (dismiss, promise, getHistory, etc.)
Object.assign(customToast, sonnerToast);

// 3. Extend and override with custom styled methods
customToast.error = (message: ToastMessage, data?: ExternalToast) => {
  return sonnerToast.error(message, {
    ...data,
    className: cn("bg-destructive text-destructive-foreground border-destructive", data?.className),
    // Override Sonner's internal CSS variables to prevent specificity conflicts
    style: {
      "--error-bg": "hsl(var(--destructive))",
      "--error-text": "hsl(var(--destructive-foreground))",
      "--error-border": "hsl(var(--destructive))",
      ...data?.style,
    } as React.CSSProperties,
  });
};

customToast.primary = (message: ToastMessage, data?: ExternalToast) => {
  return sonnerToast(message, {
    ...data,
    className: cn("bg-primary text-primary-foreground border-primary", data?.className),
    style: {
      "--normal-bg": "hsl(var(--primary))",
      "--normal-text": "hsl(var(--primary-foreground))",
      "--normal-border": "hsl(var(--primary))",
      ...data?.style,
    } as React.CSSProperties,
  });
};

customToast.info = (message: ToastMessage, data?: ExternalToast) => {
  return sonnerToast.info(message, {
    ...data,
    // Using Tailwind blue values for info
    className: cn("bg-blue-500 text-white border-blue-600", data?.className),
    style: {
      "--info-bg": "#3b82f6", // tailwind blue-500
      "--info-text": "#ffffff",
      "--info-border": "#2563eb", // tailwind blue-600
      ...data?.style,
    } as React.CSSProperties,
  });
};

// Optional: You can also override success and warning to complete the theme!
customToast.success = (message: ToastMessage, data?: ExternalToast) => {
  return sonnerToast.success(message, {
    ...data,
    className: cn("bg-emerald-500 text-white border-emerald-600", data?.className),
    style: {
      "--success-bg": "#10b981",
      "--success-text": "#ffffff",
      "--success-border": "#059669",
      ...data?.style,
    } as React.CSSProperties,
  });
};

customToast.warning = (message: ToastMessage, data?: ExternalToast) => {
  return sonnerToast.warning(message, {
    ...data,
    className: cn("bg-amber-500 text-white border-amber-600", data?.className),
    style: {
      "--warning-bg": "#f59e0b",
      "--warning-text": "#ffffff",
      "--warning-border": "#d97706",
      ...data?.style,
    } as React.CSSProperties,
  });
};

export { customToast as toast };
