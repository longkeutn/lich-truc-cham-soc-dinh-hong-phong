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
    label: 'Ngày vượt cửa tử',
    sublabel: 'Cấp cứu giải áp kịp thời',
    tone: 'rose',
  },
  {
    value: '05 ngày',
    label: 'Cai máy thở ngoạn mục',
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
    label: 'Ghép sọ & Ra viện',
    sublabel: '28/11 mổ, 03/12 về nhà',
    tone: 'amber',
  },
];

export const STORY_CINEMA_SCENES: StoryCinemaScene[] = [
  {
    id: 'scene-01',
    dayBadge: 'NGÀY 1 | 03:30 SÁNG 17/09/2026',
    title: 'Cơn bão giữa trời mưa lớn & tắc đường Hà Nội',
    subtitle:
      'Đêm 17/09 trời mưa to liên tục tới tận sáng; sau 2 ca trực liên tiếp tại 477 Nguyễn Trãi (Hà Nội), Bố đau đầu dữ dội giữa lúc đường phố đông đúc tắc nghẽn.',
    imageUrl: '/ky-niem/scene-01.jpg',
    audioUrl: '/ky-niem/audio/scene-01.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-02',
    dayBadge: 'NGÀY 1 | 06:00 - 10:00 SÁNG 17/09/2026',
    title: 'Vượt mưa lớn & kẹt xe giành giật giờ vàng',
    subtitle:
      '06:00 sáng, đồng nghiệp phát hiện bất thường và báo con gái cả cùng cơ quan. Giữa trời mưa lớn tắc đường, hơn 10:00 gia đình vượt khó đưa xe cấp cứu đón Bố tới BV ĐHYHN.',
    imageUrl: '/ky-niem/scene-02.jpg',
    audioUrl: '/ky-niem/audio/scene-02.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-03',
    dayBadge: 'NGÀY 1 - 3 | 17/09 - 19/09/2026',
    title: 'Ca mổ giờ vàng & những giờ phút lo âu bên ngoài phòng mổ',
    subtitle:
      'Huyết áp 194 mmHg gây xuất huyết não - mổ giải áp giờ vàng, gửi xương sọ BV Việt Đức. Bên ngoài phòng mổ, Mẹ và các con lặng lẽ chờ đợi.',
    imageUrl: '/ky-niem/scene-03.jpg',
    audioUrl: '/ky-niem/audio/scene-03.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-04',
    dayBadge: 'NGÀY 5 | 09:30 SÁNG 22/09/2026',
    title: 'Cai máy thở ngoạn mục, tự thở khỏe mạnh',
    subtitle:
      'Chỉ sau 5 ngày, 09:30 sáng 22/09 Bố rút ống thở thành công, thoát nguy cơ mở khí quản với chỉ số SpO2 đạt 99-100%.',
    imageUrl: '/ky-niem/scene-04.jpg',
    audioUrl: '/ky-niem/audio/scene-04.mp3',
    tone: 'sky',
  },
  {
    id: 'scene-05',
    dayBadge: 'NGÀY 7 - 8 | 23/09 - 24/09/2026',
    title: 'Tiếng nói trở lại, đêm thức canh & thìa cháo đầu tiên',
    subtitle:
      '23/09 về Khoa Ngoại, Bố tỉnh táo trò chuyện mạch lạc; cả nhà thức canh mỗi 1 giờ. Trưa 24/09 rút ống dẫn lưu đầu, ăn thìa cháo đầu tiên không sặc.',
    imageUrl: '/ky-niem/scene-05.jpg',
    audioUrl: '/ky-niem/audio/scene-05.mp3',
    tone: 'sky',
  },
  {
    id: 'scene-06',
    dayBadge: 'NGÀY 11 | 28/09/2026',
    title: 'Những bước chân đầu tiên bên Mẹ tại Viện 108',
    subtitle:
      'Ngày thứ 11 chuyển Khoa PHCN BV TWQĐ 108: ngay tối 28/09, có Mẹ kề vai dìu đỡ bên trái, Bố đã bước đi những bước chân đầu tiên và tự xúc cơm.',
    imageUrl: '/ky-niem/scene-06.jpg',
    audioUrl: '/ky-niem/audio/scene-06.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-07',
    dayBadge: 'NGÀY 15 - 16 | 01/10 - 02/10/2026',
    title: 'Kiên trì đánh thức từng ngón tay trên bàn trị liệu',
    subtitle:
      '01/10 tháo ghim vết mổ an toàn; từ 02/10 Bố miệt mài tập bàn pegboards, đánh thức từng cử động khéo léo của đôi bàn tay trái.',
    imageUrl: '/ky-niem/scene-07.jpg',
    audioUrl: '/ky-niem/audio/scene-07.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-08',
    dayBadge: 'NGÀY 27 - 36 | 13/10 - 22/10/2026',
    title: 'Trở về nhà tại Hà Nội & thống nhất ghép sọ tự thân',
    subtitle:
      'Về nhà, Bố đi lại vững vàng, tự vịn cầu thang và tự cài cúc áo. Ngày 22/10 tái khám, gia đình cùng BS. Lê Đức Tâm thống nhất đón mảnh xương sọ tự thân trở về.',
    imageUrl: '/ky-niem/scene-08.jpg',
    audioUrl: '/ky-niem/audio/scene-08.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-09',
    dayBadge: 'NGÀY 72 - 76 | 28/11 - 02/12/2026',
    title: 'Ghép sọ tự thân thành công & hồi phục phi thường',
    subtitle:
      '28/11: Ca phẫu thuật ghép sọ tự thân thành công (3h10p) tại BV Đại học Y Hà Nội. 29/11 rút ống thở, 30/11 ngồi ăn cháo, 02/12 tự đi lại bình thường.',
    imageUrl: '/ky-niem/scene-09.jpg',
    audioUrl: '/ky-niem/audio/scene-09.mp3',
    tone: 'amber',
  },
  {
    id: 'scene-10',
    dayBadge: 'NGÀY 77 | 03/12/2026',
    title: 'Chào mừng Bố Đinh Hồng Phong trở về đại gia đình',
    subtitle:
      '08:53 sáng 03/12/2026: Bố chính thức ra viện trở về trong vòng tay đại gia đình sau 77 ngày vượt bão đầy kiên cường.',
    imageUrl: '/ky-niem/scene-10.jpg',
    audioUrl: '/ky-niem/audio/scene-10.mp3',
    tone: 'amber',
  },
];

