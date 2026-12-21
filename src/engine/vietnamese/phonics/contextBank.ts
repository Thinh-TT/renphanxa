import type { PhonicsChoiceItem, VnLevelSetting, VnTone } from '../../types';
import { composeSyllable, syllableToPhonicsAudioId } from '../phonology';
import type { VnSvgId } from '../svgIds';

export type PhonicsContrastType =
  | 'tone-contrast'
  | 'onset-contrast'
  | 'rime-contrast';

export interface PhonicsContextEntry {
  id: string;
  displayWord: string;
  target: PhonicsChoiceItem;
  distractors: readonly [
    PhonicsChoiceItem,
    PhonicsChoiceItem,
    PhonicsChoiceItem,
  ];
  contrastType: PhonicsContrastType;
  level: VnLevelSetting;
  svgId: VnSvgId;
  wordAudioId: string;
}

function makeChoice(
  onset: string,
  rime: string,
  tone: VnTone,
): PhonicsChoiceItem {
  return {
    syllable: composeSyllable(onset, rime, tone),
    onset,
    rime,
    tone,
    audioId: syllableToPhonicsAudioId(onset, rime, tone),
  };
}

/**
 * Curated minimal-pair Listen & Look context entries (tone & onset contrasts).
 * Every choice satisfies composeSyllable(onset, rime, tone) === syllable
 * and every svgId exists in VN_SVG_IDS (reusing public/images/vn/*.webp).
 */
