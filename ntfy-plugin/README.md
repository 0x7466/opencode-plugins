# ntfy Plugin

Send notifications to [ntfy.sh](https://ntfy.sh) when OpenCode sessions complete or encounter errors.

## Configuration

Set the following environment variables:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NTFY_TOPIC` | Yes | - | Topic/channel name |
| `NTFY_URL` | No | `https://ntfy.sh` | ntfy instance URL |
| `NTFY_TOKEN` | No | - | Access token for authenticated topics |

## Usage

```bash
export NTFY_TOPIC=my-topic
export NTFY_URL=https://ntfy.sh  # optional
export NTFY_TOKEN=my-token       # optional
```

## Events

The plugin sends notifications for:

- **session.idle** - When the AI finishes responding (default priority)
- **session.error** - When a session encounters an error (high priority)