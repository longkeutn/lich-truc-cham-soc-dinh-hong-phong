import type { Metadata } from 'next';
import { KyNiemInteractiveClient } from '@/components/ky-niem/KyNiemInteractiveClient';

export const metadata: Metadata = {
  title: '77 Ngày Vượt Bão - Kỷ Niệm Hành Trình Phục Hồi Của Bố Đinh Hồng Phong',
  description:
    'Câu chuyện hồi phục kiên cường trong 77 ngày (17/09 - 03/12/2026) tại Hà Nội của Bố Đinh Hồng Phong: từ giờ sinh tử đến ca ghép sọ tự thân thành công và ngày trở về bên đại gia đình.',
  openGraph: {
    title: '77 Ngày Vượt Bão - Hành Trình Trở Về Của Bố Đinh Hồng Phong',
    description:
      'Kỷ niệm 77 ngày vượt bão (17/09 - 03/12/2026) kèm phim kể chuyện 10 chặng minh họa, đối chiếu Ngày 1 - Ngày 77 và góc tri ân của đại gia đình.',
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
  return <KyNiemInteractiveClient />;
}
