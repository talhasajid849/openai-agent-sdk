import {
  Agent,
  hostedMcpTool,
  MCPServerStreamableHttp,
  run,
} from "@openai/agents";
import "dotenv/config";

const deepwikiMcpServer = new MCPServerStreamableHttp({
  url: "https://mcp.deepwiki.com/mcp",
  name: "DEEPWIKI Documatation Server",
});

const agent = new Agent({
  name: "Assistant",
  instructions:
    "Use the DeepWiki hosted MCP server to inspect openai/openai-agents-python.",
  mcpServers: [deepwikiMcpServer],
});

async function main(q: string) {
  await deepwikiMcpServer.connect();
  const result = await run(agent, q);
  console.log(result.finalOutput);
  await deepwikiMcpServer.close();
}

main("Waht is this repo about");
