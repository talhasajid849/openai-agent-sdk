import { Agent, hostedMcpTool, run } from "@openai/agents";
import "dotenv/config";

const agent = new Agent({
  name : "Assistant",
  instructions: "Use the DeepWiki hosted MCP server to inspect openai/openai-agents-python.",
  tools: [
    hostedMcpTool({
        serverLabel: "deepwiki",
        serverUrl: "https://mcp.deepwiki.com/mcp",
}),
  ],
});


async function main(q:string) {
    const result = await run(agent, q)
    console.log(result.finalOutput)
}

main('Waht is this repo about')