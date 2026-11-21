import { resolve } from 'node:path';
import { rolldown } from 'rolldown';

export async function loadCatalogueData(entry = 'app/catalogue-data.ts') {
  const bundle = await rolldown({
    input: resolve(entry),
    platform: 'node',
    plugins: [{
      name: 'external-react-runtime',
      resolveId(id) {
        if (id === 'react' || id.startsWith('react/') || id === 'lucide-react') {
          return { id: import.meta.resolve(id), external: true };
        }
      },
    }],
    resolve: { alias: { '@': process.cwd() } },
  });
  try {
    const { output } = await bundle.generate({ format: 'esm', codeSplitting: false });
    return await import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`);
  } finally {
    await bundle.close();
  }
}

export function catalogueAssets() {
  const buildPayload = async () => {
    const { fullCatalogue } = await loadCatalogueData('app/catalogue-bootstrap.ts');
    return JSON.stringify(fullCatalogue());
  };
  return {
    name: 'zoebrick-catalogue-assets',
    generateBundle() {
      if (this.environment.name !== 'client') return;
      return buildPayload().then((source) => {
        this.emitFile({ type: 'asset', fileName: 'catalogue.json', source });
      });
    },
    configureServer(server) {
      server.middlewares.use('/catalogue.json', async (_request, response, next) => {
        try {
          const json = await buildPayload();
          response.setHeader('Content-Type', 'application/json; charset=utf-8');
          response.end(json);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