export const PHONICS_CONTEXT_BANK: readonly PhonicsContextEntry[] = [
  // ==================== HK1-EARLY (Tiếng mở, thanh điệu & âm đầu cơ bản) ====================
  {
    id: 'ctx_ca_sac',
    displayWord: 'con cá',
    target: makeChoice('c', 'a', 'sac'),
    distractors: [
      makeChoice('c', 'a', 'huyen'),
      makeChoice('c', 'a', 'hoi'),
      makeChoice('c', 'a', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'fish',
    wordAudioId: 'word_ca',
  },
  {
    id: 'ctx_ga_huyen',
    displayWord: 'con gà',
    target: makeChoice('g', 'a', 'huyen'),
    distractors: [
      makeChoice('g', 'a', 'sac'),
      makeChoice('g', 'a', 'hoi'),
      makeChoice('g', 'a', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'chicken',
    wordAudioId: 'word_ga',
  },
  {
    id: 'ctx_bo_huyen',
    displayWord: 'con bò',
    target: makeChoice('b', 'o', 'huyen'),
    distractors: [
      makeChoice('b', 'o', 'sac'),
      makeChoice('b', 'o', 'hoi'),
      makeChoice('b', 'o', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'cow',
    wordAudioId: 'word_bo',
  },
  {
    id: 'ctx_bo_onset',
    displayWord: 'con bò',
    target: makeChoice('b', 'o', 'huyen'),
    distractors: [
      makeChoice('c', 'o', 'huyen'),
      makeChoice('d', 'o', 'huyen'),
      makeChoice('m', 'o', 'huyen'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-early',
    svgId: 'cow',
    wordAudioId: 'word_bo',
  },
  {
    id: 'ctx_tho_hoi',
    displayWord: 'con thỏ',
    target: makeChoice('th', 'o', 'hoi'),
    distractors: [
      makeChoice('th', 'o', 'huyen'),
      makeChoice('th', 'o', 'sac'),
      makeChoice('th', 'o', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'rabbit',
    wordAudioId: 'word_tho',
  },
  {
    id: 'ctx_cho_sac',
    displayWord: 'con chó',
    target: makeChoice('ch', 'o', 'sac'),
    distractors: [
      makeChoice('ch', 'o', 'huyen'),
      makeChoice('ch', 'o', 'hoi'),
      makeChoice('ch', 'o', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'dog',
    wordAudioId: 'word_cho',
  },
  {
    id: 'ctx_cho_onset',
    displayWord: 'con chó',
    target: makeChoice('ch', 'o', 'sac'),
    distractors: [
      makeChoice('b', 'o', 'sac'),
      makeChoice('c', 'o', 'sac'),
      makeChoice('g', 'o', 'sac'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-early',
    svgId: 'dog',
    wordAudioId: 'word_cho',
  },
  {
    id: 'ctx_la_sac',
    displayWord: 'chiếc lá',
    target: makeChoice('l', 'a', 'sac'),
    distractors: [
      makeChoice('l', 'a', 'huyen'),
      makeChoice('l', 'a', 'hoi'),
      makeChoice('l', 'a', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'leaf',
    wordAudioId: 'word_la',
  },
  {
    id: 'ctx_la_onset',
    displayWord: 'chiếc lá',
    target: makeChoice('l', 'a', 'sac'),
    distractors: [
      makeChoice('c', 'a', 'sac'),
      makeChoice('m', 'a', 'sac'),
      makeChoice('t', 'a', 'sac'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-early',
    svgId: 'leaf',
    wordAudioId: 'word_la',
  },
  {
    id: 'ctx_nha_huyen',
    displayWord: 'ngôi nhà',
    target: makeChoice('nh', 'a', 'huyen'),
    distractors: [
      makeChoice('nh', 'a', 'sac'),
      makeChoice('nh', 'a', 'hoi'),
      makeChoice('nh', 'a', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'house',
    wordAudioId: 'word_nha',
  },
  {
    id: 'ctx_nha_onset',
    displayWord: 'ngôi nhà',
    target: makeChoice('nh', 'a', 'huyen'),
    distractors: [
      makeChoice('g', 'a', 'huyen'),
      makeChoice('c', 'a', 'huyen'),
      makeChoice('b', 'a', 'huyen'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-early',
    svgId: 'house',
    wordAudioId: 'word_nha',
  },
  {
    id: 'ctx_de_ngang',
    displayWord: 'con dê',
    target: makeChoice('d', 'ê', 'ngang'),
    distractors: [
      makeChoice('d', 'ê', 'sac'),
      makeChoice('d', 'ê', 'huyen'),
      makeChoice('d', 'ê', 'nang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'goat',
    wordAudioId: 'word_de',
  },
  {
    id: 'ctx_ghe_sac',
    displayWord: 'cái ghế',
    target: makeChoice('gh', 'ê', 'sac'),
    distractors: [
      makeChoice('gh', 'ê', 'huyen'),
      makeChoice('gh', 'ê', 'ngang'),
      makeChoice('gh', 'ê', 'nang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'chair',
    wordAudioId: 'word_ghe',
  },
  {
    id: 'ctx_co_hoi',
    displayWord: 'bãi cỏ',
    target: makeChoice('c', 'o', 'hoi'),
    distractors: [
      makeChoice('c', 'o', 'sac'),
      makeChoice('c', 'o', 'huyen'),
      makeChoice('c', 'o', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'grass',
    wordAudioId: 'word_co_cay',
  },
  {
    id: 'ctx_ho_hoi',
    displayWord: 'con hổ',
    target: makeChoice('h', 'ô', 'hoi'),
    distractors: [
      makeChoice('h', 'ô', 'sac'),
      makeChoice('h', 'ô', 'huyen'),
      makeChoice('h', 'ô', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'tiger',
    wordAudioId: 'word_ho',
  },
  {
    id: 'ctx_mu_nga',
    displayWord: 'cái mũ',
    target: makeChoice('m', 'u', 'nga'),
    distractors: [
      makeChoice('m', 'u', 'hoi'),
      makeChoice('m', 'u', 'sac'),
      makeChoice('m', 'u', 'huyen'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-early',
    svgId: 'hat',
    wordAudioId: 'word_mu',
  },

  // ==================== HK1-MID (Vần đôi & vần cuối vang) ====================
  {
    id: 'ctx_meo_huyen',
    displayWord: 'con mèo',
    target: makeChoice('m', 'eo', 'huyen'),
    distractors: [
      makeChoice('m', 'eo', 'sac'),
      makeChoice('m', 'eo', 'hoi'),
      makeChoice('m', 'eo', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-mid',
    svgId: 'cat',
    wordAudioId: 'word_meo',
  },
  {
    id: 'ctx_heo_onset',
    displayWord: 'con heo',
    target: makeChoice('h', 'eo', 'ngang'),
    distractors: [
      makeChoice('m', 'eo', 'ngang'),
      makeChoice('k', 'eo', 'ngang'),
      makeChoice('t', 'eo', 'ngang'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-mid',
    svgId: 'pig',
    wordAudioId: 'word_heo',
  },
  {
    id: 'ctx_ban_huyen',
    displayWord: 'cái bàn',
    target: makeChoice('b', 'an', 'huyen'),
    distractors: [
      makeChoice('b', 'an', 'sac'),
      makeChoice('b', 'an', 'hoi'),
      makeChoice('b', 'an', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-mid',
    svgId: 'table',
    wordAudioId: 'word_ban',
  },
  {
    id: 'ctx_cam_onset',
    displayWord: 'quả cam',
    target: makeChoice('c', 'am', 'ngang'),
    distractors: [
      makeChoice('t', 'am', 'ngang'),
      makeChoice('n', 'am', 'ngang'),
      makeChoice('l', 'am', 'ngang'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-mid',
    svgId: 'orange',
    wordAudioId: 'word_cam',
  },
  {
    id: 'ctx_sen_onset',
    displayWord: 'hoa sen',
    target: makeChoice('s', 'en', 'ngang'),
    distractors: [
      makeChoice('x', 'en', 'ngang'),
      makeChoice('t', 'en', 'ngang'),
      makeChoice('m', 'en', 'ngang'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-mid',
    svgId: 'lotus',
    wordAudioId: 'word_sen',
  },
  {
    id: 'ctx_rua_huyen',
    displayWord: 'con rùa',
    target: makeChoice('r', 'ua', 'huyen'),
    distractors: [
      makeChoice('r', 'ua', 'sac'),
      makeChoice('r', 'ua', 'hoi'),
      makeChoice('r', 'ua', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-mid',
    svgId: 'turtle',
    wordAudioId: 'word_rua',
  },
  {
    id: 'ctx_gio_sac',
    displayWord: 'làn gió',
    target: makeChoice('gi', 'o', 'sac'),
    distractors: [
      makeChoice('gi', 'o', 'huyen'),
      makeChoice('gi', 'o', 'hoi'),
      makeChoice('gi', 'o', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-mid',
    svgId: 'wind',
    wordAudioId: 'word_gio',
  },
  {
    id: 'ctx_trau_onset',
    displayWord: 'con trâu',
    target: makeChoice('tr', 'âu', 'ngang'),
    distractors: [
      makeChoice('ch', 'âu', 'ngang'),
      makeChoice('d', 'âu', 'ngang'),
      makeChoice('c', 'âu', 'ngang'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-mid',
    svgId: 'buffalo',
    wordAudioId: 'word_trau',
  },

  // ==================== HK1-LATE (Vần cuối tắc & vần phức) ====================
  {
    id: 'ctx_vit_onset',
    displayWord: 'con vịt',
    target: makeChoice('v', 'it', 'nang'),
    distractors: [
      makeChoice('th', 'it', 'nang'),
      makeChoice('m', 'it', 'nang'),
      makeChoice('t', 'it', 'nang'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-late',
    svgId: 'duck',
    wordAudioId: 'word_vit',
  },
  {
    id: 'ctx_but_onset',
    displayWord: 'cây bút',
    target: makeChoice('b', 'ut', 'sac'),
    distractors: [
      makeChoice('c', 'ut', 'sac'),
      makeChoice('h', 'ut', 'sac'),
      makeChoice('s', 'ut', 'sac'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-late',
    svgId: 'pen',
    wordAudioId: 'word_but',
  },
  {
    id: 'ctx_sach_onset',
    displayWord: 'quyển sách',
    target: makeChoice('s', 'ach', 'sac'),
    distractors: [
      makeChoice('x', 'ach', 'sac'),
      makeChoice('c', 'ach', 'sac'),
      makeChoice('m', 'ach', 'sac'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-late',
    svgId: 'book',
    wordAudioId: 'word_sach',
  },
  {
    id: 'ctx_chanh_onset',
    displayWord: 'quả chanh',
    target: makeChoice('ch', 'anh', 'ngang'),
    distractors: [
      makeChoice('tr', 'anh', 'ngang'),
      makeChoice('x', 'anh', 'ngang'),
      makeChoice('b', 'anh', 'ngang'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-late',
    svgId: 'lemon',
    wordAudioId: 'word_chanh',
  },
  {
    id: 'ctx_trang_onset',
    displayWord: 'mặt trăng',
    target: makeChoice('tr', 'ăng', 'ngang'),
    distractors: [
      makeChoice('ch', 'ăng', 'ngang'),
      makeChoice('r', 'ăng', 'ngang'),
      makeChoice('n', 'ăng', 'ngang'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-late',
    svgId: 'moon',
    wordAudioId: 'word_trang',
  },
  {
    id: 'ctx_ngua_nang',
    displayWord: 'con ngựa',
    target: makeChoice('ng', 'ưa', 'nang'),
    distractors: [
      makeChoice('ng', 'ưa', 'sac'),
      makeChoice('ng', 'ưa', 'huyen'),
      makeChoice('ng', 'ưa', 'ngang'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-late',
    svgId: 'horse',
    wordAudioId: 'word_ngua',
  },
  {
    id: 'ctx_soc_sac',
    displayWord: 'con sóc',
    target: makeChoice('s', 'oc', 'sac'),
    distractors: [
      makeChoice('s', 'oc', 'nang'),
      makeChoice('x', 'oc', 'sac'),
      makeChoice('c', 'oc', 'sac'),
    ],
    contrastType: 'onset-contrast',
    level: 'hk1-late',
    svgId: 'squirrel',
    wordAudioId: 'word_soc',
  },
  {
    id: 'ctx_chim_ngang',
    displayWord: 'con chim',
    target: makeChoice('ch', 'im', 'ngang'),
    distractors: [
      makeChoice('ch', 'im', 'huyen'),
      makeChoice('ch', 'im', 'sac'),
      makeChoice('ch', 'im', 'hoi'),
    ],
    contrastType: 'tone-contrast',
    level: 'hk1-late',
    svgId: 'bird',
    wordAudioId: 'word_chim',
  },
];
