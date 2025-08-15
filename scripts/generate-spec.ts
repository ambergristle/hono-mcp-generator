import { writeFile } from 'node:fs/promises';
import app from '../src';

const generateOpenAPISpec = async () => {
  const response = await app.request('/docs');

  const spec = await response.json();

  await writeFile('./openapi.json', JSON.stringify(spec, null, 2), 'utf-8');
};

generateOpenAPISpec();
