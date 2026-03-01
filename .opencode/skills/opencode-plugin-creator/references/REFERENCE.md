# OpenCode Plugin API Reference

## Plugin Context

The plugin function receives a context object:

```typescript
interface PluginContext {
  project: ProjectInfo
  directory: string
  worktree: string
  client: OpenCodeClient
  $: ShellAPI
}
```

### project

Current project information.

### directory

The current working directory.

### worktree

The git worktree path.

### client

OpenCode SDK client. Use for:
- `client.app.log()` - Structured logging

```javascript
await client.app.log({
  body: {
    service: "my-plugin",
    level: "info", // debug | info | warn | error
    message: "Something happened",
    extra: { foo: "bar" },
  },
})
```

### $

Bun's shell API for executing commands. See [Bun Shell docs](https://bun.com/docs/runtime/shell).

```javascript
await $`echo "hello"`
```

---

## Events

### Command Events

#### `command.executed`

Fires after a command is executed.

```javascript
"command.executed": async (event) => {
  console.log(event.command, event.output)
}
```

### File Events

#### `file.edited`

Fires when a file is edited.

```javascript
"file.edited": async (event) => {
  console.log(event.path, event.changes)
}
```

#### `file.watcher.updated`

Fires when the file watcher detects changes.

```javascript
"file.watcher.updated": async (event) => {
  console.log(event.path)
}
```

### Installation Events

#### `installation.updated`

Fires when installation state changes.

```javascript
"installation.updated": async (event) => {
  console.log(event)
}
```

### LSP Events

#### `lsp.client.diagnostics`

Fires when LSP diagnostics are received.

```javascript
"lsp.client.diagnostics": async (event) => {
  console.log(event.diagnostics)
}
```

#### `lsp.updated`

Fires when LSP state updates.

```javascript
"lsp.updated": async (event) => {
  console.log(event)
}
```

### Message Events

#### `message.part.removed`

Fires when a message part is removed.

```javascript
"message.part.removed": async (event) => {
  console.log(event.messageId, event.partId)
}
```

#### `message.part.updated`

Fires when a message part is updated.

```javascript
"message.part.updated": async (event) => {
  console.log(event.messageId, event.partId, event.changes)
}
```

#### `message.removed`

Fires when a message is removed.

```javascript
"message.removed": async (event) => {
  console.log(event.messageId)
}
```

#### `message.updated`

Fires when a message is updated.

```javascript
"message.updated": async (event) => {
  console.log(event.messageId, event.changes)
}
```

### Permission Events

#### `permission.asked`

Fires when a permission prompt is shown.

```javascript
"permission.asked": async (event) => {
  console.log(event.permission, event.context)
}
```

#### `permission.replied`

Fires when a permission prompt is answered.

```javascript
"permission.replied": async (event) => {
  console.log(event.permission, event.granted)
}
```

### Server Events

#### `server.connected`

Fires when the server connects.

```javascript
"server.connected": async (event) => {
  console.log(event)
}
```

### Session Events

#### `session.created`

Fires when a new session is created.

```javascript
"session.created": async (event) => {
  console.log(event.sessionId)
}
```

#### `session.compacted`

Fires when a session is compacted.

```javascript
"session.compacted": async (event) => {
  console.log(event.sessionId)
}
```

#### `session.deleted`

Fires when a session is deleted.

```javascript
"session.deleted": async (event) => {
  console.log(event.sessionId)
}
```

#### `session.diff`

Fires when session diff is generated.

```javascript
"session.diff": async (event) => {
  console.log(event.diff)
}
```

#### `session.error`

Fires when a session encounters an error.

```javascript
"session.error": async (event) => {
  console.log(event.error, event.sessionId)
}
```

#### `session.idle`

Fires when a session becomes idle (AI finished responding).

```javascript
"session.idle": async (event) => {
  console.log(event.sessionId)
  // Good time for notifications or cleanup
}
```

#### `session.status`

Fires when session status changes.

```javascript
"session.status": async (event) => {
  console.log(event.status, event.sessionId)
}
```

#### `session.updated`

Fires when a session is updated.

```javascript
"session.updated": async (event) => {
  console.log(event.sessionId, event.changes)
}
```

### Todo Events

#### `todo.updated`

Fires when the todo list is updated.

```javascript
"todo.updated": async (event) => {
  console.log(event.todos)
}
```

