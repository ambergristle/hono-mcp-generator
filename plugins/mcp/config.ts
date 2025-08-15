import { definePluginConfig } from '@hey-api/openapi-ts';
import { handler } from './plugin';
import type { MCPGenerator } from './types';

/**
 * Default plugin configuration for `mcp-generator`.
 */
export const defaultConfig: MCPGenerator['Config'] = {
  /**
   * Unique plugin name. Must not conflict with others.
   */
  name: 'mcp-generator',

  /**
   * Name of the output file (relative to output path).
   * Will generate `mcp.gen.ts` (now it doesnt generate a file, but maybe it will in the future).
   */
  output: 'mcp',

  /**
   * Optional list of plugin dependencies that must run before this one.
   */
  dependencies: ['@hey-api/typescript'],

  /**
   * Handler function that executes the plugin logic.
   */
  handler,

  /**
   * Static config used when no user config is provided.
   */
  config: {
    /**
     * Example user-configurable option.
     * Currently unused, but can be extended.
     */
    myOption: false,
  },
};

export const defineConfig = definePluginConfig(defaultConfig);
