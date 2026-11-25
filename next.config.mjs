import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

function redirects() {
  const rules = [];
  // The root and any other path without a language go to the visitor's language, as Fumadocs' i18n middleware did, but without running a function.
  rules.push({ source: '/', has: prefersZh, destination: '/zh', permanent: false });
  rules.push({ source: '/', destination: '/en', permanent: false });
  rules.push({ source: unprefixed, has: prefersZh, destination: '/zh/:path', permanent: false });
  rules.push({ source: unprefixed, destination: '/en/:path', permanent: false });
  return rules;
}

const unprefixed = '/:path((?!(?:en|zh)(?:/|$)|api(?:/|$)|_next/|_vercel/|.*\\.(?:png|jpe?g|gif|svg|ico|webp|txt|xml)$).+)';
const prefersZh = [{ type: 'header', key: 'accept-language', value: 'zh(.*)' }];

// A docs page is also served as Markdown, at `<page>.md` or when the request prefers `text/markdown`.
function rewrites() {
  const markdown = '/:lang/llms.mdx/docs/:path*/content.md';
  return {
    beforeFiles: [
      { source: '/:lang(en|zh)/docs/:path*.md', destination: markdown },
      {
        source: '/:lang(en|zh)/docs/:path*',
        has: [{ type: 'header', key: 'accept', value: '(.*)text/markdown(.*)' }],
        destination: markdown,
      },
    ],
  };
}

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  images: {
    // Vercel's image optimization is billed per image and fails with 402 when the quota runs out, so images are served as they are.
    unoptimized: true,
    // The manual's screenshots are served from the casbin CDN.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.casbin.org' }],
  },
  redirects: async () => redirects(),
  rewrites: async () => rewrites(),
};

export default withMDX(config);
