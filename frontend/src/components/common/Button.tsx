
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[#34483C] text-white hover:bg-[#293A30]",
  secondary:
    "bg-[#EFE5D5] text-[#34483C] hover:bg-[#E5D9C7]",
  outline:
    "border border-[#B7A187] bg-transparent text-[#34483C] hover:bg-[#EFE5D5]",
  danger:
    "bg-red-600 text-white hover:bg-red-700",
};

export default function Button({
  children,
  variant = "primary",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl px-5 py-3
        text-sm font-medium
        transition duration-200
        focus:outline-none focus:ring-2 focus:ring-[#87917A]/40
        disabled:cursor-not-allowed disabled:opacity-50
        ${variantStyles[variant]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
      {...props}
    >
      {loading && <Loader2 size={17} className="animate-spin" />}
      {children}
    </button>
  );
}
