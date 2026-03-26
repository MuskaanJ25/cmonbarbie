import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import ChatHeader from "./components/ChatHeader";
import ErrorState from "./components/ErrorState";
import LoadingState from "./components/LoadingState";
import EmptyState from "./components/EmptyState";
import MessageBubble from "./components/MessageBubble";

function App() {
  const [channelInput, setChannelInput] = useState("product");
  const [messages, setMessages] = useState([]);
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError("");

        const { data } = await axios.get("/api/slack/product-messages", {
          params: { channel: channelInput || "product" },
        });

        setMessages(Array.isArray(data?.messages) ? data.messages : []);
        setChannel(data?.channel || null);
      } catch (err) {
        setError(err?.response?.data?.error || err?.response?.data?.detail || err?.message || "Unknown error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [channelInput]
  );

  useEffect(() => {
    loadMessages(false);
  }, [loadMessages]);

  const subtitle = useMemo(() => {
    if (!channel) return "#product";
    return `#${channel.name}`;
  }, [channel]);

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 md:px-6 md:py-10">
      <div className="glitter-overlay pointer-events-none absolute inset-0 opacity-45" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative mx-auto flex w-full max-w-4xl flex-col gap-5"
      >
        <ChatHeader
          channelInput={channelInput}
          onChannelInput={setChannelInput}
          onRefresh={() => loadMessages(true)}
          refreshing={refreshing}
          messageCount={messages.length}
        />

        <section className="rounded-3xl border border-white/60 bg-white/70 p-4 shadow-xl backdrop-blur md:p-6">
          <div className="mb-4 border-b border-barbie-200/60 pb-3">
            <p className="text-base font-semibold text-barbie-700">{subtitle}</p>
            {channel?.topic ? <p className="mt-1 text-base text-zinc-600">{channel.topic}</p> : null}
          </div>

          {loading ? <LoadingState /> : null}
          {!loading && error ? <ErrorState message={error} onRetry={() => loadMessages(false)} /> : null}
          {!loading && !error && messages.length === 0 ? <EmptyState /> : null}

          {!loading && !error && messages.length > 0 ? (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <MessageBubble key={message.id || `${message.ts}-${index}`} message={message} index={index} />
              ))}
            </div>
          ) : null}
        </section>
      </motion.div>
    </main>
  );
}

export default App;
