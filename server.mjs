import { DatabaseSync } from 'node:sqlite';
import { McpServer, fromJsonSchema } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';

const db = new DatabaseSync('ecommerce.db', { readonly: true });

const search_by_name = {
  title: 'search_by_name',
  description: 'cari produk berdasarkan nama',
  inputSchema: fromJsonSchema({
    type: 'object',
    properties: { name: { type: 'string' } },
    required: ['name']
  })
};

const search_by_price = {
  title: 'search_by_price',
  description:
    'cari produk yang tersedia berdasarkan harga sesuai budget dalam rupiah.',
  inputSchema: fromJsonSchema({
    type: 'object',
    properties: { budget: { type: 'integer' } },
    required: ['budget']
  })
};

await serveStdio(() => {
  const server = new McpServer({
    name: 'catalog',
    title: 'catalog',
    version: '1.0.0'
  });

  server.registerTool('search_by_name', search_by_name, ({ name }) => {
    const result = db
      .prepare(`SELECT name, price, stock FROM products WHERE name LIKE ?`)
      .all(`%${name}%`);

    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });

  server.registerTool('search_by_price', search_by_price, ({ budget }) => {
    const result = db
      .prepare(
        `SELECT name, price, stock FROM products WHERE stock > 0 ORDER BY ABS(price - ?) LIMIT 3`
      )
      .all(budget);

    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });

  return server;
});
