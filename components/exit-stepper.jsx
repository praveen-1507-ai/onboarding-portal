import { Check, X } from "lucide-react";

const circle = {
  done: "bg-green-600 text-white",
  current: "bg-slate-900 text-white",
  pending: "bg-slate-200 text-slate-500",
  rejected: "bg-red-600 text-white",
};

export default function ExitStepper({ steps }) {
  return (
    <div className="overflow-x-auto">
      <ol className="flex min-w-[560px] items-start">
        {steps.map((s, i) => (
          <li
            key={s.label}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {i > 0 && (
              <span
                className={`absolute left-[-50%] top-4 h-0.5 w-full ${
                  steps[i - 1].state === "done" ? "bg-green-500" : "bg-slate-200"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${circle[s.state]}`}
            >
              {s.state === "done" ? (
                <Check className="h-4 w-4" />
              ) : s.state === "rejected" ? (
                <X className="h-4 w-4" />
              ) : (
                i + 1
              )}
            </span>
            <span
              className={`mt-2 text-xs font-medium ${
                s.state === "pending" ? "text-slate-400" : "text-slate-900"
              }`}
            >
              {s.label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}