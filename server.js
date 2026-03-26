import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { proxy, slack } from "./pipedream.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/__via/telemetry", (req, res) => {
  const logDir = "/var/log/via";
  fs.mkdirSync(logDir, { recursive: true });
  const events = Array.isArray(req.body) ? req.body : [req.body];
  for (const event of events) {
    const line = JSON.stringify(event) + "\n";
    fs.appendFileSync(path.join(logDir, "telemetry.jsonl"), line);
    if (event.type === "error" || (event.type === "console" && event.level === "error")) {
      fs.appendFileSync(path.join(logDir, "errors.jsonl"), line);
    }
  }
  res.json({ ok: true });
});

function normalizeChannelName(name = "") {
  return name.replace(/^#/, "").trim().toLowerCase();
}

async function fetchAllChannelMessages(channelId) {
  const allMessages = [];
  let cursor = "";
  let pageCount = 0;

  while (pageCount < 20) {
    const targetUrl = `https://slack.com/api/conversations.history?channel=${encodeURIComponent(channelId)}&limit=200${
      cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""
    }`;
    const data = await proxy("slack", targetUrl);
    const pageMessages = Array.isArray(data?.messages) ? data.messages : [];
    allMessages.push(...pageMessages);

    cursor = data?.response_metadata?.next_cursor || "";
    pageCount += 1;
    if (!cursor) break;
  }

  return allMessages;
}

app.get("/api/slack/product-messages", async (req, res) => {
  try {
    const requestedName = normalizeChannelName(String(req.query.channel || "product"));
    const channels = await slack.getChannels(200);

    const exact = channels.find((channel) => normalizeChannelName(channel?.name) === requestedName);
    const contains = channels.find((channel) => normalizeChannelName(channel?.name).includes(requestedName));
    const fallback = channels.find((channel) => normalizeChannelName(channel?.name).includes("product"));
    const channel = exact || contains || fallback;

    if (!channel?.id) {
      return res.status(404).json({
        error: `No Slack channel found matching '${requestedName}'`,
        availableChannels: channels.slice(0, 60).map((c) => c?.name).filter(Boolean),
      });
    }

    const rawMessages = await fetchAllChannelMessages(channel.id);
    const userIds = [...new Set(rawMessages.map((m) => m?.user).filter(Boolean))];
    const users = await Promise.all(
      userIds.map(async (userId) => {
        try {
          const user = await slack.getUserInfo(userId);
          return [userId, user];
        } catch (error) {
          return [userId, null];
        }
      })
    );
    const userMap = new Map(users);

    const messages = rawMessages
      .slice()
      .reverse()
      .map((message) => {
        const user = message?.user ? userMap.get(message.user) : null;
        const tsNum = Number(message?.ts || 0);
        const userName =
          user?.profile?.display_name ||
          user?.profile?.real_name ||
          user?.real_name ||
          message?.username ||
          (message?.bot_id ? "Slack Bot" : "Unknown User");

        return {
          id: message?.client_msg_id || message?.ts || `${Math.random()}`,
          text: message?.text || "",
          ts: message?.ts || "",
          sentAt: Number.isFinite(tsNum) && tsNum > 0 ? new Date(tsNum * 1000).toISOString() : null,
          userId: message?.user || null,
          userName,
          userAvatar:
            user?.profile?.image_72 ||
            user?.profile?.image_48 ||
            user?.profile?.image_32 ||
            null,
          isBot: Boolean(message?.bot_id || message?.subtype === "bot_message"),
          subtype: message?.subtype || null,
        };
      });

    res.json({
      channel: {
        id: channel.id,
        name: channel.name,
        topic: channel?.topic?.value || "",
        purpose: channel?.purpose?.value || "",
      },
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Slack API error:", error?.message || error);
    res.status(500).json({
      error: "Failed to fetch Slack messages",
      detail: error?.message || "Unknown error",
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Express listening on :${PORT}`));
