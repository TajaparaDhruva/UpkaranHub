
import {
  CheckCircle2,
  Clock,
  XCircle,
  PackageCheck,
  AlertCircle,
  Ban,
} from "lucide-react";

type Status =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Completed"
  | "Available"
  | "Unavailable"
  | "Cancelled";

type StatusBadgeProps = {
  status: Status;
  className?: string;
};

const statusConfig: Record<
  Status,
  {
    label: string;
    className: string;
    icon: typeof Clock;
  }
> = {
  Pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },

  Approved: {
    label: "Approved",
    className: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },

  Rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },

  Completed: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    icon: PackageCheck,
  },

  Available: {
    label: "Available",
    className: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },

  Unavailable: {
    label: "Unavailable",
    className: "bg-gray-100 text-gray-600 border-gray-200",
    icon: AlertCircle,
  },

  Cancelled: {
    label: "Cancelled",
    className: "bg-gray-100 text-gray-600 border-gray-200",
    icon: Ban,
  },
};

export default function StatusBadge({
  status,
  className = "",
}: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full border px-3 py-1.5
        text-xs font-medium
        ${config.className}
        ${className}
      `}
    >
      <Icon size={14} />
      {config.label}
    </span>
  );
}
