import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VN_LEXICON } from '../src/engine/vietnamese/lexicon.ts';
import { VN_SENTENCE_BANK } from '../src/engine/vietnamese/sentenceBank.ts';
import { VN_SPELLING_BANK } from '../src/engine/vietnamese/spellingBank.ts';
import { VN_SVG_IDS, type VnSvgId } from '../src/engine/vietnamese/svgIds.ts';

interface ImagePromptEntry {
  svgId: VnSvgId;
  category: 'animal' | 'food' | 'object' | 'nature';
  pilot: boolean;
  viLabels: string[];
  subjectEn: string;
  prompt: string;
}

const STYLE_PREFIX =
  'Single cute 3D claymorphism figurine illustration for a Vietnamese grade-1 kids learning app, handcrafted soft matte polymer clay texture with gentle rounded chunky shapes, cheerful vibrant pastel colors, soft warm studio lighting from top-left, subtle soft ground shadow directly underneath, centered single subject filling about 70% of the frame with generous clean margin,';

const STYLE_SUFFIX =
  'isolated on a completely plain flat solid warm cream background (#FFFBF5), crisp clear silhouette easy to recognize at small 96x96 icon size, square 1:1 composition, zero text, no letters, no numbers, no watermark, no logo, no frame, no border, no clutter.';

const PILOT_IDS: ReadonlySet<VnSvgId> = new Set<VnSvgId>([
  'fish',
  'cat',
  'rabbit',
  'orange',
  'watermelon',
  'pho',
  'book',
  'scissors',
  'lotus',
  'sun',
]);

const SUBJECT_SPECS: Record<
  VnSvgId,
  { category: ImagePromptEntry['category']; subjectEn: string }
