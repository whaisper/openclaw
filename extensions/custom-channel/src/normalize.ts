import type { MsgContext } from "../../src/auto-reply/templating.js";
import type { CustomInboundMessage, CustomInboundImage } from "./types.js";

function normalizeImages(images: CustomInboundImage[] | undefined) {
  const paths: string[] = [];
  const urls: string[] = [];
  const types: string[] = [];

  for (const image of images ?? []) {
    if (image.path) {
      paths.push(image.path);
    }
    if (image.url) {
      urls.push(image.url);
    }
    if (image.mimeType) {
      types.push(image.mimeType);
    }
  }

  return {
    mediaPath: paths[0],
    mediaUrl: urls[0],
    mediaType: types[0],
    mediaPaths: paths.length ? paths : undefined,
    mediaUrls: urls.length ? urls : undefined,
    mediaTypes: types.length ? types : undefined,
  } as const;
}

/**
 * Build a MsgContext from a simple custom inbound message payload.
 *
 * This keeps the mapping explicit so that media-understanding and routing
 * can rely on the same fields used by core channels (Body/RawBody, Media*,
 * OriginatingChannel/OriginatingTo, From/To, SessionKey).
 */
export function buildMsgContextFromCustomInbound(
  input: CustomInboundMessage,
  options?: {
    channelId?: string;
  },
): MsgContext {
  const { text, images, from, to, sessionKey } = input;
  const { channelId = "custom-channel" } = options ?? {};

  const media = normalizeImages(images);

  const ctx: MsgContext = {
    Body: text,
    RawBody: text,
    BodyForCommands: text,
    From: from,
    To: to,
    SessionKey: sessionKey,
    OriginatingChannel: channelId,
    OriginatingTo: to,
  };

  if (media.mediaPath) {
    ctx.MediaPath = media.mediaPath;
  }
  if (media.mediaUrl) {
    ctx.MediaUrl = media.mediaUrl;
  }
  if (media.mediaType) {
    ctx.MediaType = media.mediaType;
  }
  if (media.mediaPaths) {
    ctx.MediaPaths = media.mediaPaths;
  }
  if (media.mediaUrls) {
    ctx.MediaUrls = media.mediaUrls;
  }
  if (media.mediaTypes) {
    ctx.MediaTypes = media.mediaTypes;
  }

  return ctx;
}
