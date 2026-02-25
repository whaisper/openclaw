export type CustomInboundImage = {
  /**
   * Local file system path for the image, if available.
   * When set, this will be mapped to MsgContext.MediaPath/MediaPaths.
   */
  path?: string;
  /**
   * Publicly reachable URL for the image, if available.
   * When set, this will be mapped to MsgContext.MediaUrl/MediaUrls.
   */
  url?: string;
  /**
   * Resolved MIME type for the image (e.g. image/png, image/jpeg).
   * Optional but recommended so downstream media handling can distinguish content.
   */
  mimeType?: string;
};

export type CustomInboundMessage = {
  /**
   * Optional text body provided by the user.
   */
  text?: string;
  /**
   * Optional images attached to the message.
   */
  images?: CustomInboundImage[];
  /**
   * Logical sender identifier for routing (e.g. user id).
   */
  from: string;
  /**
   * Logical target identifier for routing (e.g. channel id, conversation id).
   */
  to: string;
  /**
   * Optional explicit session key. When omitted, the router may derive a
   * session from (from, to, channel).
   */
  sessionKey?: string;
};

export type CustomChannelResolvedAccount = {
  accountId: string;
  name?: string;
  enabled: boolean;
  configured: boolean;
};
