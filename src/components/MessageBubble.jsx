import clsx from "clsx";
import { Bot } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

function formatTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return format(date, "h:mm a");
}

function MessageBubble({ message, index }) {
  const isBot = message.isBot;
  const bubbleClass = isBot
    ? "rounded-2xl rounded-tl-md bg-glam-100 text-zinc-900"
    : "rounded-2xl rounded-tl-md bg-barbie-100 text-zinc-900";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.015, 0.35), duration: 0.35 }}
      className="flex gap-3"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-barbie-400 to-glam-500 text-white shadow">
        {message.userAvatar ? (
          <img src={message.userAvatar} alt={message.userName} className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-semibold">{(message.userName || "?").slice(0, 1).toUpperCase()}</span>
        )}
      </div>
      <div className="min-w-0">
        <div className={clsx("max-w-[75vw] p-3 shadow-sm md:max-w-2xl", bubbleClass)}>
          <div className="mb-1 flex items-center gap-2">
            <p className="text-base font-semibold text-barbie-700">{message.userName}</p>
            {isBot ? <Bot className="h-4 w-4 text-glam-600" aria-label="Bot message" /> : null}
          </div>
          <p className="whitespace-pre-wrap break-words text-base leading-relaxed">
            {message.text || <span className="italic text-zinc-500">(No text content)</span>}
          </p>
        </div>
        <p className="mt-1 text-sm text-zinc-600">{formatTime(message.sentAt)}</p>
      </div>
    </motion.article>
  );
}

export default MessageBubble;
