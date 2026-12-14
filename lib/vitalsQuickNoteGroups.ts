import type { HealthProfileType } from './types';
import {
  getQuickNoteTagsForProfile,
  GENERAL_VITALS_QUICK_NOTE_TAGS,
  IS_FAMILY_STANDARD_MODE,
  IS_YOUNG_FAMILY_MODE,
  OMRON_HEM7183_VITALS_TAGS,
  type VitalsQuickNoteTag,
} from './config';

const symptom = (id: string, label: string, tone: VitalsQuickNoteTag['tone'] = 'neutral'): VitalsQuickNoteTag =>
  ({ id, value: label, label, tone });

const HEART_TAGS: VitalsQuickNoteTag[] = [
  { id: 'pulse_pressure', value: 'Hiệu áp hẹp', label: 'Hiệu áp hẹp (HA kẹt)', tone: 'warn' },
  { id: 'palpitations', value: 'Hồi hộp / đánh trống ngực', label: 'Hồi hộp / đánh trống ngực', tone: 'warn' },
  { id: 'skipped_beat', value: 'Cảm giác tim hụt nhịp', label: 'Cảm giác tim hụt nhịp', tone: 'warn' },
  { id: 'chest_discomfort', value: 'Đau / tức ngực', label: 'Đau / tức ngực', tone: 'warn' },
  { id: 'dyspnea_exertion', value: 'Hụt hơi khi gắng sức', label: 'Hụt hơi khi gắng sức', tone: 'warn' },
  { id: 'dyspnea_lying', value: 'Khó thở khi nằm', label: 'Khó thở khi nằm', tone: 'warn' },
  { id: 'near_faint', value: 'Choáng gần ngất', label: 'Choáng gần ngất', tone: 'warn' },
  { id: 'ankle_swelling', value: 'Phù mắt cá chân', label: 'Phù mắt cá chân', tone: 'warn' },
  symptom('fast_heartbeat_feeling', 'Cảm giác tim đập nhanh', 'warn'),
];

const HEALTH_TAGS: VitalsQuickNoteTag[] = [
  symptom('shaky_weak', 'Bủn rủn', 'warn'),
  symptom('hand_tremor', 'Run tay', 'warn'),
  symptom('sweating', 'Vã mồ hôi', 'warn'),
  symptom('hungry_pang', 'Đói cồn cào', 'warn'),
  { id: 'fever', value: 'Sốt', label: 'Sốt', tone: 'warn' },
  { id: 'cough', value: 'Ho / sổ mũi', label: 'Ho / sổ mũi', tone: 'neutral' },
  { id: 'nausea', value: 'Buồn nôn', label: 'Buồn nôn', tone: 'neutral' },
];

const YOUNG_FAMILY_HEALTH_TAGS: VitalsQuickNoteTag[] = [
  { id: 'leg_symptoms', value: 'Đau lan / tê xuống chân', label: 'Đau lan / tê xuống chân', tone: 'warn' },
  { id: 'joint_pain', value: 'Đau / sưng khớp', label: 'Đau / sưng khớp', tone: 'warn' },
  { id: 'flank_pain', value: 'Đau hông lưng', label: 'Đau hông lưng', tone: 'warn' },
  { id: 'urinary_symptoms', value: 'Tiểu buốt / tiểu rắt', label: 'Tiểu buốt / tiểu rắt', tone: 'warn' },
  symptom('low_back_pain', 'Đau thắt lưng', 'warn'),
];

const ALLERGY_TAGS = [
  symptom('allergy_sneeze', 'Hắt hơi'),
  symptom('allergy_runny_nose', 'Chảy mũi trong'),
  symptom('allergy_itchy_eyes', 'Ngứa mắt'),
  symptom('exposed_to_dust', 'Vừa tiếp xúc bụi'),
];

const LAN_ANH_TAGS = [
  symptom('dizzy_standing', 'Choáng khi đứng dậy', 'warn'),
  symptom('vision_dim', 'Tối sầm hoặc mờ mắt', 'warn'),
  symptom('felt_faint', 'Cảm giác gần ngất', 'warn'),
  symptom('weakness_general', 'Mệt lả', 'warn'),
  symptom('nausea', 'Buồn nôn'),
];

const THYROID_TAGS = [
  symptom('perioral_tingling', 'Tê quanh miệng', 'warn'),
  symptom('finger_toe_tingling', 'Tê đầu ngón tay/chân', 'warn'),
  symptom('hand_foot_spasm', 'Co rút bàn tay/chân', 'warn'),
];