### Shell Events

#### `shell.env`

Fires before shell execution. Use to inject environment variables.

```javascript
"shell.env": async (input, output) => {
  output.env.MY_API_KEY = "secret"
  output.env.PROJECT_ROOT = input.cwd
}
```

Input:
- `cwd` - Current working directory

Output:
- `env` - Object to set environment variables

### Tool Events

#### `tool.execute.before`

Fires before a tool is executed. Use to modify or block execution.

```javascript
"tool.execute.before": async (input, output) => {
  if (input.tool === "bash") {
    // Modify the command
    output.args.command = `time ${output.args.command}`
  }
  if (input.tool === "read" && output.args.filePath.includes(".env")) {
    throw new Error("Cannot read .env files")
  }
}
```

Input:
- `tool` - Tool name

Output:
- `args` - Tool arguments (can be modified)
- Throw error to block execution

#### `tool.execute.after`

Fires after a tool is executed.

```javascript
"tool.execute.after": async (input, output) => {
  console.log(input.tool, output.result)
}
```

Input:
- `tool` - Tool name

Output:
- `result` - Tool result

### TUI Events

#### `tui.prompt.append`

Append text to the prompt.

```javascript
"tui.prompt.append": async (event) => {
  console.log(event.text)
}
```

#### `tui.command.execute`

Execute a TUI command.

```javascript
"tui.command.execute": async (event) => {
  console.log(event.command)
}
```

#### `tui.toast.show`

Show a toast notification.

```javascript
"tui.toast.show": async (event) => {
  console.log(event.message)
}
```

### Experimental Events

#### `experimental.session.compacting`

Fires before session compaction. Use to inject context.

```javascript
"experimental.session.compacting": async (input, output) => {
  // Add context to compaction prompt
  output.context.push(`## Custom Context
Include any state that should persist.`)
  
  // Or replace the entire prompt
  // output.prompt = "Custom compaction prompt..."
}
```

---

## Custom Tools

Plugins can add custom tools for AI to use.

### Using the `tool` helper

```typescript
import { tool } from "@opencode-ai/plugin"

const myTool = tool({
  description: "Description of what the tool does",
  args: {
    input: tool.schema.string().describe("Input description"),
    count: tool.schema.number().optional(),
  },
  async execute(args, context) {
    const { directory, worktree } = context
    return `Result: ${args.input}`
  },
})
```

### Schema types

`tool.schema` provides Zod schema builders:

- `tool.schema.string()`
- `tool.schema.number()`
- `tool.schema.boolean()`
- `tool.schema.array(schema)`
- `tool.schema.object({ ... })`
- `.optional()`
- `.describe("description")`

### Adding tools to plugin

```javascript
export const MyPlugin = async (ctx) => {
  return {
    tool: {
      mytool: tool({
        description: "My custom tool",
        args: {
          query: tool.schema.string(),
        },
        async execute(args, context) {
          return `You searched for: ${args.query}`
        },
      }),
    },
  }
}
```

Tool names must be unique. Plugin tools override built-in tools with the same name.

---

## TypeScript Support

Install the plugin package for types:

```bash
bun add @opencode-ai/plugin
```

Import types:

```typescript
import type { Plugin, PluginContext } from "@opencode-ai/plugin"
import { tool } from "@opencode-ai/plugin"

export const MyPlugin: Plugin = async (ctx: PluginContext) => {
  return {
    "session.idle": async (event) => {
      // Fully typed
    },
  }
}
```

---

## Dependencies

Local plugins can use external packages. Create `.opencode/package.json`:

```json
{
  "dependencies": {
    "shescape": "^2.1.0"
  }
}
```

OpenCode runs `bun install` at startup. Your plugins can then import them:

```javascript
import { escape } from "shescape"

export const MyPlugin = async (ctx) => {
  return {
    "tool.execute.before": async (input, output) => {
      if (input.tool === "bash") {
        output.args.command = escape(output.args.command)
      }
    },
  }
}
```

---

## Plugin Load Order

Plugins load in this order:

1. Global config (`~/.config/opencode/opencode.json`)
2. Project config (`opencode.json`)
3. Global plugin directory (`~/.config/opencode/plugins/`)
4. Project plugin directory (`.opencode/plugins/`)

Duplicate npm packages (same name + version) load once. Local and npm plugins with similar names load separately.