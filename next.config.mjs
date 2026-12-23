/** @type {import('next').NextConfig} */
const nextConfig = {
  // Posters are already the right size, so the built-in image service stays off.
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: "/collection/:path*", destination: "/films", permanent: false },
      // Group chats were replaced by the daily guess game.
      { source: "/groups/:path*", destination: "/guess", permanent: false },
    ];
  },
};

export default nextConfig;
