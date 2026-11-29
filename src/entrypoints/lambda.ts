import { handle } from '@hono/aws-lambda';
import { createApp } from '../api/app';

export const handler = handle(createApp('aws-lambda'));
