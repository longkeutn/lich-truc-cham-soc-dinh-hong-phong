import type { HealthProfileType } from './types';
import {
  getQuickNoteTagsForProfile,
  IS_YOUNG_FAMILY_MODE,
  OMRON_HEM7183_VITALS_TAGS,
  type VitalsQuickNoteTag,
} from './config';
import { CRANIOPLASTY_FLAP_TAGS } from './adaptiveProfileConfig';

const HEART_TAGS: VitalsQuickNoteTag[] = [
  { id: 'pulse_pressure', value: 'Hiệu áp hẹp', label: 'Hiệu áp hẹp (HA kẹt)', tone: 'warn' },
  { id: 'palpitations', value: 'Hồi hộp / đánh trống ngực', label: 'Hồi hộp / đánh trống ngực', tone: 'warn' },
  { id: 'skipped_beat', value: 'Cảm giác tim hụt nhịp', label: 'Cảm giác tim hụt nhịp', tone: 'warn' },
  { id: 'chest_discomfort', value: 'Đau / tức ngực', label: 'Đau / tức ngực', tone: 'warn' },
  { id: 'dyspnea_exertion', value: 'Hụt hơi khi gắng sức', label: 'Hụt hơi khi gắng sức', tone: 'warn' },
  { id: 'dyspnea_lying', value: 'Khó thở khi nằm', label: 'Khó thở khi nằm', tone: 'warn' },
  { id: 'near_faint', value: 'Choáng gần ngất', label: 'Choáng gần ngất', tone: 'warn' },
  { id: 'ankle_swelling', value: 'Phù mắt cá chân', label: 'Phù mắt cá chân', tone: 'warn' },
];

const HEALTH_TAGS: VitalsQuickNoteTag[] = [
  { id: 'fever', value: 'Sốt', label: 'Sốt', tone: 'warn' },
  { id: 'cough', value: 'Ho / sổ mũi', label: 'Ho / sổ mũi', tone: 'neutral' },
  { id: 'nausea', value: 'Buồn nôn', label: 'Buồn nôn', tone: 'neutral' },
];

const YOUNG_FAMILY_HEALTH_TAGS: VitalsQuickNoteTag[] = [
  { id: 'leg_symptoms', value: 'Đau lan / tê xuống chân', label: 'Đau lan / tê xuống chân', tone: 'warn' },
  { id: 'joint_pain', value: 'Đau / sưng khớp', label: 'Đau / sưng khớp', tone: 'warn' },
  { id: 'flank_pain', value: 'Đau hông lưng', label: 'Đau hông lưng', tone: 'warn' },
  { id: 'urinary_symptoms', value: 'Tiểu buốt / tiểu rắt', label: 'Tiểu buốt / tiểu rắt', tone: 'warn' },
];

const CONTEXT_TAGS: VitalsQuickNoteTag[] = [
  { id: 'at_rest', value: 'Đo sau khi nghỉ', label: 'Đo sau khi nghỉ', tone: 'neutral' },
  { id: 'repeat_reading', value: 'Đo lại', label: 'Đo lại', tone: 'neutral' },
  { id: 'after_coffee', value: 'Vừa uống cà phê / trà', label: 'Vừa uống cà phê / trà', tone: 'neutral' },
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

export function getVitalsQuickNoteGroups(profileType: HealthProfileType): VitalsQuickNoteGroup[] {
  const profileTags = getQuickNoteTagsForProfile(profileType);

  if (profileType === 'pediatric') {
    return [{ id: 'health', label: 'Sức khỏe', tags: profileTags }];
  }

  const healthTags = profileTags.filter(
    ({ id }) => !HEART_PROFILE_TAG_IDS.has(id) && !CONTEXT_PROFILE_TAG_IDS.has(id) && !FLAP_LEGACY_TAG_IDS.has(id)
  );
  const profileHeartTags = profileTags.filter(({ id }) => HEART_PROFILE_TAG_IDS.has(id));
  const profileContextTags = profileTags.filter(({ id }) => CONTEXT_PROFILE_TAG_IDS.has(id));
  const commonHeartTags = profileType === 'thyroid_post_op'
    ? HEART_TAGS.filter(({ id }) => id !== 'palpitations')
    : HEART_TAGS;
  const additionalHealthTags = IS_YOUNG_FAMILY_MODE && profileType === 'general_health'
    ? [...YOUNG_FAMILY_HEALTH_TAGS, ...HEALTH_TAGS]
    : HEALTH_TAGS;

  const groups: VitalsQuickNoteGroup[] = [
    { id: 'heart', label: 'Tim mạch', tags: [...commonHeartTags, ...profileHeartTags] },
    { id: 'health', label: 'Sức khỏe', tags: [...healthTags, ...additionalHealthTags] },
    { id: 'context', label: 'Bối cảnh', tags: [...CONTEXT_TAGS, ...profileContextTags] },
    { id: 'device', label: 'Máy đo', tags: OMRON_HEM7183_VITALS_TAGS },
  ];

  if (profileType === 'post_stroke_cranioplasty') {
    groups.splice(2, 0, { id: 'flap', label: 'Khuyết sọ', tags: CRANIOPLASTY_FLAP_TAGS });
  }

  return groups;
}
