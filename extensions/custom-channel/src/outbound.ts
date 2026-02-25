import type { ReplyPayload } from "../../src/auto-reply/types.js";
import type {
  ChannelOutboundAdapter,
  ChannelOutboundContext,
} from "../../src/channels/plugins/types.adapters.js";

export type CustomChannelMediaItem = {
  url: string;
  mimeType?: string;
  kind?: "image" | "video" | "unknown";
};

export type CustomChannelOutboundEnvelope = {
  text?: string;
  media?: CustomChannelMediaItem[];
  replyToId?: string | null;
  isError?: boolean;
  channelData?: ReplyPayload["channelData"];
};

function buildMediaKind(url: string, mimeType?: string): CustomChannelMediaItem["kind"] {
  if (mimeType?.startsWith("image/")) {
    return "image";
  }
  if (mimeType?.startsWith("video/")) {
    return "video";
  }
  const lowered = url.toLowerCase();
  if (
    lowered.endsWith(".png") ||
    lowered.endsWith(".jpg") ||
    lowered.endsWith(".jpeg") ||
    lowered.endsWith(".webp")
  ) {
    return "image";
  }
  if (
    lowered.endsWith(".mp4") ||
    lowered.endsWith(".mov") ||
    lowered.endsWith(".webm") ||
    lowered.endsWith(".mkv")
  ) {
    return "video";
  }
  return "unknown";
}

function collectMediaFromContext(
  ctx: ChannelOutboundContext,
): CustomChannelMediaItem[] | undefined {
  const urls: string[] = [];
  if (ctx.mediaUrl) {
    urls.push(ctx.mediaUrl);
  }
  const media: CustomChannelMediaItem[] = [];
  for (const url of urls) {
    media.push({
      url,
      kind: buildMediaKind(url),
    });
  }
  return media.length ? media : undefined;
}

/**
 * Basic outbound adapter that collapses text + media into a simple JSON
 * envelope that downstream UIs or callers can interpret. This keeps the
 * transport-agnostic mapping in one place; actual delivery is left to the
 * caller via deps or higher-level wiring.
 */
export const customChannelOutbound: ChannelOutboundAdapter = {
  deliveryMode: "gateway",
  async sendText(ctx) {
    const envelope: CustomChannelOutboundEnvelope = {
      text: ctx.text,
      media: collectMediaFromContext(ctx),
      replyToId: ctx.replyToId ?? null,
      isError: false,
    };

    ctx.deps?.log?.debug?.("custom-channel:sendText", envelope);
    // Visible for testing: print reply when delivered via custom-channel
    process.stdout.write(`[custom-channel] ${JSON.stringify(envelope)}\n`);

    return { ok: true };
  },
  async sendMedia(ctx) {
    const media = collectMediaFromContext(ctx) ?? [];
    const envelope: CustomChannelOutboundEnvelope = {
      text: ctx.text,
      media,
      replyToId: ctx.replyToId ?? null,
      isError: false,
    };

    ctx.deps?.log?.debug?.("custom-channel:sendMedia", envelope);
    process.stdout.write(`[custom-channel] ${JSON.stringify(envelope)}\n`);

    return { ok: true };
  },
};
