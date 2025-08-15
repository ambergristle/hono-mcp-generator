import * as ts from 'typescript';
import type { MCPGenerator } from './types';

// https://github.com/hey-api/openapi-ts/issues/1213#issuecomment-2765206344

export const handler: MCPGenerator['Handler'] = ({ plugin }) => {
  // plugin.forEach('server', (s) => {
  //     console.log(s)
  // });

  const file = plugin.createFile({
    id: plugin.name,
    path: plugin.output,
  });

  file.add(createNamedImports('@hono/mcp', ['StreamableHTTPTransport']));
  file.add(createNamedImports('@modelcontextprotocol/sdk/server/mcp.js', ['McpServer']));
  file.add(createNamedImports('hono', ['Hono']));

  const tools: ts.CallExpression[] = [];
  const schemas: string[] = [];

  plugin.forEach('operation', ({ operation }) => {
    const id = operation.id[0].toUpperCase() + operation.id.slice(1);
    const data = Boolean(operation.body || operation.parameters);

    const tool = createTool({
      id,
      path: operation.path,
      method: operation.method,
      description: operation.description ?? '',
      data,
    });

    tools.push(tool);
    if (data) {
      schemas.push(`z${id}Data`);
    }
  });

  file.add(createNamedImports('./client.gen', ['client']));
  file.add(createNamedImports('./zod.gen', schemas));

  file.add(createMCPServer());

  tools.forEach((tool) => {
    file.add(tool);
  });

  file.add(createHonoApp());

  file.add(createMCPRoute());

  file.add(createReturnHonoApp());
};

const createNamedImports = (source: string, imports: string[]) => {
  const importSpecifiers = imports.map((name) => {
    return ts.factory.createImportSpecifier(false, undefined, ts.factory.createIdentifier(name));
  });

  return ts.factory.createImportDeclaration(
    undefined,
    ts.factory.createImportClause(undefined, undefined, ts.factory.createNamedImports(importSpecifiers)),
    ts.factory.createStringLiteral(source),
  );
};

const createMCPServer = () => {
  return ts.factory.createVariableStatement(
    undefined,
    ts.factory.createVariableDeclarationList(
      [
        ts.factory.createVariableDeclaration(
          'mcpServer',
          undefined,
          undefined,
          ts.factory.createNewExpression(ts.factory.createIdentifier('McpServer'), undefined, [
            ts.factory.createObjectLiteralExpression(
              [
                ts.factory.createPropertyAssignment('name', ts.factory.createStringLiteral('mcp-server')),
                ts.factory.createPropertyAssignment('version', ts.factory.createStringLiteral('0.0.1')),
              ],
              true,
            ),
            ts.factory.createObjectLiteralExpression(
              [
                ts.factory.createPropertyAssignment(
                  'capabilities',
                  ts.factory.createObjectLiteralExpression([
                    ts.factory.createPropertyAssignment(
                      'tools',
                      ts.factory.createObjectLiteralExpression([
                        ts.factory.createPropertyAssignment('listChanged', ts.factory.createIdentifier('true')),
                      ]),
                    ),
                  ]),
                ),
              ],
              true,
            ),
          ]),
        ),
      ],
      ts.NodeFlags.Const,
    ),
  );
};

const createHonoApp = () => {
  return ts.factory.createVariableStatement(
    undefined,
    ts.factory.createVariableDeclarationList(
      [
        ts.factory.createVariableDeclaration(
          'app',
          undefined,
          undefined,
          ts.factory.createNewExpression(ts.factory.createIdentifier('Hono'), undefined, []),
        ),
      ],
      ts.NodeFlags.Const,
    ),
  );
};

const createReturnHonoApp = () => {
  return ts.factory.createExportAssignment(undefined, false, ts.factory.createIdentifier('app'));
};

const createMCPRoute = () => {
  return ts.factory.createCallExpression(
    ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('app'), ts.factory.createIdentifier('all')),
    undefined,
    [
      ts.factory.createStringLiteral('/'),
      ts.factory.createArrowFunction(
        [ts.factory.createModifier(ts.SyntaxKind.AsyncKeyword)],
        undefined,
        [ts.factory.createParameterDeclaration(undefined, undefined, ts.factory.createIdentifier('c'))],
        undefined,
        ts.factory.createToken(ts.SyntaxKind.EqualsGreaterThanToken),
        ts.factory.createBlock(
          [
            ts.factory.createVariableStatement(
              undefined,
              ts.factory.createVariableDeclarationList(
                [
                  ts.factory.createVariableDeclaration(
                    'transport',
                    undefined,
                    undefined,
                    ts.factory.createNewExpression(ts.factory.createIdentifier('StreamableHTTPTransport'), undefined, []),
                  ),
                ],
                ts.NodeFlags.Const,
              ),
            ),
            ts.factory.createExpressionStatement(
              ts.factory.createAwaitExpression(
                ts.factory.createCallExpression(
                  ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('mcpServer'), ts.factory.createIdentifier('connect')),
                  undefined,
                  [ts.factory.createIdentifier('transport')],
                ),
              ),
            ),
            ts.factory.createReturnStatement(
              ts.factory.createCallExpression(
                ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('transport'), ts.factory.createIdentifier('handleRequest')),
                undefined,
                [ts.factory.createIdentifier('c')],
              ),
            ),
          ],
          true,
        ),
      ),
    ],
  );
};