export const STORY_CHAPTERS: StoryChapterMeta[] = [
  {
    id: 'all',
    shortLabel: 'Toàn bộ hành trình',
    title: 'Trọn vẹn câu chuyện 77 ngày vượt bão',
    dateRange: '17/09 - 03/12/2026',
    subtitle: 'Từ rạng sáng nguy kịch tại Hà Nội đến ngày Bố ghép sọ hoàn thiện và trở về bên đại gia đình',
  },
  {
    id: 'ch1',
    shortLabel: 'Chương 1: Giờ Sinh Tử',
    title: 'Chương 1: Biến Cố, Cấp Cứu Kịp Thời & Những Ngày ICU',
    dateRange: '17/09 - 22/09/2026',
    subtitle: 'Từ 477 Nguyễn Trãi tới ca mổ giải áp giờ vàng và cột mốc rút ống thở kỳ diệu',
  },
  {
    id: 'ch2',
    shortLabel: 'Chương 2: Tỉnh Dậy',
    title: 'Chương 2: Đêm Thức Canh & Tiếng Nói Trở Lại',
    dateRange: '23/09 - 27/09/2026',
    subtitle: 'Những giờ phút cả nhà thức gọi Bố từng giờ và thìa cháo ấm đầu tiên',
  },
  {
    id: 'ch3',
    shortLabel: 'Chương 3: Viện 108 & Về Nhà',
    title: 'Chương 3: Bước Chân Kiên Cường Tại Viện 108 & Thích Nghi Tại Nhà',
    dateRange: '28/09 - 13/10/2026',
    subtitle: 'Từ bước đi đầu tiên bên Mẹ đến những ngày sinh hoạt vững vàng tại nhà phố Hà Nội',
  },
  {
    id: 'ch4',
    shortLabel: 'Chương 4: Ghép Sọ & Trở Về',
    title: 'Chương 4: Tái Khám, Ca Ghép Sọ Tự Thân & Ngày Ra Viện',
    dateRange: '22/10 - 03/12/2026',
    subtitle: 'Đón mảnh xương sọ tự thân trở về trọn vẹn và sum vầy cùng đại gia đình',
  },
];

