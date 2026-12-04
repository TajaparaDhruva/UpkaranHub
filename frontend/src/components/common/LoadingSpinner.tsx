
import { Loader2 } from "lucide-react";

type LoadingSpinnerProps = {
  size?: "small" | "medium" | "large";
  text?: string;
  fullScreen?: boolean;
  className?: string;
};

const sizeStyles = {
  small: "h-5 w-5",
  medium: "h-8 w-8",
  large: "h-12 w-12",
};

export default function LoadingSpinner({
  size = "medium",
  text = "Loading...",
  fullScreen = false,
  className = "",
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        flex flex-col items-center justify-center gap-3
        ${fullScreen ? "min-h-screen" : "py-10"}
        ${className}
      `}
    >
      <Loader2
        className={`${sizeStyles[size]} animate-spin text-[#34483C]`}
      />

      {text && (
        <p className="text-sm font-medium text-[#87917A]">
          {text}
        </p>
      )}

      <span className="sr-only">{text}</span>
    </div>
  );
}
