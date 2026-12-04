
"use client";

import {
  forwardRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { Eye, EyeOff } from "lucide-react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  containerClassName?: string;
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      leftIcon,
      containerClassName = "",
      className = "",
      type = "text",
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";
    const inputType =
      isPassword && showPassword ? "text" : type;

    return (
      <div className={`w-full ${containerClassName}`}>
        {label && (
          <label
            htmlFor={id}
            className="mb-2 block text-sm font-medium text-[#292D28]"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            type={inputType}
            aria-invalid={Boolean(error)}
            aria-describedby={error && id ? `${id}-error` : undefined}
            className={`
              w-full rounded-xl border bg-white px-4 py-3
              text-sm text-[#292D28] outline-none transition
              placeholder:text-[#B7A187]
              focus:ring-2 focus:ring-[#87917A]/20
              disabled:cursor-not-allowed disabled:bg-[#F7F1E7]
              ${leftIcon ? "pl-11" : ""}
              ${isPassword ? "pr-12" : ""}
              ${
                error
                  ? "border-red-500 focus:border-red-500"
                  : "border-[#E5DDCE] focus:border-[#87917A]"
              }
              ${className}
            `}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#87917A] hover:text-[#34483C]"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          )}
        </div>

        {error && (
          <p
            id={id ? `${id}-error` : undefined}
            role="alert"
            className="mt-2 text-xs text-red-600"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
