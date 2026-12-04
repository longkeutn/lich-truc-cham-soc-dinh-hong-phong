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
  secondaryImageUrl?: string;
  secondaryImageCaption?: string;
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
    title: 'Cơn đau đầu lúc rạng sáng giữa trời mưa tầm tã',
    subtitle:
      'Đêm sang sáng 17/09, Hà Nội mưa to không ngớt, đường phố kẹt cứng. Sau hai ca trực nối liền ở cơ quan, Bố bắt đầu thấy đầu đau nhức đến choáng váng.',
    imageUrl: '/ky-niem/scene-01.jpg',
    audioUrl: '/ky-niem/audio/scene-01.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-02',
    dayBadge: 'NGÀY 1 | 06:00 - 10:00 SÁNG 17/09/2026',
    title: 'Chuyến xe cấp cứu vượt mưa gió và tắc đường',
    subtitle:
      'Sáng sớm đồng nghiệp phát hiện Bố không ổn, vội gọi ngay cho con gái cả cùng cơ quan. Giữa cơn mưa nặng hạt và dòng xe kẹt cứng, hơn 10 giờ sáng gia đình đưa được xe cấp cứu đón Bố tới BV Đại học Y Hà Nội.',
    imageUrl: '/ky-niem/scene-02.jpg',
    audioUrl: '/ky-niem/audio/scene-02.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-critical',
    dayBadge: 'NGÀY 1 | GIỜ VÀNG CẤP CỨU 17/09/2026',
    title: 'Huyết áp 194 mmHg và khối máu tụ đẩy lệch não',
    subtitle:
      'Nhìn kết quả phim chụp mà tim cả nhà thắt lại: huyết áp vọt 194 mmHg, khối máu tụ lớn đang ép lệch đường giữa não tới 9 mm. Kíp mổ lập tức mở nắp sọ giải áp ngay trong giờ vàng, gửi mảnh sọ tự thân sang Ngân hàng mô Việt Đức.',
    imageUrl: '/ky-niem/scene-critical.jpg',
    audioUrl: '/ky-niem/audio/scene-critical.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-03',
    dayBadge: 'NGÀY 1 - 3 | 17/09 - 19/09/2026',
    title: 'Những giờ ngồi lặng ngoài cửa phòng mổ và tia hy vọng đầu tiên',
    subtitle:
      'Cánh cửa phòng mổ khép lại, bên ngoài hành lang Mẹ và các con chỉ biết lặng lẽ ngồi chờ từng phút. Đến ngày 19/09, nghe bác sĩ báo đường giữa não đã cân đối lại, cả nhà mới dám thở ra một hơi nhẹ nhõm.',
    imageUrl: '/ky-niem/scene-03.jpg',
    audioUrl: '/ky-niem/audio/scene-03.mp3',
    tone: 'rose',
  },
  {
    id: 'scene-04',
    dayBadge: 'NGÀY 5 | 09:30 SÁNG 22/09/2026',
    title: 'Cai máy thở thành công, tránh được mở khí quản',
    subtitle:
      'Ngày 21/09 phổi ứ dịch khiến bác sĩ tính đến việc mở khí quản, nghe mà thương thắt ruột. May sao sáng 22/09, Bố cai máy thở thành công, tự thở khỏe với oxy máu đạt 99-100%.',
    imageUrl: '/ky-niem/scene-04.jpg',
    audioUrl: '/ky-niem/audio/scene-04.mp3',
    tone: 'sky',
  },
  {
    id: 'scene-05',
    dayBadge: 'NGÀY 7 - 8 | 23/09 - 24/09/2026',
    title: 'Tiếng nói quen thuộc trở lại và thìa cháo ấm đầu tiên',
    subtitle:
      'Chiều 23/09 về Khoa Ngoại, Bố mở mắt nhận ra từng người rồi nói chuyện rành rọt, cả nhà gần như vỡ òa. Sau một đêm cả nhà thay phiên thức canh mỗi giờ, trưa 24/09 Bố ăn được thìa cháo đầu tiên ngon lành.',
    imageUrl: '/ky-niem/scene-05.jpg',
    audioUrl: '/ky-niem/audio/scene-05.mp3',
    tone: 'sky',
  },
  {
    id: 'scene-06',
    dayBadge: 'NGÀY 11 | 28/09/2026',
    title: 'Những bước chân đầu tiên bên Mẹ ở Viện 108',
    subtitle:
      'Mới 11 ngày sau ca mổ tưởng chừng không qua nổi, Bố chuyển sang Viện 108 tập phục hồi. Ngay tối hôm đó, có Mẹ đi sát bên trái đỡ tay, Bố bước được những bước ngắn đầu tiên làm cả nhà vừa mừng vừa rơm rớm nước mắt.',
    imageUrl: '/ky-niem/scene-06.jpg',
    audioUrl: '/ky-niem/audio/scene-06.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-07',
    dayBadge: 'NGÀY 15 - 16 | 01/10 - 02/10/2026',
    title: 'Tháo ghim vết mổ và miệt mài tập từng ngón tay',
    subtitle:
      'Tháo ghim vết mổ an toàn, Bố bắt đầu những buổi tập cần mẫn trên bàn pegboards. Tay trái còn yếu vẫn cố kẹp từng chiếc cọc gỗ, vặn từng con ốc; mỏi tay lại nghỉ một nhịp rồi tự mình làm tiếp.',
    imageUrl: '/ky-niem/scene-07.jpg',
    audioUrl: '/ky-niem/audio/scene-07.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-08',
    dayBadge: 'NGÀY 27 - 36 | 13/10 - 22/10/2026',
    title: 'Về nhà tập đi cầu thang và hẹn ngày đón mảnh sọ trở về',
    subtitle:
      'Về nhà ở Hà Nội, Bố tự vịn lan can đi cầu thang vững vàng, tự cài từng chiếc cúc áo. Ngày 22/10 tái khám, BS. Lê Đức Tâm chỉnh lại thuốc nhịp tim và cùng gia đình chốt ghép lại mảnh xương sọ tự thân cho Bố.',
    imageUrl: '/ky-niem/scene-08.jpg',
    audioUrl: '/ky-niem/audio/scene-08.mp3',
    tone: 'emerald',
  },
  {
    id: 'scene-09',
    dayBadge: 'NGÀY 72 - 76 | 28/11 - 02/12/2026',
    title: 'Ghép sọ tự thân thuận lợi và hồi phục đến ngỡ ngàng',
    subtitle:
      '28/11, sau 72 ngày chờ đợi, mảnh xương sọ của Bố trở về đúng vị trí trong ca mổ hơn ba tiếng. Hôm sau Bố tỉnh táo cai máy thở, ngày thứ hai ngồi dậy ăn cháo, đến ngày thứ tư đã tự đi lại nhẹ nhàng.',
    imageUrl: '/ky-niem/scene-09.jpg',
    audioUrl: '/ky-niem/audio/scene-09.mp3',
    tone: 'amber',
  },
  {
    id: 'scene-10',
    dayBadge: 'NGÀY 77 | 03/12/2026',
    title: 'Ngày Bố Đinh Hồng Phong bình an trở về nhà',
    subtitle:
      '08:53 sáng 03/12/2026, Bố chính thức ra viện trở về trong vòng tay Mẹ, các con và đàn cháu nhỏ ríu rít xung quanh. 77 ngày thử thách nhất đã qua, để lại biết bao yêu thương và lòng biết ơn.',
    imageUrl: '/ky-niem/scene-10.jpg',
    audioUrl: '/ky-niem/audio/scene-10.mp3',
    tone: 'amber',
  },
  {
    id: 'scene-outro',
    dayBadge: 'LỜI TRI ÂN | GIA ĐÌNH BỐ ĐINH HỒNG PHONG',
    title: 'Lời cảm ơn gửi tới các bác sĩ, đồng nghiệp và người thân',
    subtitle:
      'Trân trọng cảm ơn các bác sĩ BV Đại học Y Hà Nội, BV TWQĐ 108, Ngân hàng mô Việt Đức, quý đồng nghiệp cùng Mẹ và đại gia đình đã luôn đồng hành suốt 77 ngày qua.',
    imageUrl: '/ky-niem/scene-outro.jpg',
    audioUrl: '/ky-niem/audio/scene-outro.mp3',
    tone: 'amber',
  },
];

