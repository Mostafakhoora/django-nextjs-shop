import { Vazirmatn } from 'next/font/google';
import './globals.css';
import Providers from '../components/Providers';
import Shell from '../components/Shell';

const font = Vazirmatn({ subsets: ['arabic', 'latin'], weight: ['400', '600', '800', '900'], display: 'swap' });
export const metadata = { title: 'فروشگاه من', description: 'خرید مطمئن با نظر خریداران واقعی' };

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className={font.className}><Providers><Shell>{children}</Shell></Providers></body>
    </html>
  );
}
