import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";
import { customChannelPlugin } from "./src/channel.js";

const plugin = {
  id: "custom-channel",
  name: "Custom channel",
  description: "Custom text + media channel plugin",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.registerChannel({ plugin: customChannelPlugin });
  },
};

export default plugin;
