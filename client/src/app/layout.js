import { Inter } from 'next/font/google';
import './globals.css';
import Preloader from '../components/Preloader';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'Zorvyn Finance',
  description: 'Premium Fintech Dashboard for managing your finances.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body className="antialiased bg-background text-foreground min-h-screen overflow-x-hidden">
        <Preloader />
        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
