/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Fix for pdfkit and other binary modules
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
      };
    }

    // Handle canvas for pdfkit
    config.externals = config.externals || [];
    config.externals.push('canvas', 'mysql2');

    return config;
  },
  // Allow serving static files from public/certificates
  async headers() {
    return [
      {
        source: '/certificates/:path*',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/pdf',
          },
        ],
      },
    ];
  },
  experimental: {
    serverComponentsExternalPackages: ['sequelize', 'mysql2', 'pdfkit'],
  },
};

module.exports = nextConfig;