export const STORY_CHAPTERS: StoryChapterMeta[] = [
  {
    id: 'all',
    shortLabel: 'Toàn bộ hành trình',
    title: '77 ngày từ phòng cấp cứu đến ngày Bố về nhà',
    dateRange: '17/09 - 03/12/2026',
    subtitle: 'Những cột mốc khó quên nhất của Bố và cả gia đình suốt hơn hai tháng qua',
  },
  {
    id: 'ch1',
    shortLabel: 'Chương 1: Giờ sinh tử',
    title: 'Chương 1: Buổi sáng 17/09, ca mổ giải áp và những ngày ở ICU',
    dateRange: '17/09 - 22/09/2026',
    subtitle: 'Vượt qua giờ vàng đầy lo âu và giây phút Bố cai máy thở sau năm ngày',
  },
  {
    id: 'ch2',
    shortLabel: 'Chương 2: Tỉnh dậy',
    title: 'Chương 2: Đêm cả nhà thức canh và thìa cháo ấm đầu tiên',
    dateRange: '23/09 - 27/09/2026',
    subtitle: 'Khoảnh khắc Bố gọi đúng tên từng người và tập ăn trở lại',
  },
  {
    id: 'ch3',
    shortLabel: 'Chương 3: Viện 108 & Về nhà',
    title: 'Chương 3: Những bước chân đầu tiên ở Viện 108 và ngày về nhà',
    dateRange: '28/09 - 13/10/2026',
    subtitle: 'Từ hành lang phòng tập phục hồi đến nếp sinh hoạt bình yên tại nhà',
  },
  {
    id: 'ch4',
    shortLabel: 'Chương 4: Ghép sọ & Trở về',
    title: 'Chương 4: Ghép lại mảnh sọ tự thân và ngày sum vầy 03/12',
    dateRange: '22/10 - 03/12/2026',
    subtitle: 'Mảnh xương sọ tự thân trở về trọn vẹn và niềm vui đón Bố ra viện',
  },
];

