# OpenCode Plugin Development

This directory is for developing OpenCode plugins.

## Plugin Structure

- Plugins are developed in `*-plugin/` folders at the repository root (e.g., `ntfy-plugin/`)
- Do NOT place development plugins in `.opencode/plugins/` - that directory is for deployed/active plugins only
- Each plugin folder should have an entry point named after the folder without the `-plugin` suffix
  - Example: `ntfy-plugin/ntfy.ts` or `ntfy-plugin/ntfy.js`

## Before Developing a Plugin

**IMPORTANT:** Load the `opencode-plugin-creator` skill first:
```
/load-skill opencode-plugin-creator
```

## Workflow

1. Load the `opencode-plugin-creator` skill
2. Ask open questions to understand requirements before implementing
3. Create the plugin in a `*-plugin/` folder
4. Run typecheck after making changes

## After Changes

Run typecheck to verify the plugin:
```bash
bun run typecheck
```

## Reference

- Plugin templates: `.opencode/skills/opencode-plugin-creator/assets/`
- Full API reference: `.opencode/skills/opencode-plugin-creator/references/REFERENCE.md`