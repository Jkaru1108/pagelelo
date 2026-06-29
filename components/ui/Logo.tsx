import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoMark({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/brand/pagelelo-icon.png"
      alt=""
      width={size}
      height={size}
      priority
      aria-hidden="true"
      className={cn("shrink-0 object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function Logo({
  size = 34,
  className,
  showWordmark = true,
}: {
  size?: number;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {showWordmark && (
        <span
          className="font-bold tracking-tight leading-none"
          style={{ fontSize: size * 0.62 }}
        >
          <span className="text-ink">Page</span>
          <span className="text-gradient">lelo</span>
        </span>
      )}
    </div>
  );
}
