/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The small sizes are the guess game's mosaics (lib/guess.ts).
    imageSizes: [8, 12, 16, 24, 32, 48, 64, 96, 128, 256, 384],
    // Posters saved with older reviews still point here.
    remotePatterns: [{ protocol: "https", hostname: "m.media-amazon.com" }],
  },
  async redirects() {
    return [
      { source: "/collection/:path*", destination: "/films", permanent: false },
      // Group chats were replaced by the daily guess game.
      { source: "/groups/:path*", destination: "/guess", permanent: false },
    ];
  },
};

export default nextConfig;