export const RECOVERY_STORY_MILESTONES: StoryMilestone[] = [
  {
    id: 'm-2026-09-17',
    chapterId: 'ch1',
    dateLabel: '17/09/2026',
    title: 'Cơn bão huyết áp rạng sáng và quyết định cấp cứu giữ lại sự sống',
    pillar: 'emergency',
    pillarLabel: 'Cấp cứu kịp thời',
    highlightMetric: 'Mổ giải áp ngay giờ vàng',
    imageUrl: '/ky-niem/scene-02.jpg',
    imageCaption: 'Sáng 17/09 tại Học viện Khoa học Xã hội (477 Nguyễn Trãi) - chuyến xe cấp cứu kịp thời đưa Bố tới BV Đại học Y Hà Nội.',
    audioUrl: '/ky-niem/audio/scene-02.mp3',
    story:
      'Đêm sang sáng 17/09/2026, Hà Nội mưa to liên tục khiến đường phố đông đúc, tắc nghẽn nghiêm trọng. Khoảng 03h30 sáng, sau khi trực thay làm 2 ca làm việc liên tiếp tại Học viện Khoa học Xã hội (477 Nguyễn Trãi, Hà Nội), Bố bắt đầu thấy đau đầu dữ dội. Đến 06h00 sáng, một đồng nghiệp đi làm sớm phát hiện Bố có dấu hiệu bất thường đã kịp thời báo cho con gái cả làm cùng cơ quan. Sau khi sơ cứu và nằm nghỉ tại cơ quan, dù trời mưa to tắc đường gây rất nhiều khó khăn cho việc di chuyển, hơn 10h00 sáng gia đình đã gọi được xe cấp cứu đưa Bố tới Bệnh viện Đại học Y Hà Nội. Cơn tăng huyết áp cấp cứu vọt lên 194 mmHg đã gây xuất huyết não diện rộng ở bán cầu phải. Kíp phẫu thuật lập tức mở nắp sọ giải áp ngay trong giờ vàng, giành lại sự sống cho Bố và gửi mảnh xương sọ tự thân đi bảo quản nguyên vẹn tại Ngân hàng mô BV Việt Đức.',
    familyEffort:
      'Từ đồng nghiệp đi làm sớm, con gái cả cùng cơ quan sơ cứu kịp thời đến cả đại gia đình gọi xe cấp cứu và túc trực ngoài phòng mổ ICU - tất cả đã phối hợp giữ bình tĩnh trong thời khắc sinh tử.',
    medicalDetails: [
      'MRI sọ não trước mổ: Khối máu tụ 46x68 mm thùy thái dương - đỉnh - chẩm phải, đẩy lệch đường giữa 9 mm sang trái.',
      'Can thiệp: Mở nắp sọ giải ép bán cầu phải, hút máu tụ não thất, đặt catheter đo áp lực nội sọ và miếng vá màng cứng sinh học.',
      'Chức năng tim (EF 54%) còn tốt; nắp sọ (volet) được gửi bảo quản chuẩn tại Ngân hàng mô BV Hữu nghị Việt Đức.',
    ],
  },
  {
    id: 'm-2026-09-19',
    chapterId: 'ch1',
    dateLabel: '18/09 - 19/09/2026',
    title: 'Tín hiệu hy vọng đầu tiên sau những ngày nín thở ở ICU',
    pillar: 'resilience',
    pillarLabel: 'Tín hiệu hồi sinh',
    highlightMetric: 'Đường giữa não cân đối lại',
    imageUrl: '/ky-niem/scene-03.jpg',
    imageCaption: 'Bên ngoài phòng mổ Bệnh viện Đại học Y Hà Nội - Mẹ và các con lặng lẽ ngồi chờ, đồng lòng lo lắng cho Bố trong thời khắc sinh tử.',
    audioUrl: '/ky-niem/audio/scene-03.mp3',
    story:
      'Hai ngày đầu tại phòng Hồi sức tích cực, Bố hôn mê sâu, thở máy hoàn toàn và nuôi dưỡng qua sonde dạ dày. Đến ngày 19/09, kết quả chụp CT kiểm tra mang lại tia sáng đầu tiên: đường giữa não của Bố đã cân đối trở lại, nguy cơ tụt não đe dọa tính mạng chính thức được đẩy lùi. Quan sát qua kính thăm bệnh, tay phải Bố đã nắm mở chặt được.',
    familyEffort:
      'Gia đình tuân thủ nghiêm ngặt quy định cách ly vô trùng ICU, theo dõi từng bản cập nhật cận lâm sàng và động viên tinh thần nhau giữ vững niềm tin.',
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
    title: 'Vượt cửa ải cai máy thở ngoạn mục, thoát nguy cơ mở khí quản',
    pillar: 'resilience',
    pillarLabel: 'Nỗ lực của Bố',
    highlightMetric: 'SpO2 99-100% tự thở',
    imageUrl: '/ky-niem/scene-04.jpg',
    imageCaption: 'Sáng ngày thứ 5 (22/09) - ánh nắng ban mai ngập tràn phòng bệnh khi Bố rút ống thở thành công.',
    audioUrl: '/ky-niem/audio/scene-04.mp3',
    story:
      'Ngày 21/09, phim X-quang ghi nhận phổi hai bên có dấu hiệu ứ đọng dịch do thở máy nhiều ngày, bác sĩ từng tính đến phương án mở khí quản ở cổ để bảo vệ phổi. Nhưng chỉ một ngày sau, đúng 09h30 sáng 22/09, Bố vượt qua bài kiểm tra hô hấp, rút ống nội khí quản thành công với oxy máu đạt mức tuyệt đối 99-100%, tự thở khỏe mạnh.',
    medicalDetails: [
      'X-quang phổi 21/09: Dày tổ chức kẽ hai bên, không tràn dịch hay tràn khí màng phổi.',
      'Ngày 22/09: Rút ống nội khí quản thành công sau 4,33 ngày thở máy, huyết áp được kiểm soát ổn định để tưới máu não.',
    ],
  },
  {
    id: 'm-2026-09-23',
    chapterId: 'ch2',
    dateLabel: '23/09/2026',
    title: 'Về Khoa Ngoại, Bố tỉnh táo cất tiếng nói và đêm cả nhà thức canh',
    pillar: 'family',
    pillarLabel: 'Gia đình đồng hành',
    highlightMetric: 'Canh tri giác mỗi 1 giờ/lần',
    story:
      'Ngày 23/09 trở thành khoảnh khắc vỡ òa khi Bố được rời phòng ICU về Khoa Ngoại. Bố tỉnh táo hoàn toàn, nhận ra từng người thân và có thể nói chuyện, kể chuyện mạch lạc - khẳng định vùng ngôn ngữ bán cầu trái không hề bị tổn thương. Chân trái Bố bắt đầu cử động nhiều hơn và tay trái đã co nhẹ được.',
    familyEffort:
      'Đêm 23/09 và sáng 24/09, khi nhịp tim Bố có lúc hạ dưới 50 lần/phút và Bố buồn ngủ nhiều, bác sĩ giao nhiệm vụ theo dõi tri giác sát sao. Cả nhà thay phiên thức trắng, đều đặn mỗi 1 tiếng đánh thức Bố trò chuyện đơn giản và canh giữ tay phải để Bố không tự rút ống thông.',
    medicalDetails: [
      'Thần kinh: Nhận thức tốt, ngôn ngữ bình thường, đường truyền vận động bên trái không bị đứt gãy hoàn toàn.',
      'Chăm sóc đặc biệt: Theo dõi Neuro checks mỗi 1 giờ/lần suốt đêm nhằm loại trừ nguy cơ tăng áp lực nội sọ thứ phát.',
    ],
  },
  {
    id: 'm-2026-09-24',
    chapterId: 'ch2',
    dateLabel: '24/09/2026',
    title: 'Rút ống dẫn lưu trên đầu và ăn thìa cháo đầu tiên',
    pillar: 'milestone',
    pillarLabel: 'Cột mốc hồi phục',
    highlightMetric: 'Nuốt an toàn, không sặc',
    imageUrl: '/ky-niem/scene-05.jpg',
    imageCaption: 'Khoảnh khắc ấm lòng tại Khoa Ngoại BV Đại học Y Hà Nội - Mẹ đút thìa cháo đầu tiên trong niềm hạnh phúc của các con.',
    audioUrl: '/ky-niem/audio/scene-05.mp3',
    story:
      'Sau đêm thức canh an toàn, bác sĩ chính thức rút cả ống dẫn lưu dịch sọ não trên đầu lẫn ống thông dạ dày cho Bố. Không còn vướng víu, trưa 24/09 Bố bắt đầu tập ăn những thìa cháo thịt đầu tiên qua đường miệng. Phản xạ nuốt của Bố hoạt động rất tốt, không hề bị sặc.',
    familyEffort:
      'Người nhà cẩn thận kê đầu giường cao hơn 60 độ trong suốt bữa ăn, đút từng thìa nhỏ và theo dõi sát nhịp thở cho Bố.',
  },
  {
    id: 'm-2026-09-28',
    chapterId: 'ch3',
    dateLabel: '28/09/2026',
    title: 'Chuyển Viện 108 và những bước chân đầu tiên bên Mẹ',
    pillar: 'resilience',
    pillarLabel: 'Nỗ lực của Bố',
    highlightMetric: 'Tự ngồi vững & tập đi ngay tối 28/09',
    imageUrl: '/ky-niem/scene-06.jpg',
    imageCaption: 'Ngày thứ 11 tại Khoa Phục hồi chức năng BV TWQĐ 108 - Mẹ kề vai bên trái dìu từng bước chân đầu tiên của Bố.',
    audioUrl: '/ky-niem/audio/scene-06.mp3',
    story:
      'Chỉ sau 11 ngày kể từ cơn đột quỵ thập tử nhất sinh, vết mổ sọ não của Bố đã khô ráo, Bố tự ngồi vững và được chuyển sang Khoa Phục hồi chức năng - Bệnh viện TWQĐ 108. Kỳ tích nối tiếp kỳ tích: ngay tối 28/09 tại viện mới, được Mẹ dìu đỡ bên cạnh, Bố đã đứng dậy bước đi được những bước ngắn đầu tiên và tự xúc ăn cơm được!',
    familyEffort:
      'Mẹ luôn kề vai làm điểm tựa vững chắc cho từng bước chân đầu tiên của Bố; các con sắp xếp tiếp tế thuốc men và chuẩn bị đồ tập trị liệu.',
    medicalDetails: [
      'Đáp ứng tim mạch tốt khi thay đổi tư thế ngồi/đứng, không tụt huyết áp tư thế.',
      'Phác đồ Viện 108: Giữ thuốc chống động kinh Keppra 500mg kết hợp thuốc kiểm soát huyết áp và tập Vật lý trị liệu hàng ngày.',
    ],
  },
  {
    id: 'm-2026-10-01',
    chapterId: 'ch3',
    dateLabel: '01/10 - 02/10/2026',
    title: 'Tháo ghim vết mổ an toàn và kiên trì luyện đôi tay khéo léo',
    pillar: 'resilience',
    pillarLabel: 'Nỗ lực của Bố',
    highlightMetric: 'Đạt 6 điểm mỗi bài tập trị liệu',
    imageUrl: '/ky-niem/scene-07.jpg',
    imageCaption: 'Góc phòng tập Hoạt động trị liệu đầy nắng - Bố tập trung rèn luyện đôi bàn tay trái trên bàn pegboards.',
    audioUrl: '/ky-niem/audio/scene-07.mp3',
    story:
      'Ngày 01/10, bác sĩ Viện 108 tiến hành tháo toàn bộ ghim vết mổ trên đầu - vết thương liền sẹo khô ráo, khép lại hoàn toàn nguy cơ nhiễm trùng. Từ ngày 02/10, Bố bước vào bài tập Hoạt động trị liệu chuyên sâu trên bàn pegboards (cắm cọc gỗ, vặn ốc vít, xâu hạt chuỗi) để đánh thức từng ngón tay trái.',
    medicalDetails: [
      'Mục tiêu Hoạt động trị liệu: Kích thích tính mềm dẻo thần kinh (neuroplasticity), phục hồi cầm nắm gọng kìm và sinh hoạt độc lập.',
    ],
  },
  {
    id: 'm-2026-10-13',
    chapterId: 'ch3',
    dateLabel: '13/10/2026',
    title: 'Về nhà thích nghi và bảo vệ tầm nhìn bên trái cho Bố',
    pillar: 'family',
    pillarLabel: 'Gia đình đồng hành',
    highlightMetric: 'Đi lại vững vàng, thích nghi an toàn tại nhà',
    story:
      'Khi xuất viện về nhà, Bố đi lại khá vững, nói năng tròn vành rõ chữ nhưng bộc lộ rõ tình trạng bán manh bên trái. Thay vì lo lắng, cả gia đình nhẹ nhàng đồng hành, tạo không gian sinh hoạt thân thiện và an toàn cho Bố mỗi ngày.',
    familyEffort:
      'Cả nhà luôn chủ động tiếp cận, trò chuyện và đi kèm từ phía bên trái để hỗ trợ tầm nhìn, đồng thời nhắc Bố đội mũ bảo vệ sọ mỗi khi di chuyển trước ngày ghép sọ.',
    medicalDetails: [
      'Xử trí thông minh sáng 13/10: Khi Bố lỡ uống nhầm 1 viên Amlodipine, gia đình quyết định đúng đắn không uống bù Betaloc để tránh tụt huyết áp chồng chéo.',
    ],
  },
  {
    id: 'm-2026-10-22',
    chapterId: 'ch4',
    dateLabel: '22/10/2026',
    title: 'Tái khám: Đi cầu thang vững vàng, tự cài cúc áo và chỉnh thuốc kịp thời',
    pillar: 'milestone',
    pillarLabel: 'Cột mốc hồi phục',
    highlightMetric: 'Dừng Betaloc Zok, mạch hồi phục 65-70',
    imageUrl: '/ky-niem/scene-08.jpg',
    imageCaption: 'Tại nhà phố Hà Nội - Bố tự tin vịn lan can cầu thang vững vàng, chuẩn bị đón mảnh xương sọ tự thân trở về.',
    audioUrl: '/ky-niem/audio/scene-08.mp3',
    story:
      'Chỉ hơn một tháng sau biến cố, Bố đã tự vịn lan can lên xuống cầu thang vững vàng, tự mặc áo cài cúc đúng và đeo kính dùng nhíp nhổ râu được. Kết quả tái khám tại BV Đại học Y Hà Nội cho thấy các chỉ số tiền phẫu rất đẹp, phát hiện kịp thời nhịp tim chậm 43 chu kỳ/phút nên BS. Lê Đức Tâm cho dừng hẳn Betaloc Zok.',
    familyEffort:
      'Gia đình thống nhất lựa chọn phương án ghép lại mảnh xương sọ tự thân của chính Bố (bảo quản tại Ngân hàng mô Việt Đức) thay vì tạo hình vật liệu nhân tạo.',
    medicalDetails: [
      'CT sọ 22/10: Vùng tổn thương cũ thu gọn còn 38x66 mm, não thất cân đối; đo thị trường xác nhận bán manh đồng danh bên trái.',
      'Sau khi dừng Betaloc Zok theo y lệnh, nhịp mạch của Bố phục hồi đẹp về dải 65-70 chu kỳ/phút.',
    ],
  },
  {
    id: 'm-2026-11-28',
    chapterId: 'ch4',
    dateLabel: '28/11 - 03/12/2026',
    title: 'Ghép sọ tự thân thành công, tự đi lại và chính thức ra viện trở về nhà',
    pillar: 'resilience',
    pillarLabel: 'Hồi phục trọn vẹn',
    highlightMetric: '03/12/2026 chính thức ra viện về nhà',
    imageUrl: '/ky-niem/scene-10.jpg',
    imageCaption: 'Sáng 03/12/2026 - Niềm vui vỡ òa khi Bố chính thức ra viện, sum vầy cùng Mẹ, các con và đàn cháu nhỏ tại Hà Nội.',
    audioUrl: '/ky-niem/audio/scene-10.mp3',
    story:
      'Chiều 28/11/2026, Bố bước vào phòng mổ lúc 13h20 để ghép lại mảnh xương sọ tự thân và ca phẫu thuật kết thúc thuận lợi chỉ sau 3 tiếng 10 phút (16h30). Sáng 29/11, Bố tỉnh táo rút ống thở ở phòng Hồi tỉnh và chiều cùng ngày về Khoa Ngoại. Ngày 30/11, Bố ngồi dựa lưng giường ăn cháo; đến ngày 02/12 đã tự đi lại chậm rãi và tự chủ đi vệ sinh bình thường. Lúc 08h53 sáng 03/12/2026, Bố chính thức ra viện trở về nhà!',
    familyEffort:
      'Mẹ và các con túc trực xuyên đêm ngoài khu hồi sức, đồng hành từng bữa cháo, từng bước đi và đón Bố trở về ngôi nhà thân yêu khép lại 77 ngày vượt bão đầy kiên cường.',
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
      'Tri ân quyết định mổ giải áp giờ vàng ngày 17/09, sự chăm sóc tận tâm tại ICU, Khoa Ngoại và ca phẫu thuật ghép sọ tự thân thành công mỹ mãn ngày 28/11.',
    tone: 'indigo',
  },
  {
    id: 'grat-108',
    title: 'Đội ngũ bác sĩ & kỹ thuật viên PHCN',
    place: 'Bệnh viện TWQĐ 108',
    message:
      'Cảm ơn những bài tập vận động và hoạt động trị liệu đầy kiên nhẫn, giúp Bố bước những bước chân đầu tiên và đánh thức lại sự khéo léo cho đôi tay.',
    tone: 'emerald',
  },
  {
    id: 'grat-vietduc',
    title: 'Đội ngũ Ngân hàng mô',
    place: 'Bệnh viện Hữu nghị Việt Đức',
    message:
      'Cảm ơn sự bảo quản an toàn, nguyên vẹn mảnh xương sọ tự thân của Bố suốt hơn hai tháng chờ đợi ngày trở về trọn vẹn.',
    tone: 'sky',
  },
  {
    id: 'grat-family',
    title: 'Đồng nghiệp, Mẹ & Đại gia đình',
    place: 'Học viện KHXH (477 Nguyễn Trãi) & Gia đình tại Hà Nội',
    message:
      'Cảm ơn người đồng nghiệp đi làm sớm sáng 17/09, cảm ơn Mẹ, các con, các cháu và họ hàng bạn bè đã luôn sát cánh, thức trắng đêm canh Bố và gửi trao yêu thương.',
    tone: 'amber',
  },
];
