import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import stylesheet from '../globals.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Recompress Lab | 画像の再圧縮差分を可視化する ELA デモ' },
      {
        name: 'description',
        content: '画像を JPEG で再圧縮したときの差分を可視化し、元画像と見比べる ELA デモです。',
      },
    ],
    links: [{ rel: 'stylesheet', href: stylesheet }],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
