import { expect, spyOn, test } from "bun:test";
import type { IUtcpClient } from "@utcp/sdk";
import type { McpCallTemplate } from "../src/mcp_call_template";
import { McpCommunicationProtocol } from "../src/mcp_communication_protocol";

test("registerManual sends MCP diagnostics to stderr", async () => {
  const stdout = spyOn(console, "log").mockImplementation(() => {});
  const stderr = spyOn(console, "error").mockImplementation(() => {});
  try {
    const protocol = new McpCommunicationProtocol();
    const template: McpCallTemplate = {
      name: "local_manual",
      call_template_type: "mcp",
      config: { mcpServers: {} },
    };
    const result = await protocol.registerManual({} as IUtcpClient, template);

    expect(result.success).toBe(false);
    expect(result.errors).toEqual(["MCP call template has no servers configured."]);
    expect(stdout).not.toHaveBeenCalled();
    expect(stderr).toHaveBeenCalledWith(
      "[McpCommunicationProtocol] Registering MCP manual 'local_manual' by discovering tools.",
    );
    expect(stderr.mock.calls.map(([message]) => message)).toContain(
      "[McpCommunicationProtocol Error] MCP call template has no servers configured.",
    );
  } finally {
    stdout.mockRestore();
    stderr.mockRestore();
  }
});
