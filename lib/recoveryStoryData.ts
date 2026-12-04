export type StoryChapterId = 'all' | 'ch1' | 'ch2' | 'ch3' | 'ch4';

export type StoryPillarTag = 'emergency' | 'family' | 'resilience' | 'milestone';

export interface StoryChapterMeta {
  id: StoryChapterId;
  shortLabel: string;
  title: string;
  dateRange: string;
  subtitle: string;
}

export interface StoryMilestone {
  id: string;
  chapterId: Exclude<StoryChapterId, 'all'>;
  dateLabel: string;
  title: string;
  pillar: StoryPillarTag;
  pillarLabel: string;
  story: string;
  familyEffort?: string;
  medicalDetails?: string[];
  highlightMetric?: string;
  imageUrl?: string;
  imageCaption?: string;
  audioUrl?: string;
}

export interface HeroStoryStat {
  value: string;
  label: string;
  sublabel: string;
  tone: 'rose' | 'sky' | 'emerald' | 'amber';
}

export interface StoryCinemaScene {
  id: string;
  dayBadge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  audioUrl: string;
  tone: 'rose' | 'sky' | 'emerald' | 'amber';
}

export interface GratitudeItem {
  id: string;
  title: string;
  place: string;
  message: string;
  tone: 'indigo' | 'emerald' | 'sky' | 'amber';
}

export const HERO_STORY_STATS: HeroStoryStat[] = [
  {
    value: '17/09/2026',
    label: 'Ngày cấp cứu',
    sublabel: 'Mổ giải áp trong giờ vàng',
    tone: 'rose',
  },
  {
    value: '05 ngày',
    label: 'Cai máy thở',
    sublabel: '22/09 tự thở SpO2 99-100%',
    tone: 'sky',
  },
  {
    value: '11 ngày',
    label: 'Bước đi đầu tiên',
    sublabel: '28/09 Mẹ dìu Bố tập đi ở 108',
    tone: 'emerald',
  },
  {
    value: '77 ngày',
    label: 'Ghép sọ & về nhà',
    sublabel: '28/11 mổ, 03/12 ra viện',
    tone: 'amber',
  },
];

