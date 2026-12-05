import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from '../api/app';
import { analysisRoute } from '../api/analysis-route';

const app = createApp('nodejs');
app.route('/', analysisRoute);
app.get('*', serveStatic({ root: './dist/client' }));

serve(
  {
    hostname: '0.0.0.0',
    port: Number(process.env.PORT ?? 8080),
    async fetch(request) {
      const response = await app.fetch(request);
      if (
        request.method !== 'POST' ||
        new URL(request.url).pathname !== '/api/ela' ||
        !response.ok ||
        !response.body
      ) {
        return response;
      }

      // Cloud Run limits non-streamed HTTP/1 responses to 32 MiB.
      const headers = new Headers(response.headers);
      headers.delete('content-length');
      headers.set('transfer-encoding', 'chunked');
      return new Response(response.body, { status: response.status, headers });
    },
  },
  (server) => {
    console.log(`Recompress Lab listening on port ${server.port}`);
  }
);
