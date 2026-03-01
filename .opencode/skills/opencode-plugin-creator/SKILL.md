---
name: opencode-plugin-creator
description: Create OpenCode plugins with event hooks, custom tools, and shell environment injection. Use when building new plugins, modifying existing plugins, or when the user mentions plugin development.
license: MIT
compatibility: opencode
---

## What I Do

Help you create OpenCode plugins that can:
- Hook into events (session, tool, file, message, etc.)
- Add custom tools for AI to use
- Inject environment variables into shells
- Customize session compaction behavior

## When to Use Me

- User asks to create a new OpenCode plugin
- User wants to modify an existing plugin
- User mentions "plugin" in context of OpenCode
- User needs to add custom tools to OpenCode
- User wants to intercept or modify OpenCode behavior

## Plugin Locations

Place plugins in one of these directories:
- `.opencode/plugins/` - Project-level (loaded for this project only)
- `~/.config/opencode/plugins/` - Global (loaded for all projects)

Or publish to npm and add to `opencode.json`:
```json
{
  "plugin": ["my-plugin-name", "@scope/my-plugin"]
}
```

## Quick Start

A plugin is a JavaScript/TypeScript module that exports functions returning hook objects:

```javascript
export const MyPlugin = async ({ project, client, $, directory, worktree }) => {
  return {
    "session.idle": async (event) => {
      console.log("Session completed!")
    },
  }
}
```

## Step-by-Step Guide

### 1. Create the plugin file

Create `.opencode/plugins/my-plugin.js` (or `.ts` for TypeScript).

### 2. Export a plugin function

The function receives a context object with:
- `project` - Current project information
- `directory` - Current working directory
- `worktree` - Git worktree path
- `client` - OpenCode SDK client
- `$` - Bun shell API for commands

### 3. Return hooks object

Return an object mapping event names to handlers:

```javascript
export const MyPlugin = async (ctx) => {
  return {
    "tool.execute.before": async (input, output) => {
      // Modify tool input before execution
    },
    "tool.execute.after": async (input, output) => {
      // React after tool execution
    },
  }
}
```

### 4. TypeScript support

For TypeScript, import types:

```typescript
import type { Plugin } from "@opencode-ai/plugin"

export const MyPlugin: Plugin = async (ctx) => {
  return {
    // Type-safe hooks
  }
}
```

## Common Patterns

### Block certain file reads

```javascript
"tool.execute.before": async (input, output) => {
  if (input.tool === "read" && output.args.filePath.includes(".env")) {
    throw new Error("Cannot read .env files")
  }
}
```

### Inject environment variables

```javascript
"shell.env": async (input, output) => {
  output.env.MY_VAR = "value"
}
```

### Send notifications on session idle

```javascript
"session.idle": async (event) => {
  // Run notification command
}
```

### Add custom tools

```javascript
import { tool } from "@opencode-ai/plugin"

export const MyPlugin = async (ctx) => {
  return {
    tool: {
      mytool: tool({
        description: "Does something useful",
        args: {
          input: tool.schema.string(),
        },
        async execute(args, context) {
          return `Result: ${args.input}`
        },
      }),
    },
  }
}
```

## Templates

Copy these templates to get started:

- **Basic plugin (TS)**: `assets/template-basic.ts`
- **Basic plugin (JS)**: `assets/template-basic.js`
- **Custom tool (TS)**: `assets/template-tool.ts`
- **Custom tool (JS)**: `assets/template-tool.js`

## Full API Reference

See [references/REFERENCE.md](references/REFERENCE.md) for:
- Complete event list (30+ events)
- Hook signatures and types
- Custom tools API
- Logging with `client.app.log()`
- Compaction hooks