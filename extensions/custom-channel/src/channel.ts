import type { ChannelPlugin } from "openclaw/plugin-sdk";
import type { CustomChannelResolvedAccount } from "./types.js";
import { customChannelOutbound } from "./outbound.js";

const meta = {
  id: "custom-channel",
  label: "Custom channel",
  selectionLabel: "Custom channel (plugin)",
  docsPath: "/channels/custom-channel",
  docsLabel: "custom-channel",
  blurb: "Simple text + media channel for custom integrations.",
  order: 120,
  quickstartAllowFrom: false,
} as const;

export const customChannelPlugin: ChannelPlugin<CustomChannelResolvedAccount> = {
  id: "custom-channel",
  meta,
  capabilities: {
    chatTypes: ["direct", "group"],
    media: true,
    polls: false,
    reactions: false,
    threads: false,
  },
  // Minimal config adapter: treat a single logical account as always configured/enabled.
  config: {
    listAccountIds: () => ["default"],
    resolveAccount: (_cfg, accountId) => ({
      accountId: accountId ?? "default",
      enabled: true,
      configured: true,
      name: "Custom channel",
    }),
    defaultAccountId: () => "default",
    isConfigured: () => true,
    describeAccount: (account) => ({
      accountId: account.accountId,
      name: account.name ?? "Custom channel",
      enabled: account.enabled,
      configured: account.configured,
    }),
  },
  outbound: customChannelOutbound,
  // Gateway adapter is intentionally minimal for now. It can be extended
  // later to start listeners or attach to a custom UI/event source.
  gateway: {
    async startAccount() {
      // No background connection required for this logical channel.
      return;
    },
    async stopAccount() {
      return;
    },
  },
};
