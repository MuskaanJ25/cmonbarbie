import { MessageCircleHeart } from "lucide-react";

function EmptyState() {
  return (
    <div className="mx-auto w-full max-w-3xl rounded-3xl border border-white/50 bg-white/75 p-6 shadow-xl backdrop-blur">
      <div className="flex items-center gap-3 text-glam-700">
        <MessageCircleHeart className="h-6 w-6" />
        <p className="text-base">No messages found in this channel yet.</p>
      </div>
    </div>
  );
}

export default EmptyState;
