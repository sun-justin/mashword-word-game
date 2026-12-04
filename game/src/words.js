// The word list: 48 portmanteaus, each with its two parents, the part
// each parent lends to the blend, and a one-line clue.
// Invariants (checked by the build test): ap + bp === w, ap occurs in a,
// bp occurs in b, and every blend is unique. A lent part is usually a
// prefix of its parent (br of breakfast) or a suffix (unch of lunch), but
// not always: blog takes the b from the end of web, froyo the yo from the
// start of yogurt — partIndex() in this file finds where each part sits.
export const BLENDS = [
  { w: 'brunch', a: 'breakfast', b: 'lunch', ap: 'br', bp: 'unch', clue: 'A meal between breakfast and lunch' },
  { w: 'smog', a: 'smoke', b: 'fog', ap: 'sm', bp: 'og', clue: 'Dirty air: smoke mixed with fog' },
  { w: 'motel', a: 'motor', b: 'hotel', ap: 'mot', bp: 'el', clue: 'A roadside hotel for motorists' },
  { w: 'blog', a: 'web', b: 'log', ap: 'b', bp: 'log', clue: 'An online journal, short for web log' },
  { w: 'palimony', a: 'pal', b: 'alimony', ap: 'pal', bp: 'imony', clue: 'Support paid to a former live-in partner' },
  { w: 'ginormous', a: 'gigantic', b: 'enormous', ap: 'gi', bp: 'normous', clue: 'Huge beyond huge' },
  { w: 'mockumentary', a: 'mock', b: 'documentary', ap: 'mock', bp: 'umentary', clue: 'A fake documentary played for laughs' },
  { w: 'webinar', a: 'web', b: 'seminar', ap: 'web', bp: 'inar', clue: 'A seminar held on the web' },
  { w: 'edutainment', a: 'education', b: 'entertainment', ap: 'edu', bp: 'tainment', clue: 'Learning disguised as fun' },
  { w: 'infomercial', a: 'information', b: 'commercial', ap: 'info', bp: 'mercial', clue: 'A long TV ad that teaches while it sells' },
  { w: 'romcom', a: 'romantic', b: 'comedy', ap: 'rom', bp: 'com', clue: 'A funny love story on screen' },
  { w: 'sitcom', a: 'situation', b: 'comedy', ap: 'sit', bp: 'com', clue: 'A TV comedy built around one situation' },
  { w: 'biopic', a: 'biography', b: 'picture', ap: 'bio', bp: 'pic', clue: 'A film about a real person’s life' },
  { w: 'docudrama', a: 'documentary', b: 'drama', ap: 'docu', bp: 'drama', clue: 'A drama based on real events' },
  { w: 'breathalyzer', a: 'breath', b: 'analyzer', ap: 'breath', bp: 'alyzer', clue: 'It tests your breath for alcohol' },
  { w: 'workation', a: 'work', b: 'vacation', ap: 'work', bp: 'ation', clue: 'A working holiday' },
  { w: 'shoptainment', a: 'shopping', b: 'entertainment', ap: 'shop', bp: 'tainment', clue: 'Shopping as entertainment' },
  { w: 'chocoholic', a: 'chocolate', b: 'alcoholic', ap: 'choco', bp: 'holic', clue: 'Someone who cannot resist chocolate' },
  { w: 'hazmat', a: 'hazard', b: 'material', ap: 'haz', bp: 'mat', clue: 'Dangerous goods, for short' },
  { w: 'camcorder', a: 'camera', b: 'recorder', ap: 'cam', bp: 'corder', clue: 'A camera that records video' },
  { w: 'netiquette', a: 'network', b: 'etiquette', ap: 'net', bp: 'iquette', clue: 'Good manners on the internet' },
  { w: 'emoticon', a: 'emotion', b: 'icon', ap: 'emot', bp: 'icon', clue: 'A face made of punctuation, like :-)' },
  { w: 'skort', a: 'skirt', b: 'shorts', ap: 'sk', bp: 'ort', clue: 'A skirt with shorts built in' },
  { w: 'modem', a: 'modulator', b: 'demodulator', ap: 'mod', bp: 'em', clue: 'The box that connects you to the internet' },
  { w: 'chillax', a: 'chill', b: 'relax', ap: 'chill', bp: 'ax', clue: 'To relax completely' },
  { w: 'cyborg', a: 'cybernetic', b: 'organism', ap: 'cyb', bp: 'org', clue: 'A person part machine, part human' },
  { w: 'bionic', a: 'biology', b: 'electronic', ap: 'bi', bp: 'onic', clue: 'A body part powered by electronics' },
  { w: 'telethon', a: 'telephone', b: 'marathon', ap: 'tele', bp: 'thon', clue: 'A long TV fundraiser by phone' },
  { w: 'simulcast', a: 'simultaneous', b: 'broadcast', ap: 'simul', bp: 'cast', clue: 'Aired at the same time everywhere' },
  { w: 'spork', a: 'spoon', b: 'fork', ap: 'sp', bp: 'ork', clue: 'A spoon and a fork in one' },
  { w: 'jeggings', a: 'jeans', b: 'leggings', ap: 'j', bp: 'eggings', clue: 'Leggings that look like jeans' },
  { w: 'froyo', a: 'frozen', b: 'yogurt', ap: 'fro', bp: 'yo', clue: 'Frozen yogurt, for short' },
  { w: 'glamping', a: 'glamorous', b: 'camping', ap: 'glam', bp: 'ping', clue: 'Camping with comfort and style' },
  { w: 'staycation', a: 'stay', b: 'vacation', ap: 'stay', bp: 'cation', clue: 'A holiday spent at home' },
  { w: 'bromance', a: 'brother', b: 'romance', ap: 'bro', bp: 'mance', clue: 'A close friendship between men' },
  { w: 'zorse', a: 'zebra', b: 'horse', ap: 'z', bp: 'orse', clue: 'A zebra-horse hybrid' },
  { w: 'snark', a: 'snide', b: 'remark', ap: 'sn', bp: 'ark', clue: 'A cutting, sarcastic remark' },
  { w: 'frankenfood', a: 'Frankenstein', b: 'food', ap: 'franken', bp: 'food', clue: 'Food made by genetic engineering' },
  { w: 'flexitarian', a: 'flexible', b: 'vegetarian', ap: 'flexi', bp: 'tarian', clue: 'A vegetarian who sometimes eats meat' },
  { w: 'pomsky', a: 'pomeranian', b: 'husky', ap: 'pom', bp: 'sky', clue: 'A Pomeranian-Husky mix' },
  { w: 'morkie', a: 'maltese', b: 'yorkie', ap: 'm', bp: 'orkie', clue: 'A Maltese-Yorkie mix' },
  { w: 'shorkie', a: 'shih tzu', b: 'yorkie', ap: 'sh', bp: 'orkie', clue: 'A Shih Tzu-Yorkie mix' },
  { w: 'puggle', a: 'pug', b: 'beagle', ap: 'pug', bp: 'gle', clue: 'A pug-beagle mix' },
  { w: 'schnoodle', a: 'schnauzer', b: 'poodle', ap: 'schn', bp: 'oodle', clue: 'A schnauzer-poodle mix' },
  { w: 'brinner', a: 'breakfast', b: 'dinner', ap: 'br', bp: 'inner', clue: 'Breakfast served for dinner' },
  { w: 'infotainment', a: 'information', b: 'entertainment', ap: 'info', bp: 'tainment', clue: 'News made entertaining' },
  { w: 'mocktail', a: 'mock', b: 'cocktail', ap: 'mock', bp: 'tail', clue: 'A cocktail with no alcohol' },
  { w: 'alcopop', a: 'alcohol', b: 'pop', ap: 'alco', bp: 'pop', clue: 'A sweet alcoholic soft drink' },
];

// Where a lent part sits inside its parent word: a prefix sits at 0, a
// suffix at the end, and the rest where they actually occur (blog's "b" in
// "web", froyo's "yo" in "yogurt"). -1 means the part is not in the word.
export function partIndex(word, part, fromEnd) {
  const w = word.toLowerCase();
  const p = part.toLowerCase();
  if (fromEnd) {
    if (w.endsWith(p)) return w.length - p.length;
    return w.lastIndexOf(p);
  }
  if (w.startsWith(p)) return 0;
  return w.indexOf(p);
}

// Pick `count` distinct blends for one game, in shuffled order.
export function pickBlends(random, count) {
  return random.shuffle(BLENDS).slice(0, count);
}
