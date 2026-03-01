import type { Plugin } from "@opencode-ai/plugin"

export const MyPlugin: Plugin = async ({ project, client, $, directory, worktree }) => {
  await client.app.log({
    body: {
      service: "my-plugin",
      level: "info",
      message: "Plugin initialized",
    },
  })

  return {
    "session.idle": async (event) => {
      await client.app.log({
        body: {
          service: "my-plugin",
          level: "info",
          message: "Session went idle",
          extra: { sessionId: event.sessionId },
        },
      })
    },

    "tool.execute.before": async (input, output) => {
      if (input.tool === "bash") {
        await client.app.log({
          body: {
            service: "my-plugin",
            level: "debug",
            message: "Bash command about to execute",
            extra: { command: output.args.command },
          },
        })
      }
    },

    "tool.execute.after": async (input, output) => {
      if (input.tool === "bash") {
        await client.app.log({
          body: {
            service: "my-plugin",
            level: "debug",
            message: "Bash command completed",
          },
        })
      }
    },
  }
}