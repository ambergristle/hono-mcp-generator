import type { DefinePlugin } from '@hey-api/openapi-ts';

/**
 * Configuration options for the `mcp` plugin.
 */
export type MCPGeneratorConfig = {
  /**
   * Plugin name (must be unique across plugins).
   */
  name: 'mcp-generator';

  /**
   * Output file name, without `.gen.ts` extension.
   */
  output?: string;
};

export type MCPGenerator = DefinePlugin<MCPGeneratorConfig>;