const RECOVERY_TAGS = [
  symptom('awake_as_usual', 'Tỉnh táo như thường', 'good'),
  symptom('headache_worse', 'Đau đầu tăng', 'warn'),
  symptom('unusual_drowsiness', 'Buồn ngủ bất thường', 'warn'),
  symptom('surgical_site_change', 'Vết mổ đỏ/sưng/rỉ dịch', 'warn'),
  symptom('movement_as_usual', 'Vận động như thường', 'good'),
  symptom('stroke_face', 'Méo miệng mới đột ngột', 'warn'),
  symptom('stroke_weakness', 'Yếu tay/chân mới đột ngột', 'warn'),
  symptom('stroke_speech', 'Nói khó mới đột ngột', 'warn'),
  symptom('seizure_observed', 'Co giật', 'warn'),
];

const PEDIATRIC_TAGS = [
  symptom('child_playing', 'Bé chơi như thường', 'good'),
  symptom('child_cough_nose', 'Ho hoặc sổ mũi'),
  symptom('child_warm', 'Ấm người'),
  symptom('child_drinking_less', 'Ăn uống kém', 'warn'),
  symptom('child_vomiting', 'Nôn', 'warn'),
  symptom('child_diarrhea', 'Tiêu chảy', 'warn'),
  symptom('child_urinating_less', 'Tiểu ít', 'warn'),
];

const CONTEXT_TAGS: VitalsQuickNoteTag[] = [
  { id: 'at_rest', value: 'Đo sau khi nghỉ', label: 'Đo sau khi nghỉ', tone: 'neutral' },
  { id: 'repeat_reading', value: 'Đo lại', label: 'Đo lại', tone: 'neutral' },
  { id: 'after_coffee', value: 'Vừa uống cà phê / trà', label: 'Vừa uống cà phê / trà', tone: 'neutral' },
  symptom('just_stood_up', 'Vừa đứng dậy'),
  symptom('light_walk', 'Vừa đi bộ nhẹ'),
  symptom('light_activity', 'Vừa hoạt động nhẹ'),
];

const HEART_PROFILE_TAG_IDS = new Set(['gen_dizzy', 'thy_palpitation', 'thy_dizzy', 'yf_dizzy']);
const CONTEXT_PROFILE_TAG_IDS = new Set([
  'after_meds', 'after_walk', 'gen_after_meds', 'gen_after_sport', 'gen_alcohol', 'gen_smoking',
  'thy_meds_fasting', 'thy_after_walk', 'yf_after_meds', 'yf_cardio',
]);
const FLAP_LEGACY_TAG_IDS = new Set(['flap_normal', 'flap_tense', 'flap_sunken', 'dizzy_headache']);

interface VitalsQuickNoteGroup {
  id: string;
  label: string;
  tags: VitalsQuickNoteTag[];
}

export type QuickNoteMode = 'measurement' | 'observation';

