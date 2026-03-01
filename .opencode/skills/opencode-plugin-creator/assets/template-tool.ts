import type { Plugin } from "@opencode-ai/plugin"
import { tool } from "@opencode-ai/plugin"

export const CustomToolsPlugin: Plugin = async (ctx) => {
  return {
    tool: {
      echo: tool({
        description: "Echo back the input message. Use to test the custom tool system.",
        args: {
          message: tool.schema.string().describe("The message to echo back"),
          uppercase: tool.schema.boolean().optional().describe("Whether to uppercase the message"),
        },
        async execute(args, context) {
          const { directory, worktree } = context
          let result = args.message
          
          if (args.uppercase) {
            result = result.toUpperCase()
          }
          
          return {
            echoed: result,
            directory,
            worktree,
          }
        },
      }),

      calculate: tool({
        description: "Perform basic arithmetic operations",
        args: {
          operation: tool.schema.enum(["add", "subtract", "multiply", "divide"]).describe("The operation to perform"),
          a: tool.schema.number().describe("First operand"),
          b: tool.schema.number().describe("Second operand"),
        },
        async execute(args, context) {
          let result: number
          
          switch (args.operation) {
            case "add":
              result = args.a + args.b
              break
            case "subtract":
              result = args.a - args.b
              break
            case "multiply":
              result = args.a * args.b
              break
            case "divide":
              if (args.b === 0) {
                throw new Error("Cannot divide by zero")
              }
              result = args.a / args.b
              break
          }
          
          return {
            operation: args.operation,
            operands: [args.a, args.b],
            result,
          }
        },
      }),
    },
  }
}