export const STORY_CINEMA_SCENES: StoryCinemaScene[] = [
  {
    id: 'scene-01',
    dayBadge: 'NGÀY 1 | 03:30 SÁNG 17/09/2026',
    title: 'Cơn đau đầu lúc rạng sáng sau hai ca trực',
    subtitle:
      '03:30 sáng 17/09/2026, sau hai ca trực liên tiếp ở cơ quan, Bố bắt đầu đau đầu dữ dội giữa lúc Hà Nội mưa to, đường phố đông đúc tắc nghẽn.',
    imageUrl: '/ky-niem/scene-01.jpg',
    audioUrl: '/ky-niem/audio/scene-01.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-02',
    dayBadge: 'NGÀY 1 | SÁNG 17/09/2026',
    title: 'Chuyến xe cấp cứu giữa buổi sáng mưa lớn',
    subtitle:
      'Đồng nghiệp phát hiện bất thường và báo ngay cho con gái cả cùng cơ quan hỗ trợ sơ cứu. Giữa trời mưa to kẹt xe, hơn 10:00 gia đình đưa được xe cấp cứu đón Bố tới BV Đại học Y Hà Nội.',
    imageUrl: '/ky-niem/scene-02.jpg',
    audioUrl: '/ky-niem/audio/scene-02.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-03',
    dayBadge: 'NGÀY 1 - 3 | 17/09 - 19/09/2026',
    title: 'Ca mổ giờ vàng và những ngày chờ đợi ngoài phòng mổ',
    subtitle:
      'Huyết áp 194 mmHg gây xuất huyết não. Bố được mổ giải áp ngay trong giờ vàng, gửi mảnh sọ tự thân tại Ngân hàng mô Việt Đức. Đến 19/09, đường giữa não cân đối trở lại.',
    imageUrl: '/ky-niem/scene-03.jpg',
    audioUrl: '/ky-niem/audio/scene-03.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-04',
    dayBadge: 'NGÀY 5 | 09:30 SÁNG 22/09/2026',
    title: 'Cai máy thở thành công sau năm ngày',
    subtitle:
      '09:30 sáng 22/09, Bố vượt qua bài kiểm tra hô hấp, cai máy thở thành công với chỉ số SpO2 đạt 99-100%, tránh được phải mở khí quản.',
    imageUrl: '/ky-niem/scene-04.jpg',
    audioUrl: '/ky-niem/audio/scene-04.mp3',
    tone: 'sky',
  },
  {
    id: 'scene-05',
    dayBadge: 'NGÀY 7 - 8 | 23/09 - 24/09/2026',
    title: 'Về Khoa Ngoại, đêm thức canh và thìa cháo đầu tiên',
    subtitle:
      '23/09 Bố tỉnh táo nhận ra từng người và nói chuyện rành rọt; cả nhà thay phiên thức canh mỗi giờ một lần. Trưa 24/09 rút ống dẫn lưu đầu, Bố ăn được thìa cháo đầu tiên.',
    imageUrl: '/ky-niem/scene-05.jpg',
    audioUrl: '/ky-niem/audio/scene-05.mp3',
    tone: 'sky',
  },
  {
    id: 'scene-06',
    dayBadge: 'NGÀY 11 | 28/09/2026',
    title: 'Những bước chân đầu tiên bên Mẹ ở Viện 108',
    subtitle:
      'Ngày thứ 11 chuyển sang Khoa Phục hồi chức năng BV TWQĐ 108. Ngay tối 28/09, có Mẹ đi kèm bên cạnh, Bố đã bước đi được những bước ngắn đầu tiên và tự xúc ăn cơm.',
    imageUrl: '/ky-niem/scene-06.jpg',
    audioUrl: '/ky-niem/audio/scene-06.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-07',
    dayBadge: 'NGÀY 15 - 16 | 01/10 - 02/10/2026',
    title: 'Tháo ghim vết mổ và tập luyện bàn tay trái',
    subtitle:
      '01/10 tháo ghim vết mổ khô ráo, an toàn. Từ 02/10, Bố kiên trì tập cắm cọc gỗ và vặn ốc trên bàn pegboards để lấy lại cử động cho bàn tay trái.',
    imageUrl: '/ky-niem/scene-07.jpg',
    audioUrl: '/ky-niem/audio/scene-07.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-08',
    dayBadge: 'NGÀY 27 - 36 | 13/10 - 22/10/2026',
    title: 'Về nhà tập đi cầu thang và hẹn ngày ghép sọ',
    subtitle:
      'Về nhà, Bố đi lại khá vững, tự vịn cầu thang và cài được cúc áo. Ngày 22/10 tái khám, gia đình cùng BS. Lê Đức Tâm thống nhất ghép lại mảnh xương sọ tự thân cho Bố.',
    imageUrl: '/ky-niem/scene-08.jpg',
    audioUrl: '/ky-niem/audio/scene-08.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-09',
    dayBadge: 'NGÀY 72 - 76 | 28/11 - 02/12/2026',
    title: 'Ca ghép sọ tự thân thuận lợi và hồi phục nhanh',
    subtitle:
      '28/11 Bố mổ ghép sọ tự thân trong 3 tiếng 10 phút tại BV Đại học Y Hà Nội. Hôm sau Bố tỉnh táo cai máy thở, ngày 30/11 ngồi ăn cháo, đến 02/12 tự đi lại bình thường.',
    imageUrl: '/ky-niem/scene-09.jpg',
    audioUrl: '/ky-niem/audio/scene-09.mp3',
    tone: 'amber',
  },
  {
    id: 'scene-10',
    dayBadge: 'NGÀY 77 | 03/12/2026',
    title: 'Ngày Bố Đinh Hồng Phong ra viện về nhà',
    subtitle:
      '08:53 sáng 03/12/2026, Bố chính thức ra viện trở về cùng Mẹ, các con và các cháu, khép lại chặng đường 77 ngày điều trị đầy kiên cường.',
    imageUrl: '/ky-niem/scene-10.jpg',
    audioUrl: '/ky-niem/audio/scene-10.mp3',
    tone: 'amber',
  },
];

