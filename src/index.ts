import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
// import mcpApp from '../sdk/mcp.gen';

const ZParams = z.object({
  id: z
    .string()
    .min(3)
    .openapi({
      param: {
        name: 'id',
        in: 'path',
      },
      example: '1212121',
    }),
});

const ZUser = z
  .object({
    id: z.string().openapi({
      example: '123',
    }),
    name: z.string().openapi({
      example: 'John Doe',
    }),
    age: z.number().openapi({
      example: 42,
    }),
  })
  .openapi('User');

const route = createRoute({
  description: 'Get User',
  method: 'get',
  path: '/users/{id}',
  request: {
    params: ZParams,
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: ZUser,
        },
      },
      description: 'Returns the user',
    },
  },
});

const app = new OpenAPIHono();

app.openapi(route, (c) => {
  const { id } = c.req.valid('param');
  return c.json({
    id: id,
    age: 20,
    name: 'John Doe',
  });
});

// app.route('/mcp', mcpApp);

app.doc('/docs', {
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'Generated MCP Demo',
  },
});

export default app;
