/** @type {import('next').NextConfig} */
const nextConfig = {
  // Transpile three.js related packages for compatibility
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],
};

export default nextConfig;