> = {
  // Animals (Động vật)
  ant: { category: 'animal', subjectEn: 'one friendly smiling reddish-brown ant standing in side-three-quarter view with big round eyes and tiny antennae' },
  bee: { category: 'animal', subjectEn: 'one chubby happy yellow-and-black striped honeybee floating gently with tiny translucent white clay wings and cute smile' },
  bird: { category: 'animal', subjectEn: 'one cute cheerful small blue-and-yellow songbird perched with fluffy clay wings and bright orange beak' },
  buffalo: { category: 'animal', subjectEn: 'one gentle adorable Vietnamese grey water buffalo with curved crescent horns, big friendly eyes, standing calmly' },
  cat: { category: 'animal', subjectEn: 'one adorable sitting orange tabby kitten with big dark glossy eyes, tiny pink nose, curled tail, cheerful expression' },
  chicken: { category: 'animal', subjectEn: 'one cute plump yellow-and-white hen chicken with small red comb, orange beak, fluffy rounded wings' },
  cow: { category: 'animal', subjectEn: 'one cute chubby white cow with soft dark brown spots, pastel pink muzzle, tiny horns, friendly smile' },
  deer: { category: 'animal', subjectEn: 'one sweet baby fawn deer with soft warm brown body, tiny white spots, gentle rounded ears and antlers' },
  dog: { category: 'animal', subjectEn: 'one happy playful golden puppy dog sitting with floppy brown ears, tiny wagging tail, big warm eyes' },
  duck: { category: 'animal', subjectEn: 'one adorable plump yellow duckling with bright orange bill and tiny orange webbed feet' },
  fish: { category: 'animal', subjectEn: 'one cheerful plump sky-blue and orange tropical fish in clean side profile with cute rounded fins and big eye' },
  frog: { category: 'animal', subjectEn: 'one cute plump bright green smiling frog sitting upright with rosy cheeks and big friendly eyes' },
  goat: { category: 'animal', subjectEn: 'one friendly little white-cream goat with small curved horns, tiny beard, gentle cute face' },
  horse: { category: 'animal', subjectEn: 'one adorable toy-like chestnut brown pony horse with fluffy dark mane and tail, standing cheerfully' },
  lion: { category: 'animal', subjectEn: 'one cute friendly baby lion with fluffy rounded golden-orange mane' },
  mouse: { category: 'animal', subjectEn: 'one tiny adorable grey mouse with large round pink-lined ears, small black nose, curled tail' },
  pig: { category: 'animal', subjectEn: 'one plump happy pastel pink piglet with round snout, floppy ears, tiny curly tail' },
  rabbit: { category: 'animal', subjectEn: 'one adorable white fluffy bunny rabbit sitting with long upright pink-inner ears, rosy cheeks, tiny pink nose' },
  snake: { category: 'animal', subjectEn: 'one friendly non-scary cute bright green coiled little garden snake with big smiling eyes' },
  squirrel: { category: 'animal', subjectEn: 'one cute reddish-orange squirrel with big fluffy curled tail holding a tiny acorn' },
  tiger: { category: 'animal', subjectEn: 'one cute friendly baby orange tiger cub with soft dark brown stripes and round ears' },
  turtle: { category: 'animal', subjectEn: 'one adorable little green turtle with smooth rounded olive-emerald patterned shell and cheerful face' },
  worm: { category: 'animal', subjectEn: 'one cute chubby segmented lime-green cartoon caterpillar worm with a tiny happy smile' },

  // Food & Fruits (Quả & Đồ ăn)
  banana: { category: 'food', subjectEn: 'one neat small bunch of three ripe bright yellow bananas with smooth rounded clay tips and tiny brown stem' },
  bread: { category: 'food', subjectEn: 'one golden-brown crusty Vietnamese banh mi baguette bread loaf with classic diagonal score lines on top' },
  corn: { category: 'food', subjectEn: 'one bright golden-yellow corn cob on the cob half-peeled in crisp green husk leaves showing plump kernels' },
  egg: { category: 'food', subjectEn: 'one smooth plump cream-white oval chicken egg standing upright with a very subtle warm speckled tint' },
  gac_fruit: { category: 'food', subjectEn: 'one bright red-orange spiky Vietnamese gac fruit' },
  lemon: { category: 'food', subjectEn: 'one fresh bright green-yellow round Vietnamese lime lemon with a tiny green leaf on top and a small slice beside it' },
  longan: { category: 'food', subjectEn: 'one small neat cluster of plump warm tan-brown Vietnamese longan fruits on a short brown twig with one peeled showing white flesh' },
  mango: { category: 'food', subjectEn: 'one ripe plump golden-yellow teardrop-shaped mango fruit with a small glossy green leaf' },
  milk: { category: 'food', subjectEn: 'one cute white-and-sky-blue rectangular kids milk carton box with a tiny striped bent drinking straw and simple droplet icon (no text)' },
  orange: { category: 'food', subjectEn: 'one fresh plump bright tangerine orange fruit with smooth dimpled peel and one cute green leaf on top' },
  peanut: { category: 'food', subjectEn: 'two warm beige textured peanut pods side by side with one half-open showing two plump pale peanuts' },
  pho: { category: 'food', subjectEn: 'one cozy round ceramic bowl of Vietnamese pho noodle soup showing warm golden broth, white rice noodles, green scallions, red chili slice, and a tiny wooden spoon' },
  pomelo: { category: 'food', subjectEn: 'one large plump pale lime-green Vietnamese pomelo grapefruit with a cute stem and one small green leaf' },
  radish: { category: 'food', subjectEn: 'one fresh plump white daikon radish root with a bright leafy green crown sprouting on top' },
  starfruit: { category: 'food', subjectEn: 'one ripe golden-yellow Vietnamese starfruit (carambola) standing next to a crisp five-pointed star slice showing its iconic shape' },
  sticky_rice: { category: 'food', subjectEn: 'one small neat round plate holding a mound of vibrant red-orange Vietnamese xoi gac sticky rice wrapped slightly in a green banana leaf' },
  strawberry: { category: 'food', subjectEn: 'one plump glossy bright red strawberry with tiny yellow clay seeds and a fresh leafy green cap' },
  watermelon: { category: 'food', subjectEn: 'one thick appetizing triangular slice of ripe watermelon showing bright red juicy flesh, tiny dark seeds, and crisp green rind' },

  // Objects & Family (Đồ vật & Gia đình)
  bed: { category: 'object', subjectEn: 'one cozy cute wooden single kids bed with fluffy sky-blue clay blanket and plump white pillow in three-quarter view' },
  bicycle: { category: 'object', subjectEn: 'one cheerful small red-and-cream kids bicycle in clean side profile with round dark tires, brown seat, and front basket' },
  book: { category: 'object', subjectEn: 'one chunky slightly tilted closed hardcover storybook in coral-red and cream with golden spine detail and a ribbon bookmark (completely blank cover, no text)' },
  bowl: { category: 'object', subjectEn: 'one neat round pastel sky-blue ceramic rice bowl with simple cream rim, slightly elevated three-quarter view' },
  broom: { category: 'object', subjectEn: 'one classic Vietnamese soft golden straw house broom with smooth warm wooden handle angled slightly' },
  car: { category: 'object', subjectEn: 'one adorable chunky rounded bright red toy sedan car in side-three-quarter view with light blue clay windows and dark tires' },
  chair: { category: 'object', subjectEn: 'one cute sturdy miniature warm-oak wooden school chair in clean three-quarter view' },
  cup: { category: 'object', subjectEn: 'one cheerful rounded pastel teal drinking mug cup with chunky curved handle and slight glossy rim' },
  dad: { category: 'object', subjectEn: 'one warm friendly Vietnamese father gently hugging and holding a happy smiling toddler child in his arms, upper-body chibi clay figurine' },
  drum: { category: 'object', subjectEn: 'one vibrant traditional red-and-gold round Vietnamese school drum on a tiny wooden tilt with two cute drumsticks' },
  flag: { category: 'object', subjectEn: 'one cheerful bright red waving flag with a single crisp golden-yellow five-pointed star centered on a smooth wooden flagpole' },
  grandma: { category: 'object', subjectEn: 'one warm kindly smiling Vietnamese grandmother with neat silver-grey hair bun, wearing a gentle lavender traditional ao ba ba blouse, chibi clay figurine' },
  hat: { category: 'object', subjectEn: 'one cute rounded pastel yellow sun cap hat with a bright sky-blue brim and small top button' },
  house: { category: 'object', subjectEn: 'one cozy charming small Vietnamese village house with warm cream walls, terracotta red tiled roof, cute arched wooden door, and tiny window' },
  ink: { category: 'object', subjectEn: 'one cute round blue glass ink bottle with cork cap' },
  kid_school: { category: 'object', subjectEn: 'one joyful cute Vietnamese first-grade student wearing crisp white shirt, navy shorts, and tiny bright backpack walking happily, full-body chibi clay figurine' },
  lantern: { category: 'object', subjectEn: 'one glowing festive round bright red Vietnamese Mid-Autumn paper lantern with golden trim and hanging silk tassel' },
  mom: { category: 'object', subjectEn: 'one gentle smiling loving Vietnamese mother with neat dark hair, wearing a soft pastel rose-pink blouse, warm upper-body chibi clay figurine' },
  pen: { category: 'object', subjectEn: 'one chunky classic bright yellow wooden school pencil diagonally tilted with pink eraser tip, silver ferrule, and sharpened graphite point' },
  plate: { category: 'object', subjectEn: 'one clean round glossy cream-white ceramic dinner plate with a thin soft teal border rim in elevated three-quarter view' },
  ribbon: { category: 'object', subjectEn: 'one adorable plump puffy bright coral-pink fabric bow ribbon with soft rounded loops and short tails' },
  ruler: { category: 'object', subjectEn: 'one chunky pastel amber-yellow wooden school ruler angled diagonally with simple short tick marks only (no numbers or text)' },
  sandal: { category: 'object', subjectEn: 'one neat cute matching pair of bright turquoise-blue kids strap sandals resting slightly angled together' },
  scarf: { category: 'object', subjectEn: 'one cozy neatly draped soft pastel sky-blue knitted scarf with chunky rounded fringed ends' },
  scissors: { category: 'object', subjectEn: 'one cute safe rounded-tip kids craft pair of scissors with bright teal-blue clay handles and smooth matte silver blades slightly open' },
  shoe: { category: 'object', subjectEn: 'one neat cute matching pair of chunky rounded red-and-white kids sneakers with thick cream soles' },
  shovel: { category: 'object', subjectEn: 'one cute sturdy miniature garden shovel spade with smooth warm wooden handle and pastel blue rounded metal scoop' },
  table: { category: 'object', subjectEn: 'one sturdy rounded warm honey-wood kids study table desk with four chunky legs in clean three-quarter view' },

  // Nature & Places (Thiên nhiên & Trường học)
  bamboo: { category: 'nature', subjectEn: 'one neat compact cluster of three smooth jade-green Vietnamese bamboo stalks with segmented joints and crisp pointed green leaves' },
  banyan_tree: { category: 'nature', subjectEn: 'one lush adorable round-canopy green tropical banyan shade tree with warm thick brown trunk and small visible roots' },
  cloud: { category: 'nature', subjectEn: 'one soft fluffy plump sky-white cartoon cloud with subtle pastel baby-blue underside shading' },
  fire: { category: 'nature', subjectEn: 'one cute cozy bright orange-and-golden stylized campfire flame with tiny warm rounded logs at the base' },
  garden: { category: 'nature', subjectEn: 'one charming miniature circular clay patch of bright green garden grass blooming with colorful red, yellow, and pink tiny flowers and a white picket fence arc' },
  grass: { category: 'nature', subjectEn: 'one neat plump tuft clump of fresh bright emerald-green grass blades sprouting from a tiny mound of soft brown soil' },
  kite: { category: 'nature', subjectEn: 'one cheerful colorful diamond-shaped flying kite in sky-blue, coral-red, and yellow with a wavy tail ribbon of tiny bows' },
  leaf: { category: 'nature', subjectEn: 'one fresh plump vibrant emerald-green single tree leaf angled slightly with soft raised rounded veins' },
  lotus: { category: 'nature', subjectEn: 'one gorgeous serene blooming soft pastel pink Vietnamese lotus flower with golden center resting atop a round flat jade-green lily pad' },
  moon: { category: 'nature', subjectEn: 'one cozy plump glowing soft golden-yellow crescent moon slightly tilted with two tiny round golden stars nearby' },
  mountain: { category: 'nature', subjectEn: 'one cute chunky rounded green mountain peak with a small snow-cream rounded cap and tiny puffy white cloud at its side' },
  rose: { category: 'nature', subjectEn: 'one lovely single blooming soft crimson-red rose flower with layered swirled clay petals on a short green leafy stem' },
  sailboat: { category: 'nature', subjectEn: 'one adorable sturdy wooden sailboat with warm brown hull, crisp white-and-coral billowing triangular sail, resting on a tiny swirl of bright blue wave' },
  star: { category: 'nature', subjectEn: 'one plump puffy chubby five-pointed golden-yellow star figurine with smooth beveled edges and cheerful warm glow' },
  sun: { category: 'nature', subjectEn: 'one joyful warm glowing golden-yellow round sun with plump rounded rays radiating evenly around it and a tiny subtle sweet smile' },
  sunflower: { category: 'nature', subjectEn: 'one cheerful bright golden-yellow sunflower blossom with rich dark brown textured center disk on a sturdy green leafy stem' },
  well: { category: 'nature', subjectEn: 'one charming miniature traditional Vietnamese round stone village water well with tiny red clay tiled canopy and small wooden bucket' },
  wind: { category: 'nature', subjectEn: 'one playful whimsical swirling gust of pastel sky-blue wind curl ribbons pushing two tiny floating green leaves' },
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outJson = path.join(__dirname, 'vn-image-prompts.json');
const outMd = path.join(__dirname, 'vn-image-prompts.md');

// Collect Vietnamese words/sentences referencing each svgId
const labelsMap = new Map<VnSvgId, Set<string>>();
const addLabel = (svgId: VnSvgId, label: string) => {
  if (!labelsMap.has(svgId)) {
    labelsMap.set(svgId, new Set());
  }
  labelsMap.get(svgId)!.add(label);
};

for (const entry of VN_LEXICON) {
  addLabel(entry.svgId, entry.word);
}
for (const entry of VN_SPELLING_BANK) {
  addLabel(entry.svgId, entry.fullWord);
}
for (const entry of VN_SENTENCE_BANK) {
  addLabel(entry.svgId, `[Câu] ${entry.fullSentence}`);
}

const usedIds = VN_SVG_IDS.filter((id) => labelsMap.has(id));
const unusedIds = VN_SVG_IDS.filter((id) => !labelsMap.has(id));

const entries: ImagePromptEntry[] = usedIds.map((svgId) => {
  const spec = SUBJECT_SPECS[svgId];
  const viLabels = Array.from(labelsMap.get(svgId) ?? []);
  const prompt = `${STYLE_PREFIX} ${spec.subjectEn}, ${STYLE_SUFFIX}`;
  return {
    svgId,
    category: spec.category,
    pilot: PILOT_IDS.has(svgId),
    viLabels,
    subjectEn: spec.subjectEn,
    prompt,
  };
});

// Sort: Pilot 10 first, then by category & id
const categoryOrder: Record<ImagePromptEntry['category'], number> = {
  animal: 0,
  food: 1,
  object: 2,
  nature: 3,
};

entries.sort((a, b) => {
  if (a.pilot !== b.pilot) return a.pilot ? -1 : 1;
  if (categoryOrder[a.category] !== categoryOrder[b.category]) {
    return categoryOrder[a.category] - categoryOrder[b.category];
  }
  return a.svgId.localeCompare(b.svgId);
});

fs.writeFileSync(
  outJson,
  JSON.stringify(
    {
      style: '3D Claymorphism',
      backgroundHex: '#FFFBF5',
      targetSizePx: 512,
      format: 'webp',
      totalUsed: entries.length,
      pilotCount: entries.filter((e) => e.pilot).length,
      skippedUnusedIds: unusedIds,
      entries,
    },
    null,
    2,
  ),
  'utf8',
);

const CATEGORY_TITLE: Record<ImagePromptEntry['category'], string> = {
  animal: 'Động vật (Animal)',
  food: 'Quả & Đồ ăn (Food)',
  object: 'Đồ vật & Gia đình (Object)',
  nature: 'Thiên nhiên & Trường học (Nature)',
};

const mdLines: string[] = [
  '# Bộ Prompt Sinh Ảnh Google Flow — Phong Cách 3D Claymorphism',
  '',
  `- **Tổng số ảnh đang dùng:** \`${entries.length}\` ảnh (đã bỏ qua ${unusedIds.length} ID chưa dùng: ${unusedIds.map((id) => `\`${id}\``).join(', ')}).`,
  `- **Tỷ lệ khung hình chọn trên Google Flow:** \`1:1\` (vuông).`,
  `- **Nền đồng nhất:** \`#FFFBF5\` (kem ấm khớp giao diện thẻ bài).`,
  `- **Cách lưu ảnh tải về:** Đặt đúng tên **\`<svgId>.png\`** (hoặc \`.jpg\`/\`.webp\`) vào thư mục \`scripts/raw-images/vn/\`.`,
  `- **Sau khi tải ảnh về, chạy:**`,
  '  ```powershell',
  '  E:\\VieNeu-TTS\\.venv\\Scripts\\python.exe scripts/optimize-vn-images.py',
  '  ```',
  '  Script sẽ tự crop/resize về `512x512`, nén `.webp` vào `public/images/vn/` và cập nhật `src/engine/vietnamese/imageManifest.ts`.',
  '',
  '---',
  '',
  '## 🌟 Lô Pilot — 10 ảnh thử nghiệm trước',
  '',
];

const renderEntry = (entry: ImagePromptEntry, index: number) => {
  mdLines.push(
    `### ${index}. \`${entry.svgId}\` — ${entry.viLabels.join(' · ')}`,
    `- **Tên file lưu:** \`scripts/raw-images/vn/${entry.svgId}.png\``,
    '```text',
    entry.prompt,
    '```',
    '',
  );
};

entries
  .filter((e) => e.pilot)
  .forEach((e, i) => renderEntry(e, i + 1));

mdLines.push('---', '', '## 📦 Các ảnh còn lại (74 ảnh)', '');

for (const cat of ['animal', 'food', 'object', 'nature'] as const) {
  const list = entries.filter((e) => !e.pilot && e.category === cat);
  if (list.length === 0) continue;
  mdLines.push(`### Nhóm: ${CATEGORY_TITLE[cat]} (${list.length} ảnh)`, '');
  list.forEach((e, i) => renderEntry(e, i + 1));
}

fs.writeFileSync(outMd, mdLines.join('\n'), 'utf8');
console.log(
  `Exported ${entries.length} image prompts (${entries.filter((e) => e.pilot).length} pilot, skipped ${unusedIds.length} unused: ${unusedIds.join(', ')})`,
);
