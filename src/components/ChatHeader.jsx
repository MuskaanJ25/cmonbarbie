import { Hash, RefreshCcw, Sparkles } from "lucide-react";

function ChatHeader({ channelInput, onChannelInput, onRefresh, refreshing, messageCount }) {
  return (
    <header className="space-y-4 rounded-3xl border border-white/60 bg-gradient-to-r from-barbie-600 via-barbie-500 to-glam-500 p-5 text-white shadow-xl">
      <div className="flex items-center gap-3">
        <div className="glitter-overlay flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Barbie Slack Chat</h1>
          <p className="text-base text-white/90">All your channel messages in one sparkly view</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label htmlFor="channel" className="sr-only">
          Slack channel name
        </label>
        <div className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-white/20 px-3 py-2 backdrop-blur">
          <Hash className="h-4 w-4" />
          <input
            id="channel"
            value={channelInput}
            onChange={(event) => onChannelInput(event.target.value)}
            className="w-full bg-transparent text-base text-white placeholder:text-white/80 outline-none"
            placeholder="product"
          />
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="glitter-overlay min-h-[44px] min-w-[44px] rounded-full bg-white/25 px-6 py-2 text-base font-semibold text-white transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:opacity-70"
        >
          <span className="inline-flex items-center gap-2">
            <RefreshCcw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </span>
        </button>
      </div>

      <p className="text-base text-white/90">{messageCount} messages loaded</p>
    </header>
  );
}

export default ChatHeader;
