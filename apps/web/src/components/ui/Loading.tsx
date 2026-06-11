import { LuLoaderCircle } from "react-icons/lu";
import { cn } from "@/lib/utils";

function Loading({ children, className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LuLoaderCircle
      role="status"
      aria-label="Loading"
      className={cn("size-4 text-primary animate-spin", className)}
      {...props}
    >
      {children}
    </LuLoaderCircle>
  );
}

export { Loading };
