import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '海外新机监控平台 | Overseas Phone Launch Monitor',
  description: '实时监控海外区域月度发售新机情况',
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
};

export default RootLayout;