export function getVitalsQuickNoteGroups(
  profileType: HealthProfileType, profileId?: string, mode: QuickNoteMode = 'measurement',
): VitalsQuickNoteGroup[] {
  if (profileType === 'pediatric') {
    return [{ id: 'health', label: 'Sức khỏe', tags: PEDIATRIC_TAGS }];
  }

  const isLong = IS_YOUNG_FAMILY_MODE && profileId === 'father' && profileType === 'general_health';
  const isLanAnh = IS_YOUNG_FAMILY_MODE && profileId === 'mother' && profileType === 'general_health';
  const isThanhDo = IS_FAMILY_STANDARD_MODE && profileId === 'father' && profileType === 'general_health';
  const isObservation = mode === 'observation';
  const usesGeneralTags = profileType === 'general_health' && !isLong;
  const profileTags = usesGeneralTags
    ? GENERAL_VITALS_QUICK_NOTE_TAGS.filter(({ id }) =>
      isThanhDo || !['gen_gout_flare', 'gen_ibs_pain', 'gen_gallbladder_pain', 'gen_after_sport'].includes(id))
    : getQuickNoteTagsForProfile(profileType);

  const healthTags = profileTags.filter(
    ({ id }) => !HEART_PROFILE_TAG_IDS.has(id) && !CONTEXT_PROFILE_TAG_IDS.has(id) &&
      !FLAP_LEGACY_TAG_IDS.has(id) && !['yf_back_pain', 'thy_calcium_tingling'].includes(id)
  ).map(tag => {
    if (!isObservation || !isThanhDo) return tag;
    switch (tag.id) {
      case 'gen_gout_flare': return symptom(tag.id, 'Đau hoặc sưng khớp chân', 'warn');
      case 'gen_ibs_pain': return symptom(tag.id, 'Đau bụng', 'warn');
      case 'gen_gallbladder_pain': return symptom(tag.id, 'Tức dưới sườn phải', 'warn');
      default: return tag;
    }
  });
  const profileHeartTags = profileTags.filter(({ id }) => HEART_PROFILE_TAG_IDS.has(id) && id !== 'yf_dizzy');
  const profileContextTags = profileTags
    .filter(({ id }) => CONTEXT_PROFILE_TAG_IDS.has(id))
    .map(tag => isObservation ? {
      ...tag,
      value: tag.value.replace(/^Đo sau /i, 'Sau '),
      label: tag.label.replace(/Đo sau /i, 'Sau '),
    } : tag);
  const commonHeartTags = HEART_TAGS.filter(({ id }) =>
    !(isObservation && id === 'pulse_pressure') &&
    !(isLanAnh && id === 'near_faint') &&
    !(profileType === 'thyroid_post_op' && ['palpitations', 'fast_heartbeat_feeling'].includes(id))
  );
  const contextTags = isObservation
    ? [symptom('at_rest', 'Đang nghỉ'), ...CONTEXT_TAGS.filter(({ id }) => !['at_rest', 'repeat_reading'].includes(id))]
    : CONTEXT_TAGS;
  const orthostaticContext = isLanAnh ? [
    symptom('out_of_bed', 'Vừa ra khỏi giường'),
    symptom('stood_long', 'Đứng lâu'),
    symptom('hot_bath', 'Sau tắm nóng'),
    symptom('after_meal', 'Sau ăn'),
    symptom('better_seated', 'Dịu khi ngồi hoặc nằm'),
  ] : [];
  const digestionTags = isThanhDo ? [
    symptom('constipation', 'Táo bón'),
    symptom('diarrhea', 'Tiêu chảy'),
  ] : [];

  const groups: VitalsQuickNoteGroup[] = [
    { id: 'heart', label: 'Tim mạch', tags: [...commonHeartTags, ...profileHeartTags] },
    { id: 'health', label: 'Sức khỏe', tags: [...healthTags, ...digestionTags, ...HEALTH_TAGS.filter(({ id }) => !isLanAnh || id !== 'nausea')] },
    { id: 'context', label: 'Bối cảnh', tags: [...contextTags, ...orthostaticContext, ...profileContextTags] },
  ];

  if (isLanAnh) groups.unshift({ id: 'posture', label: 'Choáng và đổi tư thế', tags: LAN_ANH_TAGS });
  if (isLong) {
    groups.splice(1, 0,
      { id: 'back_urinary', label: 'Lưng và tiết niệu', tags: YOUNG_FAMILY_HEALTH_TAGS },
      { id: 'allergy', label: 'Dị ứng', tags: ALLERGY_TAGS },
    );
  }
  if (profileType === 'thyroid_post_op') {
    groups.unshift({ id: 'thyroid', label: 'Sau mổ tuyến giáp', tags: THYROID_TAGS });
  }
  if (profileType === 'post_stroke_cranioplasty') {
    groups.unshift({ id: 'recovery', label: 'Hồi phục sau ghép sọ', tags: RECOVERY_TAGS });
  }
  if (!isObservation) groups.push({ id: 'device', label: 'Máy đo', tags: OMRON_HEM7183_VITALS_TAGS });
  return groups;
}

export function getPriorityQuickNoteTags(
  groups: VitalsQuickNoteGroup[],
  profileType: HealthProfileType,
  profileId?: string,
  mode: QuickNoteMode = 'measurement',
): VitalsQuickNoteTag[] {
  const tags = groups.flatMap(group => group.tags);
  const isLongObservation = mode === 'observation' && IS_YOUNG_FAMILY_MODE && profileId === 'father' && profileType === 'general_health';
  const preferred = profileType === 'post_stroke_cranioplasty'
    ? ['awake_as_usual', 'headache_worse', 'unusual_drowsiness', 'surgical_site_change', 'movement_as_usual']
    : profileType === 'thyroid_post_op'
      ? ['perioral_tingling', 'finger_toe_tingling', 'hand_foot_spasm', 'thy_palpitation', 'thy_tired_cold']
      : profileType === 'pediatric'
        ? ['child_playing', 'child_cough_nose', 'child_warm', 'child_drinking_less', 'child_vomiting']
        : IS_YOUNG_FAMILY_MODE && profileId === 'mother'
          ? LAN_ANH_TAGS.map(tag => tag.id)
          : isLongObservation
            ? ['fast_heartbeat_feeling', 'palpitations', 'shaky_weak', 'hand_tremor', 'sweating', 'low_back_pain']
            : IS_YOUNG_FAMILY_MODE && profileId === 'father'
              ? ['fast_heartbeat_feeling', 'palpitations', 'dyspnea_exertion', 'low_back_pain', 'allergy_sneeze']
              : ['palpitations', 'gen_dizzy', 'gen_gout_flare', 'gen_ibs_pain', 'gen_gallbladder_pain'];
  const priority = preferred.flatMap(id => tags.find(tag => tag.id === id) ?? []);
  const maxCount = isLongObservation ? 6 : 5;
  return [...priority, ...tags.filter(tag => !priority.includes(tag))].slice(0, maxCount);
}