const createToolDefinition = ({
  id,
  path,
  method,
  description,
}: {
  id: string;
  path: string;
  method: string;
  description: string;
  data: boolean;
}) => {
  return ts.factory.createObjectLiteralExpression([
    ts.factory.createPropertyAssignment('name', ts.factory.createStringLiteral(id)),
    ts.factory.createPropertyAssignment('pathTemplate', ts.factory.createStringLiteral(path)),
    ts.factory.createPropertyAssignment('method', ts.factory.createStringLiteral(method)),
    ts.factory.createPropertyAssignment('description', ts.factory.createStringLiteral(description)),
    // ts.factory.createPropertyAssignment('title'),
    // ts.factory.createPropertyAssignment('inputSchema'),
    // ts.factory.createPropertyAssignment('outputSchema'),
    // ts.factory.createPropertyAssignment('executionParameters'),
    // ts.factory.createPropertyAssignment('requestBodyContentType'),
    // ts.factory.createPropertyAssignment('securityRequirements'),
  ]);
};

const createTool = ({ id, path, method, description, data }: { id: string; path: string; method: string; description: string; data: boolean }) => {
  const dataExpression = data
    ? ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier(`z${id}Data`), ts.factory.createIdentifier('shape'))
    : undefined;

  return ts.factory.createCallExpression(
    ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('mcpServer'), ts.factory.createIdentifier('tool')),
    undefined,
    [
      // ts.factory.createStringLiteral(`${operation.method.toLowerCase()}_`),
      ts.factory.createStringLiteral(description),
      ...(dataExpression ? [dataExpression] : []),
      ts.factory.createArrowFunction(
        [ts.factory.createModifier(ts.SyntaxKind.AsyncKeyword)],
        undefined,
        [...(data ? [ts.factory.createParameterDeclaration(undefined, undefined, ts.factory.createIdentifier('data'))] : [])],
        undefined,
        ts.factory.createToken(ts.SyntaxKind.EqualsGreaterThanToken),
        ts.factory.createBlock(
          [
            ts.factory.createVariableStatement(
              undefined,
              ts.factory.createVariableDeclarationList(
                [
                  ts.factory.createVariableDeclaration(
                    'result',
                    undefined,
                    undefined,
                    ts.factory.createAwaitExpression(
                      ts.factory.createCallExpression(
                        ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('client'), ts.factory.createIdentifier('request')),
                        undefined,
                        [
                          ts.factory.createObjectLiteralExpression(
                            [
                              ts.factory.createPropertyAssignment('responseStyle', ts.factory.createStringLiteral('data')),
                              ts.factory.createPropertyAssignment('url', ts.factory.createStringLiteral(path)),
                              ts.factory.createPropertyAssignment('method', ts.factory.createStringLiteral(method.toUpperCase())),
                              // ts.factory.createPropertyAssignment('headers'),
                              ts.factory.createPropertyAssignment(
                                'path',
                                ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('data'), ts.factory.createIdentifier('path')),
                              ),
                              ts.factory.createPropertyAssignment(
                                'query',
                                ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('data'), ts.factory.createIdentifier('query')),
                              ),
                              ts.factory.createPropertyAssignment(
                                'body',
                                ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('data'), ts.factory.createIdentifier('body')),
                              ),
                              // ts.factory.createPropertyAssignment('credentials'),
                            ],
                            true,
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
                ts.NodeFlags.Const,
              ),
            ),
            ts.factory.createReturnStatement(
              ts.factory.createObjectLiteralExpression(
                [
                  ts.factory.createPropertyAssignment(
                    'content',
                    ts.factory.createArrayLiteralExpression([
                      ts.factory.createObjectLiteralExpression(
                        [
                          ts.factory.createPropertyAssignment('type', ts.factory.createStringLiteral('text')),
                          ts.factory.createPropertyAssignment(
                            'text',
                            ts.factory.createCallExpression(
                              ts.factory.createPropertyAccessExpression(
                                ts.factory.createIdentifier('JSON'),
                                ts.factory.createIdentifier('stringify'),
                              ),
                              undefined,
                              [ts.factory.createIdentifier('result')],
                            ),
                          ),
                        ],
                        true,
                      ),
                    ]),
                  ),
                ],
                true,
              ),
            ),
          ],
          true,
        ),
      ),
    ],
  );
};
