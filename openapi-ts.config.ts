import type { UserConfig } from '@hey-api/openapi-ts';
import { defineConfig } from '@hey-api/openapi-ts';
import { defineConfig as mcp } from './plugins/mcp';

export const openApiConfig: UserConfig = {
  input: {
    path: './openapi.json',
    watch: false,
  },
  output: {
    path: './sdk',
  },
  parser: {
    transforms: {
      readWrite: false,
    },
  },
  plugins: [
    mcp(),
    // @modelcontextprotocol/sdk is only compatible with v3
    { name: 'zod', compatibilityVersion: 3 },
    { name: '@hey-api/sdk', responseStyle: 'data' },
    {
      name: '@hey-api/client-fetch',
      throwOnError: true,
      runtimeConfigPath: './api-config.ts',
    },
  ],
};

export default defineConfig(openApiConfig);