export const STORY_CHAPTERS: StoryChapterMeta[] = [
  {
    id: 'all',
    shortLabel: 'Toàn bộ hành trình',
    title: 'Trọn vẹn 77 ngày điều trị và hồi phục',
    dateRange: '17/09 - 03/12/2026',
    subtitle: 'Từ rạng sáng ngày 17/09 đến ngày Bố ghép sọ xong và ra viện về nhà',
  },
  {
    id: 'ch1',
    shortLabel: 'Chương 1: Cấp cứu & ICU',
    title: 'Chương 1: Ngày 17/09, ca mổ giải áp và những ngày ở ICU',
    dateRange: '17/09 - 22/09/2026',
    subtitle: 'Vượt qua giờ vàng cấp cứu và cột mốc cai máy thở sau năm ngày',
  },
  {
    id: 'ch2',
    shortLabel: 'Chương 2: Tỉnh dậy',
    title: 'Chương 2: Đêm thức canh và thìa cháo đầu tiên',
    dateRange: '23/09 - 27/09/2026',
    subtitle: 'Bố tỉnh táo nói chuyện lại bình thường và tập ăn qua đường miệng',
  },
  {
    id: 'ch3',
    shortLabel: 'Chương 3: Viện 108 & Về nhà',
    title: 'Chương 3: Tập phục hồi ở Viện 108 và thích nghi tại nhà',
    dateRange: '28/09 - 13/10/2026',
    subtitle: 'Từ những bước chân đầu tiên bên Mẹ đến lúc đi lại vững vàng ở nhà',
  },
  {
    id: 'ch4',
    shortLabel: 'Chương 4: Ghép sọ & Ra viện',
    title: 'Chương 4: Tái khám, ghép sọ tự thân và ngày trở về',
    dateRange: '22/10 - 03/12/2026',
    subtitle: 'Đón mảnh xương sọ tự thân trở về trọn vẹn và sum vầy cùng đại gia đình',
  },
];

