import type { Locale, Recipe } from '../core/types'

export interface GlyphInfo {
  en: string
  pinyin: string
  noteEn: string
}

/**
 * Complete English glossary & etymology notes for every radical, source,
 * story glyph, workshop result, and daily puzzle character in Ink Rift.
 */
export const GLYPH_GLOSS: Record<string, GlyphInfo> = {
  // 16 Core Radicals
  日: { en: 'Sun', pinyin: 'rì', noteEn: 'The sun, source of day and light.' },
  月: { en: 'Moon', pinyin: 'yuè', noteEn: 'The crescent moon of midnight waters.' },
  火: { en: 'Fire', pinyin: 'huǒ', noteEn: 'Living flame, warmth, and signal smoke.' },
  '氵': { en: 'Water', pinyin: 'shuǐ', noteEn: 'Flowing river water radical.' },
  木: { en: 'Tree', pinyin: 'mù', noteEn: 'Timber, branch, or lone shoreline tree.' },
  人: { en: 'Person', pinyin: 'rén', noteEn: 'A human figure, witness or traveler.' },
  门: { en: 'Gate', pinyin: 'mén', noteEn: 'Twin wooden doors, threshold of secrets.' },
  口: { en: 'Mouth', pinyin: 'kǒu', noteEn: 'Voice, speech, or testimony.' },
  目: { en: 'Eye', pinyin: 'mù', noteEn: 'Sight, gaze, and silent observation.' },
  心: { en: 'Heart', pinyin: 'xīn', noteEn: 'Mind, memory, and hidden intent.' },
  一: { en: 'One', pinyin: 'yī', noteEn: 'A single stroke: horizon, lid, or door-bar.' },
  言: { en: 'Words', pinyin: 'yán', noteEn: 'Spoken oath and written record.' },
  亡: { en: 'Lost', pinyin: 'wáng', noteEn: 'Vanished, hidden, or cast away.' },
  为: { en: 'Deed', pinyin: 'wéi', noteEn: 'Deliberate action shaped by human hands.' },
  小: { en: 'Small', pinyin: 'xiǎo', noteEn: 'Fine, scattered, and minute.' },
  土: { en: 'Earth', pinyin: 'tǔ', noteEn: 'Soil, ground, and ash.' },

  // Extra Story Radicals / Sources
  囗: { en: 'Cell', pinyin: 'wéi', noteEn: 'Four enclosing walls trapping what lies inside.' },
  囚: { en: 'Captive', pinyin: 'qiú', noteEn: 'A person enclosed within four walls.' },

  // All 51 Synthesized Characters
  明: { en: 'Bright', pinyin: 'míng', noteEn: 'Sun and Moon together illuminate the darkness.' },
  旦: { en: 'Dawn', pinyin: 'dàn', noteEn: 'The sun rising just above the horizon line.' },
  昌: { en: 'Radiant', pinyin: 'chāng', noteEn: 'Twin suns shining in full splendor.' },
  晶: { en: 'Crystal', pinyin: 'jīng', noteEn: 'Three suns blazing with pure clarity.' },
  林: { en: 'Woods', pinyin: 'lín', noteEn: 'Two trees standing side by side form a grove.' },
  森: { en: 'Forest', pinyin: 'sēn', noteEn: 'Three trees gathered into a deep forest.' },
  焚: { en: 'Burn', pinyin: 'fén', noteEn: 'Fire rising beneath a grove of dry woods.' },
  炎: { en: 'Blaze', pinyin: 'yán', noteEn: 'Flame piled upon flame in fierce heat.' },
  焱: { en: 'Sparks', pinyin: 'yàn', noteEn: 'Triple flames scattering wild sparks.' },
  休: { en: 'Rest', pinyin: 'xiū', noteEn: 'A traveler leaning against a tree to pause.' },
  闪: { en: 'Flash', pinyin: 'shǎn', noteEn: 'A figure slipping through a gate in a blink.' },
  问: { en: 'Ask', pinyin: 'wèn', noteEn: 'A voice knocking at the gate to question.' },
  闷: { en: 'Stifled', pinyin: 'mèn', noteEn: 'A heart shut tightly behind closed doors.' },
  闩: { en: 'Bolt', pinyin: 'shuān', noteEn: 'A single bar drawn across a twin gate.' },
  闲: { en: 'Idle', pinyin: 'xián', noteEn: 'A tree framing a quiet, unhurried gate.' },
  间: { en: 'Gap', pinyin: 'jiān', noteEn: 'Sunlight piercing the narrow crack of a gate.' },
  泪: { en: 'Tear', pinyin: 'lèi', noteEn: 'Water welling silently from the eye.' },
  盲: { en: 'Blind', pinyin: 'máng', noteEn: 'An eye whose sight has gone missing.' },
  忘: { en: 'Forget', pinyin: 'wàng', noteEn: 'Something lost from the heart and memory.' },
  信: { en: 'Letter', pinyin: 'xìn', noteEn: 'A person’s word: both trust and a sealed letter.' },
  伪: { en: 'False', pinyin: 'wěi', noteEn: 'A deed wrought by man—forged, not fated.' },
  灭: { en: 'Quench', pinyin: 'miè', noteEn: 'A bar pressed down over fire to snuff it out.' },
  相: { en: 'Inspect', pinyin: 'xiāng', noteEn: 'An eye examining timber closely to judge it.' },
  想: { en: 'Ponder', pinyin: 'xiǎng', noteEn: 'Holding an image inside the heart in thought.' },
  从: { en: 'Follow', pinyin: 'cóng', noteEn: 'One figure walking closely behind another.' },
  众: { en: 'Crowd', pinyin: 'zhòng', noteEn: 'Three figures gathered into a multitude.' },
  吕: { en: 'Spine', pinyin: 'lǚ', noteEn: 'Two linked rings depicting vertebrae.' },
  品: { en: 'Savor', pinyin: 'pǐn', noteEn: 'Three mouths tasting and judging quality.' },
  沐: { en: 'Wash', pinyin: 'mù', noteEn: 'Water cleansing beneath rustling branches.' },
  汨: { en: 'Miluo', pinyin: 'mì', noteEn: 'The storied Miluo River beneath the sun.' },
  本: { en: 'Root', pinyin: 'běn', noteEn: 'A single stroke marking the root of a tree.' },
  大: { en: 'Great', pinyin: 'dà', noteEn: 'A person spreading wide arms across the earth.' },
  天: { en: 'Heaven', pinyin: 'tiān', noteEn: 'One vast canopy arching above greatness.' },
  吞: { en: 'Swallow', pinyin: 'tūn', noteEn: 'A mouth opening wide enough to swallow the sky.' },
  忝: { en: 'Shame', pinyin: 'tiǎn', noteEn: 'A humbled heart beneath Heaven’s gaze.' },
  沁: { en: 'Seep', pinyin: 'qìn', noteEn: 'Cool water soaking gently into the heart.' },
  尘: { en: 'Dust', pinyin: 'chén', noteEn: 'Small grains of earth drifting in cold air.' },
  朋: { en: 'Friend', pinyin: 'péng', noteEn: 'Twin moons aligned—kindred companions.' },
  王: { en: 'King', pinyin: 'wáng', noteEn: 'One sovereign axis linking earth and heaven.' },
  旺: { en: 'Thrive', pinyin: 'wàng', noteEn: 'Sunlight blazing over a flourishing realm.' },
  全: { en: 'Whole', pinyin: 'quán', noteEn: 'Person and crown united—complete and intact.' },
  呈: { en: 'Present', pinyin: 'chéng', noteEn: 'A voice testifying openly before the ruler.' },
  灶: { en: 'Hearth', pinyin: 'zào', noteEn: 'Fire burning warm atop earthen clay.' },
  圭: { en: 'Scepter', pinyin: 'guī', noteEn: 'Stacked earth forming a ceremonial jade tablet.' },
  垚: { en: 'Peak', pinyin: 'yáo', noteEn: 'Triple earth rising into a towering summit.' },
  二: { en: 'Two', pinyin: 'èr', noteEn: 'One and one split unity into duality.' },
  三: { en: 'Three', pinyin: 'sān', noteEn: 'Two and one: Heaven, Earth, and Humanity.' },
  唁: { en: 'Condole', pinyin: 'yàn', noteEn: 'Spoken words of sympathy to comfort grief.' },
  吐: { en: 'Utter', pinyin: 'tǔ', noteEn: 'Mouth and earth—casting out the old for the new.' },
  杜: { en: 'Seal', pinyin: 'dù', noteEn: 'Timber and earth barring a passage shut.' },
  体: { en: 'Body', pinyin: 'tǐ', noteEn: 'A person’s root—the living vessel.' },
}

export const ANIM_LABEL_EN: Record<Recipe['anim'], string> = {
  light: 'Golden Radiance',
  fire: 'Rising Embers',
  water: 'Ink Ripples',
  wood: 'Branching Growth',
  ink: 'Ink Bloom',
  heart: 'Pulse of Heart',
  eye: 'Gaze Unveiled',
  gate: 'Threshold Unlatched',
  crowd: 'Gathering Shadows',
  speech: 'Echoing Words',
  leaf: 'Drifting Leaves',
  earth: 'Settling Dust',
}

export function glyphEn(char: string): string {
  return GLYPH_GLOSS[char]?.en ?? char
}

export function glyphPinyin(char: string): string {
  return GLYPH_GLOSS[char]?.pinyin ?? ''
}

export function glyphNote(char: string, locale: Locale, zhFallback: string): string {
  if (locale === 'zh') return zhFallback
  return GLYPH_GLOSS[char]?.noteEn ?? zhFallback
}
