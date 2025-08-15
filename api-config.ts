import type { CreateClientConfig } from './sdk/client.gen';

export const clientConfig = {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, credentials: 'include' }),
};

/**
 * Runtime client configuration for the API client after it generated.
 * The output is in /frontend/src/api.gen/
 *
 * @link https://heyapi.dev/openapi-ts/get-started
 */
export const createClientConfig: CreateClientConfig = (baseConfig) => ({
  ...baseConfig,
  baseUrl: 'http://localhost:3000',
  responseStyle: 'data',
  throwOnError: true,
  fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
    const response = await clientConfig.fetch(input, init);

    if (response.ok) return response;

    const json = await response.json();
    throw new Error('Something went wrong', { cause: json });
  },
});
