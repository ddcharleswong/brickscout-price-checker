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
  const buildPayloads = async () => {
    const { catalogueIndex, retirementIndex } = await loadCatalogueData('app/catalogue-bootstrap.ts');
    return {
      'catalogue.json': JSON.stringify(catalogueIndex()),
      'retirement.json': JSON.stringify(retirementIndex()),
    };
  };
  return {
    name: 'zoebrick-catalogue-assets',
    generateBundle() {
      if (this.environment.name !== 'client') return;
      return buildPayloads().then((payloads) => {
        for (const [fileName, source] of Object.entries(payloads)) this.emitFile({ type: 'asset', fileName, source });
      });
    },
    configureServer(server) {
      for (const fileName of ['catalogue.json', 'retirement.json']) {
        server.middlewares.use('/' + fileName, async (_request, response, next) => {
          try {
            const json = (await buildPayloads())[fileName];
            response.setHeader('Content-Type', 'application/json; charset=utf-8');
            response.end(json);
          } catch (error) {
            next(error);
          }
        });
      }
    },
  };
}
