import { ChevronDown } from "lucide-react";

interface FilterDropdownProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  label?: string;
}

export default function FilterDropdown({
  value,
  options,
  onChange,
  label,
}: FilterDropdownProps) {
  return (
    <div className="flex flex-col gap-2">

      {label && (
        <label className="text-sm font-semibold text-gray-700">
          {label}
        </label>
      )}

      <div className="relative">

        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            w-full
            appearance-none
            rounded-2xl
            border
            border-gray-200
            bg-white
            px-4
            py-3
            shadow-sm
            outline-none
            transition
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          "
        >
          {options.map((option) => (
            <option
              key={option}
              value={option}
            >
              {option}
            </option>
          ))}
        </select>

        <ChevronDown
          size={18}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />

      </div>
    </div>
  );
}