export const RECOVERY_STORY_MILESTONES: StoryMilestone[] = [
  {
    id: 'm-2026-09-17',
    chapterId: 'ch1',
    dateLabel: '17/09/2026',
    title: 'Cơn đau đầu rạng sáng và chuyến xe cấp cứu giữa trời mưa',
    pillar: 'emergency',
    pillarLabel: 'Cấp cứu kịp thời',
    highlightMetric: 'Mổ giải áp trong giờ vàng',
    imageUrl: '/ky-niem/scene-02.jpg',
    imageCaption: 'Sáng mưa lớn 17/09: đồng nghiệp và con gái cả hỗ trợ Bố trước khi xe cấp cứu đón Bố tới BV Đại học Y Hà Nội.',
    audioUrl: '/ky-niem/audio/scene-02.mp3',
    story:
      'Đêm sang sáng 17/09/2026, Hà Nội mưa to liên tục khiến đường phố đông đúc, tắc nghẽn. Khoảng 03h30 sáng, sau khi trực thay hai ca liên tiếp tại cơ quan, Bố bắt đầu đau đầu dữ dội. Đến 06h00 sáng, đồng nghiệp phát hiện Bố có dấu hiệu bất thường liền báo ngay cho con gái cả làm cùng cơ quan. Sau khi được sơ cứu và nằm nghỉ tạm, dù mưa to kẹt xe đi lại rất vất vả, hơn 10h00 sáng gia đình gọi được xe cấp cứu đưa Bố tới Bệnh viện Đại học Y Hà Nội. Cơn tăng huyết áp vọt lên 194 mmHg đã gây xuất huyết não diện rộng ở bán cầu phải. Kíp mổ lập tức mở nắp sọ giải áp ngay trong giờ vàng và gửi mảnh xương sọ tự thân của Bố sang bảo quản tại Ngân hàng mô Bệnh viện Việt Đức.',
    familyEffort:
      'Nhờ đồng nghiệp và con gái cả phát hiện sớm, sơ cứu kịp thời, cả nhà đã kịp đưa Bố vào viện đúng giờ vàng.',
    medicalDetails: [
      'MRI sọ não trước mổ: Khối máu tụ 46x68 mm thùy thái dương - đỉnh - chẩm phải, đẩy lệch đường giữa 9 mm sang trái.',
      'Can thiệp: Mở nắp sọ giải ép bán cầu phải, hút máu tụ não thất, đặt catheter đo áp lực nội sọ và miếng vá màng cứng sinh học.',
      'Chức năng tim (EF 54%) ổn định; nắp sọ (volet) được gửi bảo quản chuẩn tại Ngân hàng mô BV Hữu nghị Việt Đức.',
    ],
  },
  {
    id: 'm-2026-09-19',
    chapterId: 'ch1',
    dateLabel: '18/09 - 19/09/2026',
    title: 'Tín hiệu đáng mừng đầu tiên sau hai ngày ở phòng ICU',
    pillar: 'resilience',
    pillarLabel: 'Tín hiệu hồi phục',
    highlightMetric: 'Đường giữa não cân đối lại',
    imageUrl: '/ky-niem/scene-03.jpg',
    imageCaption: 'Ngoài cửa phòng mổ BV Đại học Y Hà Nội, Mẹ và các con lặng lẽ ngồi chờ tin Bố.',
    audioUrl: '/ky-niem/audio/scene-03.mp3',
    story:
      'Hai ngày đầu trong phòng Hồi sức tích cực, Bố hôn mê sâu, thở máy hoàn toàn và nuôi ăn qua sonde dạ dày. Đến ngày 19/09, phim chụp CT kiểm tra mang lại tin vui đầu tiên: đường giữa não của Bố đã cân đối trở lại, qua được nguy cơ tụt não. Nhìn qua ô kính thăm bệnh, cả nhà thấy tay phải Bố đã nắm mở chặt được.',
    familyEffort:
      'Mỗi ngày chỉ được nhìn Bố từ bên ngoài theo giờ quy định, Mẹ và các con thay nhau túc trực chờ từng kết quả chụp chiếu và động viên nhau giữ bình tĩnh.',
    medicalDetails: [
      'CT sọ não 19/09: Đường giữa cân đối, hệ thống não thất không giãn, ống dẫn lưu hoạt động tốt.',
      'Siêu âm Doppler chi dưới 18/09: Không có huyết khối tĩnh mạch nông/sâu hai chân, loại trừ rủi ro tắc mạch phổi.',
      'Suy thận cấp phản ứng được kiểm soát bằng thuốc và dịch truyền, không phải lọc máu.',
    ],
  },
  {
    id: 'm-2026-09-22',
    chapterId: 'ch1',
    dateLabel: '20/09 - 22/09/2026 (09:30)',
    title: 'Cai máy thở thành công, tránh được mở khí quản',
    pillar: 'resilience',
    pillarLabel: 'Sức bật của Bố',
    highlightMetric: 'SpO2 99-100% tự thở',
    imageUrl: '/ky-niem/scene-04.jpg',
    imageCaption: 'Sáng ngày thứ 5 (22/09), Bố cai máy thở thành công trong phòng bệnh tràn nắng sớm.',
    audioUrl: '/ky-niem/audio/scene-04.mp3',
    story:
      'Ngày 21/09, phim X-quang thấy phổi hai bên có dấu hiệu ứ dịch do thở máy nhiều ngày, bác sĩ từng tính đến phương án mở khí quản ở cổ để bảo vệ phổi. Nhưng sang sáng 22/09, đúng 09h30, Bố vượt qua bài kiểm tra hô hấp và cai máy thở thành công, tự thở khỏe với oxy máu đạt 99-100%.',
    medicalDetails: [
      'X-quang phổi 21/09: Dày tổ chức kẽ hai bên, không tràn dịch hay tràn khí màng phổi.',
      'Ngày 22/09: Cai máy thở thành công sau 4,33 ngày thở máy, huyết áp được kiểm soát ổn định để tưới máu não.',
    ],
  },
  {
    id: 'm-2026-09-23',
    chapterId: 'ch2',
    dateLabel: '23/09/2026',
    title: 'Về Khoa Ngoại, Bố tỉnh táo nói chuyện và đêm cả nhà thức canh',
    pillar: 'family',
    pillarLabel: 'Gia đình túc trực',
    highlightMetric: 'Canh tri giác mỗi 1 giờ/lần',
    story:
      'Ngày 23/09, Bố chuyển từ phòng ICU về Khoa Ngoại. Bố tỉnh hẳn, nhận ra từng người trong nhà và nói chuyện, kể chuyện rành rọt như bình thường, chứng tỏ vùng ngôn ngữ không bị ảnh hưởng. Chân trái Bố bắt đầu cử động nhiều hơn và tay trái đã co nhẹ được.',
    familyEffort:
      'Đêm 23/09 rạng sáng 24/09, có lúc nhịp tim Bố hạ dưới 50 lần/phút và Bố ngủ li bì nhiều nên bác sĩ dặn phải canh sát. Cả nhà chia ca thức trắng, cứ mỗi tiếng lại khẽ đánh thức Bố hỏi chuyện cho tỉnh táo và giữ tay phải để Bố không tự giật ống thông.',
    medicalDetails: [
      'Thần kinh: Nhận thức tốt, ngôn ngữ bình thường, đường truyền vận động bên trái không bị đứt gãy hoàn toàn.',
      'Chăm sóc đặc biệt: Theo dõi tri giác mỗi 1 giờ/lần suốt đêm nhằm loại trừ nguy cơ tăng áp lực nội sọ thứ phát.',
    ],
  },
  {
    id: 'm-2026-09-24',
    chapterId: 'ch2',
    dateLabel: '24/09/2026',
    title: 'Rút ống dẫn lưu trên đầu và ăn thìa cháo đầu tiên',
    pillar: 'milestone',
    pillarLabel: 'Cột mốc hồi phục',
    highlightMetric: 'Nuốt gọn gàng, không sặc',
    imageUrl: '/ky-niem/scene-05.jpg',
    imageCaption: 'Tại Khoa Ngoại BV Đại học Y Hà Nội: Mẹ đút thìa cháo thịt đầu tiên cho Bố sau nhiều ngày truyền dịch.',
    audioUrl: '/ky-niem/audio/scene-05.mp3',
    story:
      'Qua một đêm theo dõi ổn định, bác sĩ rút cả ống dẫn lưu trên đầu lẫn ống sonde dạ dày cho Bố. Trưa 24/09, Bố bắt đầu ăn thử những thìa cháo thịt đầu tiên qua đường miệng. Phản xạ nuốt của Bố rất tốt, ăn gọn gàng và không hề bị sặc.',
    familyEffort:
      'Người nhà kê đầu giường cao hơn 60 độ suốt bữa ăn, đút từng thìa nhỏ và để ý kỹ nhịp thở của Bố.',
  },
  {
    id: 'm-2026-09-28',
    chapterId: 'ch3',
    dateLabel: '28/09/2026',
    title: 'Chuyển sang Viện 108 và những bước chân đầu tiên bên Mẹ',
    pillar: 'resilience',
    pillarLabel: 'Nỗ lực tập luyện',
    highlightMetric: 'Tự ngồi vững & tập đi ngay tối 28/09',
    imageUrl: '/ky-niem/scene-06.jpg',
    imageCaption: 'Ngày thứ 11 tại Khoa Phục hồi chức năng BV TWQĐ 108: Mẹ đi kèm bên trái dìu Bố bước những bước đầu tiên.',
    audioUrl: '/ky-niem/audio/scene-06.mp3',
    story:
      'Chỉ 11 ngày sau cơn xuất huyết não, vết mổ trên đầu đã khô ráo, Bố ngồi vững và được chuyển sang Khoa Phục hồi chức năng, Bệnh viện TWQĐ 108. Ngay tối 28/09 tại viện mới, được Mẹ dìu bên cạnh, Bố đã đứng dậy đi được những bước ngắn đầu tiên và tự xúc ăn cơm được.',
    familyEffort:
      'Mẹ đi sát bên cạnh đỡ tay Bố trong từng bước tập đi; các con lo thuốc men và chuẩn bị đồ dùng phục hồi chức năng hàng ngày.',
    medicalDetails: [
      'Đáp ứng tim mạch tốt khi thay đổi tư thế ngồi/đứng, không tụt huyết áp tư thế.',
      'Phác đồ Viện 108: Giữ thuốc chống động kinh Keppra 500mg kết hợp thuốc kiểm soát huyết áp và tập Vật lý trị liệu hàng ngày.',
    ],
  },
  {
    id: 'm-2026-10-01',
    chapterId: 'ch3',
    dateLabel: '01/10 - 02/10/2026',
    title: 'Tháo ghim vết mổ an toàn và kiên trì luyện đôi tay',
    pillar: 'resilience',
    pillarLabel: 'Nỗ lực tập luyện',
    highlightMetric: 'Đạt 6 điểm mỗi bài tập trị liệu',
    imageUrl: '/ky-niem/scene-07.jpg',
    imageCaption: 'Trong phòng tập Hoạt động trị liệu: Bố chăm chú tập cắm cọc gỗ và vặn ốc trên bàn pegboards.',
    audioUrl: '/ky-niem/audio/scene-07.mp3',
    story:
      'Ngày 01/10, bác sĩ Viện 108 tháo toàn bộ ghim vết mổ trên đầu, vết thương liền sẹo khô ráo, không còn lo nhiễm trùng. Từ ngày 02/10, Bố bước vào các bài tập Hoạt động trị liệu trên bàn pegboards (cắm cọc gỗ, vặn ốc vít, xâu hạt) để tập lại sự khéo léo cho từng ngón tay trái.',
    medicalDetails: [
      'Bài tập giúp kích thích khả năng bù trừ thần kinh, phục hồi dần thao tác cầm nắm và tự sinh hoạt.',
    ],
  },
  {
    id: 'm-2026-10-13',
    chapterId: 'ch3',
    dateLabel: '13/10/2026',
    title: 'Về nhà tập đi lại và để ý tầm nhìn bên trái cho Bố',
    pillar: 'family',
    pillarLabel: 'Chăm sóc tại nhà',
    highlightMetric: 'Đi lại vững, sinh hoạt an toàn tại nhà',
    story:
      'Khi xuất viện về nhà, Bố đi lại khá vững, nói năng rõ chữ nhưng bị hạn chế tầm nhìn phía bên trái (bán manh trái). Cả nhà sắp xếp lại sinh hoạt trong phòng gọn gàng, thoáng lối đi để Bố tự tin đi lại mỗi ngày.',
    familyEffort:
      'Người nhà luôn chủ động đứng và nói chuyện từ phía bên trái để Bố chú ý, đồng thời nhắc Bố đội mũ bảo vệ sọ mỗi khi di chuyển trước ngày ghép sọ.',
    medicalDetails: [
      'Xử trí sáng 13/10: Khi Bố lỡ uống nhầm 1 viên Amlodipine, gia đình chủ động hỏi và không uống bù Betaloc để tránh tụt huyết áp.',
    ],
  },
  {
    id: 'm-2026-10-22',
    chapterId: 'ch4',
    dateLabel: '22/10/2026',
    title: 'Tái khám: Đi cầu thang vững, tự cài cúc áo và chốt ghép sọ tự thân',
    pillar: 'milestone',
    pillarLabel: 'Cột mốc hồi phục',
    highlightMetric: 'Dừng Betaloc Zok, mạch về 65-70',
    imageUrl: '/ky-niem/scene-08.jpg',
    imageCaption: 'Tại nhà ở Hà Nội: Bố vịn lan can đi cầu thang vững vàng, chờ ngày ghép lại mảnh xương sọ tự thân.',
    audioUrl: '/ky-niem/audio/scene-08.mp3',
    story:
      'Hơn một tháng sau ngày cấp cứu, Bố tự vịn lan can lên xuống cầu thang vững vàng, tự mặc áo cài cúc đúng và đeo kính dùng nhíp nhổ râu được. Khi tái khám tại BV Đại học Y Hà Nội, kết quả chụp chiếu cho thấy vùng tổn thương đã thu gọn lại, đồng thời bác sĩ phát hiện nhịp tim Bố hơi chậm (43 nhịp/phút) nên BS. Lê Đức Tâm cho dừng hẳn Betaloc Zok.',
    familyEffort:
      'Gia đình thống nhất chọn ghép lại chính mảnh xương sọ tự thân của Bố đang bảo quản tại Ngân hàng mô Việt Đức.',
    medicalDetails: [
      'CT sọ 22/10: Vùng tổn thương cũ thu gọn còn 38x66 mm, não thất cân đối; đo thị trường xác nhận bán manh đồng danh bên trái.',
      'Sau khi dừng Betaloc Zok theo y lệnh, nhịp mạch của Bố phục hồi ổn định về 65-70 chu kỳ/phút.',
    ],
  },
  {
    id: 'm-2026-11-28',
    chapterId: 'ch4',
    dateLabel: '28/11 - 03/12/2026',
    title: 'Ghép sọ tự thân thuận lợi và ngày Bố ra viện về nhà',
    pillar: 'resilience',
    pillarLabel: 'Hồi phục trọn vẹn',
    highlightMetric: '03/12/2026 chính thức về nhà',
    imageUrl: '/ky-niem/scene-10.jpg',
    imageCaption: 'Sáng 03/12/2026: Bố chính thức ra viện trở về nhà cùng Mẹ, các con và các cháu.',
    audioUrl: '/ky-niem/audio/scene-10.mp3',
    story:
      'Chiều 28/11/2026, Bố vào phòng mổ lúc 13h20 để ghép lại mảnh xương sọ tự thân, đến 16h30 thì ca mổ xong xuôi. Sáng 29/11, Bố tỉnh táo cai máy thở ở phòng Hồi tỉnh rồi chiều chuyển về Khoa Ngoại. Ngày 30/11 Bố ngồi dựa giường ăn cháo, đến ngày 02/12 đã tự đi lại chậm rãi và đi vệ sinh bình thường. Đúng 08h53 sáng 03/12/2026, Bố chính thức ra viện về nhà.',
    familyEffort:
      'Mẹ và các con thay nhau túc trực bên viện từ lúc Bố lên bàn mổ cho đến sáng đón Bố về nhà, khép lại 77 ngày điều trị dài nhất của cả gia đình.',
    medicalDetails: [
      'Xét nghiệm hậu phẫu 29/11 (14:03): Khí máu động mạch hồi phục hoàn toàn (pH 7.439, Lactat về 0.7 mmol/L, SO2 97.3%).',
      'Giấy ra viện số 367596/2026 (03/12/2026): Đủ điều kiện về thẳng nhà, hẹn tái khám sau 1 tháng vào ngày 31/12/2026 tại BV Đại học Y Hà Nội.',
    ],
  },
];

