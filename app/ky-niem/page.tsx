import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IS_FAMILY_STANDARD_MODE, IS_YOUNG_FAMILY_MODE } from '@/lib/config';
import { KyNiemInteractiveClient } from '@/components/ky-niem/KyNiemInteractiveClient';

export const metadata: Metadata = {
  title: '77 Ngày Vượt Bão - Kỷ Niệm Hành Trình Phục Hồi Của Bố Đinh Hồng Phong',
  description:
    'Sau 77 ngày đầy thử thách (17/09 - 03/12/2026), Bố Đinh Hồng Phong đã ghép sọ thành công và bình an trở về nhà. Gia đình xin gửi cuốn nhật ký kỷ niệm này thay lời cảm ơn sâu sắc tới mọi người.',
  openGraph: {
    title: '77 Ngày Vượt Bão - Hành Trình Trở Về Của Bố Đinh Hồng Phong',
    description:
      'Sau 77 ngày vượt bão, Bố đã ghép sọ thành công và bình an trở về nhà. Xin gửi tới mọi người cuốn nhật ký kỷ niệm thay lời tri ân sâu sắc.',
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
      'Câu chuyện hồi phục kiên cường 77 ngày tại Hà Nội kèm phim kể chuyện 10 chặng minh họa.',
    images: ['/ky-niem/scene-10.jpg'],
  },
};

export default function KyNiemPage() {
  if (IS_YOUNG_FAMILY_MODE || IS_FAMILY_STANDARD_MODE) {
    notFound();
  }
  return <KyNiemInteractiveClient />;
}
