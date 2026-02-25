### Custom Channel Plugin doc (draft)

Here’s a complete doc you can drop into `docs/plugins/custom-channel.md` (and optionally link from `docs/channels/index` later):

````md
---
summary: "Custom channel plugin: local dev channel for testing agents and media (install + config + CLI)"
read_when:
  - You want to test a simple, local-only channel
  - You are developing or debugging the custom-channel plugin
title: "Custom Channel Plugin"
---

# Custom Channel (plugin)

`custom-channel` is a simple, local-only channel plugin for OpenClaw.

It’s meant for **development and testing**:

- Send messages into OpenClaw from the CLI
- See how your agent replies (text + media) without wiring up WhatsApp/Telegram/etc
- Exercise routing, pairing, and media pipelines against a trivial channel

## Where it runs

This plugin runs **inside the Gateway process**.

If you use a remote Gateway, install/configure it on the **machine running the Gateway**, then restart the Gateway.

---

## Install

### Option A: from npm (when published)

```bash
# Global install
openclaw plugins install @openclaw/custom-channel
```
````

If you’re running from source with `pnpm`:

```bash
pnpm openclaw plugins install @openclaw/custom-channel
```

Restart the Gateway afterwards.

### Option B: from local folder (dev from this repo)

From the repo root:

```bash
# Install plugin from local extension folder
pnpm openclaw plugins install ./extensions/custom-channel

# Install plugin dependencies
cd ./extensions/custom-channel
pnpm install
```

Then restart the Gateway.

Details: [Plugins](/tools/plugin)

---

## Config

Channel config lives under `channels["custom-channel"]` (not under `plugins.entries.*`).

Minimal config:

```json5
{
  channels: {
    "custom-channel": {
      enabled: true,
      // Optional: pair DMs before allowing traffic
      dmPolicy: "pairing",
    },
  },
}
```

Common options:

```json5
{
  channels: {
    "custom-channel": {
      enabled: true,

      // DM pairing/allowlist (same semantics as other channels)
      dmPolicy: "pairing", // "pairing" | "open" | "disabled"
      allowFrom: ["me"], // your dev identity, arbitrary string

      // Group behavior (if you model groups/threads in your plugin)
      groupPolicy: "allowlist", // "allowlist" | "open" | "disabled"
      groupAllowFrom: ["me"], // who may trigger in groups
    },
  },
}
```

Restart the Gateway after editing `~/.openclaw/openclaw.json`.

---

## CLI usage

### Send messages into the custom channel

Once the plugin is installed and the channel is enabled:

```bash
# From global install
openclaw message send \
  --channel custom-channel \
  --target me \
  --message "Hello from custom-channel"

# From source checkout (pnpm)
pnpm openclaw message send \
  --channel custom-channel \
  --target me \
  --message "Hello from custom-channel"
```

- **`--channel custom-channel`**: selects the custom channel plugin
- **`--target`**: arbitrary peer/thread id (your plugin decides what this means)
- **`--message`**: text content

### Talk to the agent and deliver back via custom-channel

```bash
pnpm openclaw agent \
  --agent main \
  --message "What is 2+2?" \
  --reply-channel custom-channel \
  --reply-to me \
  --deliver
```

- `--reply-channel custom-channel`: route the reply through the custom channel
- `--reply-to me`: the same `target` id you used previously

You should see the plugin receive an outbound message for `target="me"`.

### Channel status and pairing

```bash
# Probe all channels, including custom-channel
pnpm openclaw channels status --probe

# Approve a new sender if dmPolicy="pairing"
pnpm openclaw pairing list
pnpm openclaw pairing approve custom-channel <code>
```

---

## How it fits into OpenClaw

- **Message model**: `custom-channel` normalizes inbound messages into `MsgContext`
  (text + optional media), just like built-in channels.
- **Replies**: the plugin implements `ChannelOutboundAdapter` to render
  `ReplyPayload` (text and media) back to your custom surface.
- **Routing**: you can select `custom-channel` in `agent.routes`, or just rely on
  the default routing where replies go back to the channel they came from.
- **Safety**: access control (`dmPolicy`, `allowFrom`, `groupPolicy`) works the
  same way as for built-in channels (WhatsApp/Telegram/etc).

---

## Quick start from scratch

1. Install OpenClaw (global):

   ```bash
   npm install -g openclaw@latest
   openclaw onboard --install-daemon
   ```

2. Install the plugin (dev from this repo):

   ```bash
   # in the repo root
   pnpm openclaw plugins install ./extensions/custom-channel
   cd extensions/custom-channel && pnpm install
   ```

3. Enable the channel in `~/.openclaw/openclaw.json`:

   ```json5
   {
     channels: {
       "custom-channel": {
         enabled: true,
         dmPolicy: "pairing",
         allowFrom: ["me"],
       },
     },
   }
   ```

4. Restart the Gateway:

   ```bash
   # from source
   pnpm openclaw gateway run --bind loopback
   ```

5. Send a test message and get a reply:

   ```bash
   pnpm openclaw message send \
     --channel custom-channel \
     --target me \
     --message "Hello from custom-channel"

   pnpm openclaw agent \
     --agent main \
     --message "What is 2+2?" \
     --reply-channel custom-channel \
     --reply-to me \
     --deliver
   ```

If you’d like, I can next tailor this doc to your exact `extensions/custom-channel` fields (e.g. any extra config flags, media support, or special CLI subcommands).
