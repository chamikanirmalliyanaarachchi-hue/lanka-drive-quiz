/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    WS_NO_BUFFER_UTIL: "1",
    WS_NO_UTF_8_VALIDATE: "1",
  },
  experimental: {
    serverComponentsExternalPackages: ["msedge-tts", "ws"],
  },
};

export default nextConfig;