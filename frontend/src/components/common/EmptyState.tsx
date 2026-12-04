
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export default function EmptyState({
  title,
  description,
  icon,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center
        rounded-2xl border border-dashed border-[#E5DDCE]
        bg-white px-6 py-12 text-center
        ${className}
      `}
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFE5D5] text-[#34483C]">
        {icon || <Inbox size={30} />}
      </div>

      <h3 className="text-lg font-semibold text-[#292D28]">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-[#87917A]">
        {description}
      </p>

      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  );
}
