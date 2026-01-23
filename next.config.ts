import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

// Configure dev server to use localhost only
if (process.env.NODE_ENV === 'development') {
  process.env.HOSTNAME = 'localhost';
}

export default nextConfig;
