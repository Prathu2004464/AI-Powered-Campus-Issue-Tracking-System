import { ReactNode } from "react";
import { Sparkles } from "lucide-react";

interface WelcomeBannerProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export default function WelcomeBanner({
  title,
  subtitle,
  action,
}: WelcomeBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-xl">

      <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-white/10 blur-3xl"></div>

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <div className="mb-4 inline-flex rounded-full bg-white/20 px-4 py-2">
            <Sparkles size={18} />
          </div>

          <h1 className="text-4xl font-bold">
            {title}
          </h1>

          <p className="mt-3 max-w-xl text-blue-100">
            {subtitle}
          </p>

        </div>

        {action && (
          <div>
            {action}
          </div>
        )}

      </div>

    </div>
  );
}