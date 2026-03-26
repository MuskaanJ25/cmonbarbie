import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

function LoadingState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-3xl rounded-3xl border border-white/50 bg-white/70 p-6 shadow-xl backdrop-blur"
    >
      <div className="flex min-h-[44px] items-center gap-3 text-barbie-700">
        <Sparkles className="h-5 w-5 animate-pulse" />
        <p className="text-base font-medium">Loading Slack messages...</p>
      </div>
    </motion.div>
  );
}

export default LoadingState;