export const RECOVERY_STORY_MILESTONES: StoryMilestone[] = [
  {
    id: 'm-2026-09-17',
    chapterId: 'ch1',
    dateLabel: '17/09/2026',
    title: 'Buổi sáng mưa lớn, ca cấp cứu giờ vàng và khối máu tụ đẩy lệch não',
    pillar: 'emergency',
    pillarLabel: 'Cấp cứu kịp thời',
    highlightMetric: 'HA 194 mmHg - Lệch đường giữa 9 mm',
    imageUrl: '/ky-niem/scene-02.jpg',
    imageCaption: 'Sáng mưa lớn 17/09: đồng nghiệp và con gái cả hỗ trợ Bố trước khi xe cấp cứu vượt kẹt xe đưa Bố tới BV Đại học Y Hà Nội.',
    secondaryImageUrl: '/ky-niem/scene-critical.jpg',
    secondaryImageCaption: 'Tình trạng nguy cấp lúc nhập viện: huyết áp vọt lên 194 mmHg, khối máu tụ lớn chèn ép làm đường giữa não lệch sang trái tới 9 mm.',
    audioUrl: '/ky-niem/audio/scene-critical.mp3',
    story:
      'Đêm sang sáng 17/09/2026, Hà Nội mưa tầm tã không ngớt, đường phố đông đúc và tắc nghẽn khắp nơi. Sau hai ca trực nối liền tại cơ quan, khoảng 03h30 sáng, Bố bắt đầu thấy đầu đau nhức đến choáng váng. Đến 06h00, đồng nghiệp phát hiện Bố có dấu hiệu bất thường đã vội vàng báo ngay cho con gái cả làm cùng cơ quan. Sau khi sơ cứu và cho Bố nằm nghỉ tạm, chiếc xe cấp cứu phải nhích từng mét giữa dòng người kẹt cứng dưới mưa, mãi hơn 10h00 mới đưa được Bố tới Bệnh viện Đại học Y Hà Nội. Cầm phim chụp trên tay mà tim cả nhà như thắt lại: huyết áp vọt lên 194 mmHg, khối máu tụ 46x68 mm đang đẩy lệch đường giữa não sang trái tới 9 mm. Kíp bác sĩ lập tức đưa Bố vào phòng mổ mở nắp sọ giải áp ngay trong giờ vàng, đồng thời gửi mảnh xương sọ tự thân sang bảo quản tại Ngân hàng mô Bệnh viện Việt Đức.',
    familyEffort:
      'Nhờ đồng nghiệp và con gái cả tinh ý phát hiện sớm, cả nhà đã giữ được bình tĩnh giữa lúc mưa gió kẹt xe để đưa Bố kịp giờ vàng phẫu thuật.',
    medicalDetails: [
      'MRI sọ não trước mổ: Khối máu tụ 46x68 mm thùy thái dương - đỉnh - chẩm phải, đẩy lệch đường giữa 9 mm sang trái.',
      'Can thiệp: Mở nắp sọ giải ép bán cầu phải, hút máu tụ não thất, đặt catheter đo áp lực nội sọ và miếng vá màng cứng sinh học.',
      'Chức năng tim (EF 54%) ổn định; mảnh xương sọ tự thân được gửi bảo quản nguyên vẹn tại Ngân hàng mô BV Hữu nghị Việt Đức.',
    ],
  },
  {
    id: 'm-2026-09-19',
    chapterId: 'ch1',
    dateLabel: '18/09 - 19/09/2026',
    title: 'Những giờ ngồi lặng ngoài hành lang và tín hiệu sáng đầu tiên ở ICU',
    pillar: 'resilience',
    pillarLabel: 'Tia hy vọng đầu tiên',
    highlightMetric: 'Đường giữa não cân đối trở lại',
    imageUrl: '/ky-niem/scene-03.jpg',
    imageCaption: 'Ngoài cửa phòng mổ BV Đại học Y Hà Nội: Mẹ và các con lặng lẽ ngồi chờ, từng phút giây hướng vào bên trong.',
    audioUrl: '/ky-niem/audio/scene-03.mp3',
    story:
      'Cánh cửa phòng mổ khép lại, bên ngoài hành lang chỉ còn tiếng bước chân khẽ và những ánh mắt thấp thỏm nhìn đồng hồ. Hai ngày đầu ở phòng Hồi sức tích cực, Bố hôn mê sâu, thở máy hoàn toàn và nuôi ăn qua ống thông. Cả nhà chỉ được đứng ngoài ô kính nhìn vào vài phút ngắn ngủi theo giờ quy định. Đến ngày 19/09, khi bác sĩ báo kết quả CT mới cho thấy đường giữa não của Bố đã cân đối trở lại, nguy cơ tụt não qua đi, và qua lớp kính thấy bàn tay phải Bố khẽ nắm chặt, mọi người mới dám thở ra một hơi nhẹ nhõm.',
    familyEffort:
      'Mẹ ngồi lặng đi, các con ngồi sát bên giữ cho không khí bớt nặng nề, chia nhau túc trực chờ từng bản tin của bác sĩ.',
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
    title: 'Cai máy thở thành công, không phải mở khí quản',
    pillar: 'resilience',
    pillarLabel: 'Sức bật của Bố',
    highlightMetric: 'SpO2 99-100% tự thở',
    imageUrl: '/ky-niem/scene-04.jpg',
    imageCaption: 'Sáng ngày thứ 5 (22/09): ánh nắng sớm tràn vào phòng bệnh khi Bố cai máy thở thành công.',
    audioUrl: '/ky-niem/audio/scene-04.mp3',
    story:
      'Ngày 21/09, phim chụp phổi báo dấu hiệu ứ dịch do thở máy nhiều ngày, bác sĩ từng tính đến việc mở khí quản ở cổ cho Bố, nghe mà thương thắt ruột. Nhưng chỉ một ngày sau, đúng 09h30 sáng 22/09, Bố tự mình vượt qua bài kiểm tra hô hấp và cai máy thở thành công với chỉ số oxy máu đạt 99-100%, không phải chịu thêm vết mở ở cổ nữa.',
    medicalDetails: [
      'X-quang phổi 21/09: Dày tổ chức kẽ hai bên, không tràn dịch hay tràn khí màng phổi.',
      'Ngày 22/09: Cai máy thở thành công sau 4,33 ngày thở máy, huyết áp được giữ ổn định để tưới máu não.',
    ],
  },
  {
    id: 'm-2026-09-23',
    chapterId: 'ch2',
    dateLabel: '23/09/2026',
    title: 'Về Khoa Ngoại, nghe lại giọng nói của Bố và đêm thức trắng',
    pillar: 'family',
    pillarLabel: 'Gia đình túc trực',
    highlightMetric: 'Canh tri giác mỗi 1 giờ/lần',
    story:
      'Chiều 23/09, lúc Bố được chuyển từ phòng ICU về Khoa Ngoại, mở mắt nhận ra từng người rồi nói chuyện rành rọt, cả nhà gần như vỡ òa. Hóa ra vùng ngôn ngữ của Bố không sao cả, tay trái và chân trái cũng bắt đầu có phản ứng co nhẹ trở lại.',
    familyEffort:
      'Đêm 23/09 rạng sáng 24/09, có lúc nhịp tim Bố hạ xuống dưới 50 lần/phút và Bố hay thiếp đi nên bác sĩ dặn phải canh sát. Mấy chị em thay phiên nhau thức trắng: cứ tròn một tiếng lại khẽ gọi Bố dậy hỏi vài câu cho tỉnh táo và giữ tay phải để Bố không vô thức giật ống thông.',
    medicalDetails: [
      'Thần kinh: Nhận thức tốt, ngôn ngữ bình thường, đường truyền vận động bên trái không bị đứt gãy hoàn toàn.',
      'Chăm sóc đặc biệt: Theo dõi tri giác mỗi 1 giờ/lần suốt đêm để loại trừ nguy cơ tăng áp lực nội sọ thứ phát.',
    ],
  },
  {
    id: 'm-2026-09-24',
    chapterId: 'ch2',
    dateLabel: '24/09/2026',
    title: 'Rút ống dẫn lưu trên đầu và thìa cháo ấm đầu tiên',
    pillar: 'milestone',
    pillarLabel: 'Cột mốc hồi phục',
    highlightMetric: 'Nuốt gọn gàng, không sặc',
    imageUrl: '/ky-niem/scene-05.jpg',
    imageCaption: 'Tại Khoa Ngoại BV Đại học Y Hà Nội: Mẹ đút từng thìa cháo đầu tiên trong ánh mắt mừng vui của các con.',
    audioUrl: '/ky-niem/audio/scene-05.mp3',
    story:
      'Sau một đêm thức canh bình an, bác sĩ rút cả ống dẫn lưu trên đầu lẫn ống sonde dạ dày cho Bố. Trưa 24/09, nhẹ người không còn vướng víu dây nhợ, Bố ăn thử những thìa cháo thịt ấm đầu tiên qua đường miệng. Thấy Bố nuốt gọn gàng, không hề bị sặc, cả phòng bệnh như sáng bừng lên.',
    familyEffort:
      'Mẹ và các con cẩn thận kê đầu giường cao hơn 60 độ suốt bữa ăn, đút từng thìa nhỏ và để ý từng nhịp thở của Bố.',
  },
  {
    id: 'm-2026-09-28',
    chapterId: 'ch3',
    dateLabel: '28/09/2026',
    title: 'Sang Viện 108 và những bước chân đầu tiên bên Mẹ',
    pillar: 'resilience',
    pillarLabel: 'Nghị lực của Bố',
    highlightMetric: 'Tự ngồi vững & tập đi ngay tối 28/09',
    imageUrl: '/ky-niem/scene-06.jpg',
    imageCaption: 'Ngày thứ 11 ở Khoa Phục hồi chức năng Viện 108: Mẹ đi sát bên trái đỡ tay dìu từng bước chân đầu tiên của Bố.',
    audioUrl: '/ky-niem/audio/scene-06.mp3',
    story:
      'Mới 11 ngày sau ca mổ tưởng chừng không qua nổi, vết thương trên đầu đã khô ráo, Bố tự ngồi vững và được chuyển sang Khoa Phục hồi chức năng, Bệnh viện TWQĐ 108. Ngay tối 28/09 tại viện mới, được Mẹ đi sát bên cạnh đỡ tay, Bố vịn đứng lên rồi bước được những bước ngắn đầu tiên, tối đó còn tự cầm thìa xúc cơm ăn.',
    familyEffort:
      'Nhìn dáng Bố bước chậm từng bước bên Mẹ dưới ánh đèn hành lang mà cả nhà vừa mừng vừa rơm rớm nước mắt.',
    medicalDetails: [
      'Đáp ứng tim mạch tốt khi thay đổi tư thế ngồi/đứng, không tụt huyết áp tư thế.',
      'Phác đồ Viện 108: Giữ thuốc chống động kinh Keppra 500mg kết hợp thuốc kiểm soát huyết áp và tập Vật lý trị liệu hàng ngày.',
    ],
  },
  {
    id: 'm-2026-10-01',
    chapterId: 'ch3',
    dateLabel: '01/10 - 02/10/2026',
    title: 'Tháo ghim vết mổ và cần mẫn tập lại từng ngón tay',
    pillar: 'resilience',
    pillarLabel: 'Nghị lực của Bố',
    highlightMetric: 'Đạt 6 điểm mỗi bài tập trị liệu',
    imageUrl: '/ky-niem/scene-07.jpg',
    imageCaption: 'Phòng tập Hoạt động trị liệu: Bố chăm chú tập cắm cọc gỗ và vặn ốc trên bàn pegboards.',
    audioUrl: '/ky-niem/audio/scene-07.mp3',
    story:
      'Ngày 01/10, bác sĩ Viện 108 tháo hết ghim vết mổ trên đầu, vết thương liền sẹo khô ráo, không còn nỗi lo nhiễm trùng. Từ ngày 02/10, Bố bắt đầu những buổi tập cần mẫn trên bàn pegboards: bàn tay trái còn yếu vẫn cố kẹp từng chiếc cọc gỗ nhỏ, vặn từng con ốc, xâu từng hạt chuỗi. Có lúc mỏi tay, Bố nghỉ một nhịp rồi lại tự mình làm tiếp.',
    medicalDetails: [
      'Bài tập giúp kích thích khả năng bù trừ thần kinh, phục hồi dần thao tác cầm nắm và tự sinh hoạt.',
    ],
  },
  {
    id: 'm-2026-10-13',
    chapterId: 'ch3',
    dateLabel: '13/10/2026',
    title: 'Về nhà làm quen nếp sinh hoạt và bảo vệ tầm nhìn bên trái',
    pillar: 'family',
    pillarLabel: 'Chăm sóc tại nhà',
    highlightMetric: 'Đi lại vững, sinh hoạt an toàn tại nhà',
    story:
      'Ngày về tới ngôi nhà quen thuộc ở Hà Nội, Bố đi lại khá vững, nói năng rành rọt, chỉ có tầm nhìn phía bên trái bị khuyết (bán manh trái). Cả nhà sắp xếp lối đi trong nhà gọn gàng, thoáng đãng để Bố thoải mái đi lại mỗi ngày.',
    familyEffort:
      'Mẹ và các con luôn để ý đứng bên trái nói chuyện cho Bố dễ nhận ra, và nhắc Bố đội mũ bảo vệ sọ mỗi khi di chuyển trước ngày ghép lại xương sọ.',
    medicalDetails: [
      'Xử trí sáng 13/10: Khi Bố lỡ uống nhầm 1 viên Amlodipine, gia đình chủ động kiểm tra và không uống bù Betaloc để tránh tụt huyết áp.',
    ],
  },
  {
    id: 'm-2026-10-22',
    chapterId: 'ch4',
    dateLabel: '22/10/2026',
    title: 'Tái khám: Tự đi cầu thang, cài cúc áo và hẹn ngày ghép sọ tự thân',
    pillar: 'milestone',
    pillarLabel: 'Cột mốc hồi phục',
    highlightMetric: 'Dừng Betaloc Zok, mạch về 65-70',
    imageUrl: '/ky-niem/scene-08.jpg',
    imageCaption: 'Tại nhà phố Hà Nội: Bố tự tin vịn lan can đi cầu thang vững vàng, chờ ngày ghép lại mảnh xương sọ của chính mình.',
    audioUrl: '/ky-niem/audio/scene-08.mp3',
    story:
      'Hơn một tháng sau ngày cấp cứu, Bố đã tự vịn lan can lên xuống cầu thang vững vàng, tự cài từng chiếc cúc áo sơ mi và đeo kính dùng nhíp nhổ râu được. Khi tái khám tại BV Đại học Y Hà Nội, thấy nhịp tim Bố hơi chậm (43 nhịp/phút), BS. Lê Đức Tâm cho dừng hẳn Betaloc Zok để nhịp mạch về lại mức khỏe.',
    familyEffort:
      'Gia đình thống nhất chọn phương án ghép lại chính mảnh xương sọ tự thân của Bố đang bảo quản tại Ngân hàng mô Việt Đức.',
    medicalDetails: [
      'CT sọ 22/10: Vùng tổn thương cũ thu gọn còn 38x66 mm, não thất cân đối; đo thị trường xác nhận bán manh đồng danh bên trái.',
      'Sau khi dừng Betaloc Zok theo y lệnh, nhịp mạch của Bố phục hồi ổn định về 65-70 chu kỳ/phút.',
    ],
  },
  {
    id: 'm-2026-11-28',
    chapterId: 'ch4',
    dateLabel: '28/11 - 03/12/2026',
    title: 'Ghép sọ tự thân thuận lợi và buổi sáng đón Bố trở về nhà',
    pillar: 'resilience',
    pillarLabel: 'Trở về bình an',
    highlightMetric: '03/12/2026 chính thức ra viện',
    imageUrl: '/ky-niem/scene-10.jpg',
    imageCaption: 'Sáng 03/12/2026: Niềm vui vỡ òa khi Bố chính thức ra viện trở về cùng Mẹ, các con và năm đứa cháu nhỏ.',
    audioUrl: '/ky-niem/audio/scene-10.mp3',
    story:
      'Ngày 28/11/2026, sau 72 ngày chờ đợi, mảnh xương sọ tự thân của Bố trở về đúng vị trí trong ca mổ kéo dài từ 13h20 đến 16h30. Lần này Bố hồi phục nhanh đến mức cả nhà cũng ngỡ ngàng: sáng 29/11 tỉnh táo cai máy thở ở phòng Hồi tỉnh rồi chiều về Khoa Ngoại; ngày 30/11 ngồi dựa giường ăn cháo; đến 02/12 tự đi lại chậm rãi và đi vệ sinh bình thường. Đúng 08h53 sáng 03/12/2026, hoàn tất thủ tục ra viện, Bố bước qua cánh cửa nhà mình trong vòng tay đón chờ của cả đại gia đình.',
    familyEffort:
      '77 ngày vừa qua là quãng thời gian thử thách nhất, nhưng cũng là lúc mọi người thấy rõ nhất Bố kiên cường đến thế nào, và cả nhà thương nhau đến chừng nào.',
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
      'Gia đình xin gửi lời cảm ơn sâu sắc tới các bác sĩ đã quyết định mổ giải áp kịp thời trong giờ vàng ngày 17/09, tận tình chăm sóc Bố qua những ngày nguy kịch ở ICU và thực hiện thuận lợi ca ghép sọ tự thân ngày 28/11.',
    tone: 'indigo',
  },
  {
    id: 'grat-108',
    title: 'Đội ngũ bác sĩ & kỹ thuật viên PHCN',
    place: 'Bệnh viện TWQĐ 108',
    message:
      'Cảm ơn các bác sĩ và kỹ thuật viên đã kiên nhẫn dìu dắt từng bài tập vận động, từng cử động tay để Bố sớm tự đứng dậy, bước đi và sinh hoạt bình thường trở lại.',
    tone: 'emerald',
  },
  {
    id: 'grat-vietduc',
    title: 'Đội ngũ Ngân hàng mô',
    place: 'Bệnh viện Hữu nghị Việt Đức',
    message:
      'Cảm ơn Ngân hàng mô đã bảo quản an toàn, nguyên vẹn mảnh xương sọ tự thân của Bố suốt hơn hai tháng chờ đợi cho đến ngày ghép lại thành công.',
    tone: 'sky',
  },
  {
    id: 'grat-family',
    title: 'Quý đồng nghiệp, Mẹ & Đại gia đình',
    place: 'Cơ quan & Gia đình tại Hà Nội',
    message:
      'Xin chân thành cảm ơn các anh chị em đồng nghiệp đã kịp thời hỗ trợ trong buổi sáng mưa lớn 17/09; cảm ơn Mẹ, các con, các cháu cùng họ hàng bạn bè đã luôn lo lắng, hỏi thăm và tiếp thêm sức mạnh cho gia đình suốt 77 ngày qua.',
    tone: 'amber',
  },
];
