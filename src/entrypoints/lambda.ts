import { streamHandle } from '@hono/aws-lambda';
import { createApp } from '../api/app';
import { analysisRoute } from '../api/analysis-route';

const app = createApp('aws-lambda');
app.route('/', analysisRoute);
export const handler = streamHandle(app);