export const GRATITUDE_LIST: GratitudeItem[] = [
  {
    id: 'grat-dhyhn',
    title: 'Kíp phẫu thuật & ThS.BS Lê Đức Tâm',
    place: 'Bệnh viện Đại học Y Hà Nội',
    message:
      'Cảm ơn các bác sĩ đã quyết định mổ giải áp kịp thời ngày 17/09, chăm sóc tận tình trong những ngày Bố nằm ICU và thực hiện thuận lợi ca ghép sọ tự thân ngày 28/11.',
    tone: 'indigo',
  },
  {
    id: 'grat-108',
    title: 'Đội ngũ bác sĩ & kỹ thuật viên PHCN',
    place: 'Bệnh viện TWQĐ 108',
    message:
      'Cảm ơn các bác sĩ và kỹ thuật viên đã kiên nhẫn hướng dẫn từng bài tập vận động, tập tay để Bố tự đi lại và sinh hoạt được như hôm nay.',
    tone: 'emerald',
  },
  {
    id: 'grat-vietduc',
    title: 'Đội ngũ Ngân hàng mô',
    place: 'Bệnh viện Hữu nghị Việt Đức',
    message:
      'Cảm ơn Ngân hàng mô đã bảo quản nguyên vẹn mảnh xương sọ tự thân của Bố suốt hơn hai tháng chờ ngày ghép lại.',
    tone: 'sky',
  },
  {
    id: 'grat-family',
    title: 'Quý đồng nghiệp, Mẹ & Đại gia đình',
    place: 'Cơ quan & Gia đình tại Hà Nội',
    message:
      'Cảm ơn anh chị em đồng nghiệp tại cơ quan đã hỗ trợ kịp thời sáng 17/09; cảm ơn Mẹ, các con, các cháu cùng họ hàng bạn bè đã luôn hỏi thăm, động viên và ở bên gia đình suốt hơn hai tháng qua.',
    tone: 'amber',
  },
];
