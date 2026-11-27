import { Search } from "lucide-react";


interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
}: SearchBarProps) {
  return (
    <div className="relative w-full">
      <Search
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
      />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="
          w-full
          rounded-2xl
          border
          border-gray-200
          bg-white
          py-3
          pl-11
          pr-4
          text-sm
          shadow-sm
          transition
          duration-300
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-100
          outline-none
        "
      />
    </div>
  );
}