// The pictures a lesson can put on its board. The AI picks by name; the drawings
// are Phosphor icons (MIT licence), see src/features/videos/pictures.ts.

export const PICTURES = [
  'sun', 'moon', 'star', 'planet', 'earth', 'rocket', 'cloud', 'rain', 'snow', 'wind', 'fire', 'lightning',
  'water', 'waves', 'mountain', 'rainbow', 'tree', 'leaf', 'flower', 'plant', 'cactus', 'seed', 'grain', 'fish',
  'bird', 'dog', 'cat', 'cow', 'horse', 'rabbit', 'butterfly', 'bug', 'egg', 'orange', 'carrot', 'bread', 'pizza',
  'cookie', 'cake', 'person', 'runner', 'people', 'student', 'baby', 'heart', 'brain', 'eye', 'ear', 'hand',
  'bone', 'tooth', 'footprints', 'virus', 'pill', 'syringe', 'dna', 'atom', 'flask', 'testtube', 'microscope',
  'magnet', 'thermometer', 'bulb', 'plug', 'gear', 'hammer', 'scales', 'ruler', 'cube', 'sphere', 'house', 'city',
  'factory', 'bridge', 'wall', 'castle', 'church', 'mosque', 'synagogue', 'tent', 'car', 'truck', 'bus', 'train',
  'airplane', 'bicycle', 'boat', 'tractor', 'ball', 'basketball', 'balloon', 'gift', 'coin', 'money', 'bank',
  'cart', 'clock', 'hourglass', 'calendar', 'key', 'lock', 'phone', 'laptop', 'database', 'robot', 'camera',
  'letter', 'book', 'scroll', 'map', 'flag', 'crown', 'sword', 'shield', 'gavel', 'megaphone', 'handshake',
  'anchor', 'compass', 'music', 'guitar', 'piano', 'palette', 'brush', 'umbrella', 'recycle', 'trash', 'door',
  'chair', 'bed', 'dice', 'shoe',
] as const;
export type Picture = (typeof PICTURES)[number];

/** Names an AI writes for things we have under another name. */
const ALIAS: Record<string, Picture> = {
  sunlight: 'sun', drop: 'water', droplet: 'water', raindrop: 'water', ocean: 'waves', sea: 'waves', river: 'waves', wave: 'waves', globe: 'earth', world: 'earth',
  man: 'person', woman: 'person', human: 'person', child: 'baby', family: 'people', crowd: 'people', users: 'people', soldier: 'shield', king: 'crown', queen: 'crown',
  lightbulb: 'bulb', idea: 'bulb', lamp: 'bulb', electricity: 'lightning', bolt: 'lightning', energy: 'lightning', flame: 'fire', heat: 'fire', volcano: 'mountain',
  shoes: 'shoe', sneaker: 'shoe', boot: 'shoe', die: 'dice', computer: 'laptop', server: 'database', mail: 'letter', envelope: 'letter', plane: 'airplane', ship: 'boat', bike: 'bicycle', football: 'ball', soccer: 'ball', building: 'city',
  home: 'house', shop: 'cart', temple: 'bank', court: 'gavel', law: 'gavel', scale: 'scales', balance: 'scales', cog: 'gear', machine: 'gear', beaker: 'flask', tube: 'testtube',
  cell: 'sphere', molecule: 'atom', planetearth: 'earth', wheat: 'grain', time: 'clock', document: 'scroll', treaty: 'scroll', contract: 'handshake',
};

const known = new Set<string>(PICTURES);
/** The picture for a name, or null when there is none. */
export const findPicture = (name: string): Picture | null => {
  const n = name.toLowerCase().replace(/[^a-z]/g, '');
  if (known.has(n)) return n as Picture;
  if (n in ALIAS) return ALIAS[n];
  return known.has(n.replace(/s$/, '')) ? n.replace(/s$/, '') as Picture : null;
};
