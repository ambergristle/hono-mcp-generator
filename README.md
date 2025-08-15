## Getting Started

To install dependencies:
```sh
bun install
```

To generate OpenAPI spec, along with client SDK and MCP app:
```sh
bun client:gen
```

Then un-comment the `mcpApp` import and routing in `src/index.ts`:
```typescript
import mcpApp from '../sdk/mcp.gen';
// ...
app.route('/mcp', mcpApp);
```

To run:
```sh
bun dev
```

open http://localhost:3000

To launch MCP inspector:
```sh
bun mcp:inspector
```

## Testing

1. Set the MCP Inspector target URL to `http://localhost:3000/mcp`.

2. Select `Connect`, then `List Tools`.

3. Select the `Get User` tool.

4. Add an arbitrary ID value as a path parameter.

5. Select `Run Tool`.

6. The returned mock User should have the ID value you entered!
