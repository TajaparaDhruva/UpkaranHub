
import { Search, X } from "lucide-react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

export default function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  disabled = false,
  className = "",
}: SearchInputProps) {
  return (
    <div className={`relative w-full ${className}`}>
      <Search
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
      />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={placeholder}
        className="w-full rounded-xl border border-[#E5DDCE] bg-white py-3 pl-11 pr-11 text-sm text-[#292D28] outline-none transition placeholder:text-[#A7A193] focus:border-[#34483C] focus:ring-2 focus:ring-[#34483C]/10 disabled:cursor-not-allowed disabled:opacity-60"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          disabled={disabled}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#87917A] transition hover:text-[#292D28]"
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}
