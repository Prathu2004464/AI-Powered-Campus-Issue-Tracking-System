import {
  forwardRef,
  InputHTMLAttributes,
  useState,
} from "react";
import {
  Eye,
  EyeOff,
} from "lucide-react";

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      className = "",
      type,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] =
      useState(false);

    const isPassword = type === "password";

    return (
      <div className="space-y-2">

        {label && (
          <label className="block text-sm font-semibold text-gray-700">
            {label}

            {props.required && (
              <span className="ml-1 text-red-500">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative">

          <input
            ref={ref}
            type={
              isPassword
                ? showPassword
                  ? "text"
                  : "password"
                : type
            }
            className={`
              w-full
              rounded-2xl
              border
              bg-white
              px-4
              py-3
              text-sm
              text-gray-700
              placeholder:text-gray-400

              shadow-sm

              transition-all
              duration-300

              focus:border-blue-500
              focus:ring-4
              focus:ring-blue-100
              focus:outline-none

              disabled:bg-gray-100
              disabled:cursor-not-allowed

              ${
                error
                  ? "border-red-400 focus:ring-red-100 focus:border-red-500"
                  : "border-gray-200"
              }

              ${isPassword ? "pr-12" : ""}

              ${className}
            `}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() =>
                setShowPassword(!showPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition"
            >
              {showPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-500 font-medium">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;