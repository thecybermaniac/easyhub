import { cn } from "@/lib/utils";
import * as SeparatorPrimitive from "@rn-primitives/separator";

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "bg-[#7575758e] dark:bg-primary-foregroundMuted shrink-0",
        orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1.5px]",
        className,
      )}
      {...props}
    />
  );
}

export { Separator };
