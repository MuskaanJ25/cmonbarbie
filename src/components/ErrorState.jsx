import { AlertTriangle } from "lucide-react";

function ErrorState({ message, onRetry }) {
  return (
    <div className="mx-auto w-full max-w-3xl rounded-3xl border border-white/50 bg-white/75 p-6 shadow-xl backdrop-blur">
      <div className="flex items-start gap-3 text-barbie-700">
        <AlertTriangle className="mt-1 h-5 w-5 shrink-0" />
        <div className="space-y-3">
          <p className="text-base font-semibold">Could not load messages</p>
          <p className="text-base text-zinc-700">{message}</p>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] min-w-[44px] rounded-full bg-barbie-600 px-5 py-2 text-base font-semibold text-white transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

export default ErrorState;
