/**
 * Root Layout - Sets up the HTML structure and metadata
 * for the 3D Snake Game application.
 */
import './globals.css';

export const metadata = {
  title: '3D Snake Game | Neon Edition',
  description: 'A premium 3D snake game built with Next.js and Three.js featuring neon visuals and smooth animations.',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#050508" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}