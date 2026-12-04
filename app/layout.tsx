import type { Metadata, Viewport } from 'next';
import {
  APP_TITLE,
  APP_SHORT_TITLE,
  APP_THEME_COLOR,
  IS_KY_NIEM_ONLY_MODE,
  KY_NIEM_PUBLIC_URL,
} from '@/lib/config';
import './globals.css';

export const viewport: Viewport = {
  themeColor: APP_THEME_COLOR,
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export const metadata: Metadata = IS_KY_NIEM_ONLY_MODE
  ? {
      metadataBase: new URL(KY_NIEM_PUBLIC_URL),
      title: '77 Ngày Vượt Bão - Kỷ Niệm Hành Trình Phục Hồi Của Bố Đinh Hồng Phong',
      description:
        'Sau 77 ngày điều trị (17/09 - 03/12/2026), Bố Đinh Hồng Phong đã ghép sọ thành công và bình an về nhà. Gia đình xin gửi cuốn nhật ký kỷ niệm này thay lời cảm ơn sâu sắc tới mọi người.',
      manifest: '/manifest.webmanifest',
      appleWebApp: {
        capable: true,
        statusBarStyle: 'default',
        title: '77 Ngày Vượt Bão',
      },
      icons: {
        icon: [
          { url: '/icon.svg', type: 'image/svg+xml' },
          { url: '/icon-192', sizes: '192x192', type: 'image/png' },
          { url: '/icon-512', sizes: '512x512', type: 'image/png' },
        ],
        apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
      },
      openGraph: {
        title: '77 Ngày Vượt Bão - Hành Trình Trở Về Của Bố Đinh Hồng Phong',
        description:
          'Sau 77 ngày vượt bão, Bố đã ghép sọ thành công và bình an về nhà. Xin gửi tới mọi người cuốn nhật ký kỷ niệm thay lời cảm ơn sâu sắc.',
        url: KY_NIEM_PUBLIC_URL,
        images: [
          {
            url: '/ky-niem/scene-10.jpg',
            width: 1280,
            height: 714,
            alt: 'Đại gia đình đón Bố Đinh Hồng Phong trở về nhà tại Hà Nội',
          },
        ],
        type: 'article',
        locale: 'vi_VN',
      },
      twitter: {
        card: 'summary_large_image',
        title: '77 Ngày Vượt Bão - Bố Đinh Hồng Phong',
        description:
          'Sau 77 ngày vượt bão, Bố đã ghép sọ thành công và bình an về nhà.',
        images: ['/ky-niem/scene-10.jpg'],
      },
    }
  : {
      title: APP_TITLE,
      description:
        'Ứng dụng theo dõi sức khỏe hàng ngày cho gia đình: ghi huyết áp, quản lý thuốc & sinh hoạt, lịch tái khám (đồng bộ Google Sheets thời gian thực)',
      manifest: '/manifest.webmanifest',
      appleWebApp: {
        capable: true,
        statusBarStyle: 'default',
        title: APP_SHORT_TITLE,
      },
      formatDetection: {
        telephone: true,
      },
      icons: {
        icon: [
          { url: '/icon.svg', type: 'image/svg+xml' },
          { url: '/icon-192', sizes: '192x192', type: 'image/png' },
          { url: '/icon-512', sizes: '512x512', type: 'image/png' },
        ],
        apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
      },
      openGraph: {
        title: APP_TITLE,
        description: 'Theo dõi huyết áp, thuốc & chăm sóc sức khỏe hàng ngày cho gia đình',
      },
    };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="bg-slate-50 text-slate-900 min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
