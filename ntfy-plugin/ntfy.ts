import type { Plugin } from "@opencode-ai/plugin"

interface NtfyConfig {
  url: string
  topic: string
  token?: string
}

function getNtfyConfig(): NtfyConfig | null {
  const topic = process.env.NTFY_TOPIC
  if (!topic) {
    return null
  }

  return {
    url: process.env.NTFY_URL || "https://ntfy.sh",
    topic,
    token: process.env.NTFY_TOKEN,
  }
}

async function sendNotification(
  config: NtfyConfig,
  title: string,
  message: string,
  priority: "min" | "low" | "default" | "high" | "max" = "default",
) {
  const url = `${config.url}/${config.topic}`

  const headers: Record<string, string> = {
    "Content-Type": "text/plain",
    Title: title,
    Priority: priority,
  }

  if (config.token) {
    headers.Authorization = `Bearer ${config.token}`
  }

  await fetch(url, {
    method: "POST",
    headers,
    body: message,
  })
}

export const NtfyPlugin: Plugin = async () => {
  const config = getNtfyConfig()

  if (!config) {
    return {}
  }

  return {
    event: async ({ event }) => {
      if (event.type === "session.idle") {
        await sendNotification(
          config,
          "OpenCode: Task Complete",
          `Session ${event.properties.sessionID} is idle and waiting for input.`,
          "default",
        )
      }

      if (event.type === "session.error") {
        const error = event.properties.error
        const errorMsg = error && "message" in error ? error.message : "Unknown error"
        await sendNotification(
          config,
          "OpenCode: Error",
          `Session ${event.properties.sessionID || "unknown"} encountered an error: ${errorMsg}`,
          "high",
        )
      }
    },
  }
}