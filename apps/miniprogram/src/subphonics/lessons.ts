// 每站三个包裹，一段居民问答。录音脚本与游戏共用同一份教材。
export const ipa: Record<string, string> = {
  a: 'æ', b: 'b', c: 'k', d: 'd', e: 'ɛ', f: 'f', g: 'ɡ', h: 'h', i: 'ɪ', j: 'dʒ',
  k: 'k', l: 'l', m: 'm', n: 'n', o: 'ɑ', p: 'p', q: 'kw', r: 'ɹ', s: 's', t: 't',
  u: 'ʌ', v: 'v', w: 'w', x: 'ks', y: 'j', z: 'z', sh: 'ʃ', ch: 'tʃ', th: 'θ', ng: 'ŋ',
  ay: 'eɪ', eye: 'aɪ', oh: 'oʊ', ee: 'iː', oo: 'uː', shortoo: 'ʊ',
  ar: 'ɑɹ', or: 'ɔɹ', ir: 'ɝ', air: 'ɛɹ', ow: 'aʊ', oy: 'ɔɪ',
  // 主线单词才用到的音，录在单词包里。
  dh: 'ð', aw: 'ɔ', uh: 'ə', eer: 'ɪɹ', yoo: 'juː', wuh: 'wʌ',
}

function word(zh: string, spelling: string) {
  // 多字母共用一个音；末尾 : 表示不发音，不给孩子播放字母名。
  const parts = spelling.split(' ').map(part => {
    const [letters, sound = letters] = part.split(':')
    return { letters, sound }
  })
  return { zh, parts, text: parts.map(p => p.letters).join('') }
}
export type Word = ReturnType<typeof word>
function station(zh: string, en: string, host: string, rule: string, tip: string, words: Word[],
  ask: string, askZh: string, reply: string, replyZh: string) {
  return { zh, en, host, rule, tip, words, ask, askZh, reply, replyZh }
}

export const stops = [
  station('猫咪邮局', 'Cat Post', 'Pip', '嘴巴张大，听中间短短的 a。换个开头，cat 就变成 hat。',
    'Open wide for short a. Change the first sound in cat to make hat.',
    [word('小猫', 'c a t'), word('地图', 'm a p'), word('帽子', 'h a t')],
    'Who has my hat?', '谁拿了我的帽子？', 'The cat has it.', '小猫拿着呢。'),
  station('木屋旅店', 'Oak Inn', 'Mia', '短 e 的嘴巴比短 a 张得小。听 pen 和 bed，再和 bag 比一比。',
    'Open less for short e. Compare pen and bed with bag.',
    [word('钢笔', 'p e n'), word('床', 'b e d'), word('包', 'b a g')],
    'Where is my bag?', '我的包在哪儿？', 'On the bed.', '在床上。'),
  station('裁缝铺', 'Pin Shop', 'Kit', '短 i 轻快，不要拖长。听 pig 和 pin 的尾音有什么不同。',
    'Keep short i quick. Listen for the different endings of pig and pin.',
    [word('小猪', 'p i g'), word('图钉', 'p i n'), word('拉链', 'z i p')],
    'What can you see?', '你能看见什么？', 'I see a pig.', '我看见一只小猪。'),
  station('森林驿站', 'Fox Lodge', 'Finn', '美式短 o 张口发音。fox 和 box 末尾的 x 要读出 k 和 s 两个音。',
    'Open wide for short o. Listen for both k and s in the final x.',
    [word('狐狸', 'f o x'), word('锅', 'p o t'), word('箱子', 'b o x')],
    'Where is the fox?', '狐狸在哪里？', 'In the box.', '在箱子里。'),
  station('阳光厨房', 'Sun Café', 'May', 'sun 和 cup 里的 u 短而放松。jam 里的 a 要把嘴张得更大。',
    'Relax for short u in sun and cup. Open wider for a in jam.',
    [word('太阳', 's u n'), word('杯子', 'c u p'), word('果酱', 'j a m')],
    'What would you like?', '你想要什么？', 'Some jam, please.', '请给我一些果酱。'),
  station('山谷车站', 'Valley Stop', 'Jo', '听 y 和 v 的开头。queen 里 qu 连着读 /kw/，ee 一起读长音。',
    'Listen for y and v. In queen, qu says /kw/ and ee makes a long sound.',
    [word('牦牛', 'y a k'), word('面包车', 'v a n'), word('女王', 'qu:q ee n')],
    'Who is in the van?', '谁在车里？', 'The queen is inside.', '女王在里面。'),
  station('贝壳港', 'Shell Bay', 'Sam', 'sh 是一个音，像在请大家安静。sock 里只有 s，尾巴 ck 合读 /k/。',
    'Sh is one quiet sound. Sock starts with s and ends with ck for /k/.',
    [word('鱼', 'f i sh'), word('船', 'sh i p'), word('袜子', 's o ck:k')],
    'Where is the fish?', '鱼在哪里？', 'By the ship.', '在船旁边。'),
  station('小鸡农场', 'Chick Farm', 'Lou', 'ch 要先挡住气流再放开。bath 的 th 舌尖轻碰上牙，ring 的 ng 从鼻子出声。',
    'Release a puff for ch. Touch your upper teeth with your tongue for th. Hum through your nose for ng.',
    [word('小鸡', 'ch i ck:k'), word('泡澡', 'b a th'), word('戒指', 'r i ng')],
    'What does the chick need?', '小鸡需要什么？', 'It needs a bath.', '它需要洗个澡。'),
  station('青蛙营地', 'Frog Camp', 'Max', '相邻的辅音也能各发各的音。连读 fr、fl 和 lk，中间不添元音。',
    'Keep both sounds in fr, fl and lk. Slide between them without adding a vowel.',
    [word('青蛙', 'f r o g'), word('旗子', 'f l a g'), word('牛奶', 'm i l k')],
    'Where is the frog?', '青蛙在哪里？', 'Under the flag.', '在旗子下面。'),
  station('风筝坡', 'Kite Hill', 'Ana', '词尾 e 不出声，却让前面的 a 或 i 读字母名。试试遮住 kite 的 e：kit！',
    'Silent e lets a or i say its name. Cover the e in kite to get kit!',
    [word('蛋糕', 'c a:ay k e:'), word('风筝', 'k i:eye t e:'), word('自行车', 'b i:eye k e:')],
    'What can you fly?', '你能放飞什么？', 'I can fly a kite.', '我会放风筝。'),
  station('树屋车行', 'Tree Garage', 'Ben', 'bone 的 o 也被词尾 e 变成长音。tree 和 wheel 里的 ee 一起读 /iː/。',
    'Silent e gives bone a long o. Both tree and wheel have ee for /iː/.',
    [word('骨头', 'b o:oh n e:'), word('树', 't r ee'), word('车轮', 'wh:w ee l')],
    'Where is the wheel?', '车轮在哪儿？', 'Behind the tree.', '在树后面。'),
  station('雨滴码头', 'Rain Dock', 'Ivy', 'boat 的 oa 和 bone 的 o 发音一样。rain 的 ai 像 cake 的 a。desk 还是短 e。',
    'Oa in boat sounds like o in bone. Ai in rain sounds like a in cake. Desk has short e.',
    [word('小船', 'b oa:oh t'), word('雨', 'r ai:ay n'), word('书桌', 'd e s k')],
    'What is in the rain?', '什么在雨里？', 'A little boat.', '一条小船。'),
  station('月光书屋', 'Moon Books', 'Bea', '同样是 oo，moon 和 spoon 读得长，book 读得短，嘴唇也更放松。',
    'Same letters, different sounds! Hold oo in moon and spoon. Keep it short and relaxed in book.',
    [word('月亮', 'm oo n'), word('勺子', 's p oo n'), word('书', 'b oo:shortoo k')],
    'What is this book about?', '这本书讲什么？', 'It is about the moon.', '它讲的是月亮。'),
  station('星星餐厅', 'Star Diner', 'Rio', '元音遇到 r 会变音。听 ar、or、ir，舌头向后收，不要颤舌。',
    'R changes the vowel before it. Pull your tongue back gently for ar, or and ir.',
    [word('星星', 's t ar'), word('叉子', 'f or k'), word('小鸟', 'b ir d')],
    'What can the bird see?', '小鸟能看见什么？', 'It sees a star.', '它看见一颗星星。'),
  station('云朵牧场', 'Cloud Ranch', 'Ray', 'cow 的 ow 和 cloud 的 ou 都从张嘴滑到圆唇。chair 的 air 末尾带 r 音。',
    'Slide from open to rounded lips for ow and ou. Listen for r at the end of chair.',
    [word('奶牛', 'c ow'), word('云朵', 'c l ou:ow d'), word('椅子', 'ch air')],
    'What is above the cow?', '奶牛上面有什么？', 'A white cloud.', '一朵白云。'),
  station('彩灯集市', 'Light Fair', 'Lily', 'coin 的 oi 和 toy 的 oy 同音。最后再找找 sheep 里藏着的两组搭档。',
    'Oi and oy sound alike. Can you spot both letter teams in sheep?',
    [word('硬币', 'c oi:oy n'), word('玩具', 't oy'), word('绵羊', 'sh ee p')],
    'What did you buy?', '你买了什么？', 'I bought a toy sheep.', '我买了一只玩具羊。'),
]

export const greetings = ['Find my three stamps!', 'Can you spell these words?', 'Bring them to the gate!', 'Special delivery!']
export const sights = {
  'post office': '邮局', shop: '商店', clinic: '诊所', gate: '大门',
  bridge: '小桥', river: '小河', tree: '树', fence: '篱笆',
}
export const tokens = (line: string) => line.replace(/[.,!?]/g, '').split(' ')
export const wordKey = (text: string) => text.toLowerCase()
export function voiceKeys() {
  const keys = new Set([...greetings, ...Object.keys(sights)])
  for (const stop of stops) {
    keys.add(stop.ask)
    keys.add(stop.reply)
    tokens(stop.reply).forEach(token => keys.add(wordKey(token)))
    for (const item of stop.words) {
      keys.add(item.text)
      for (const { sound } of item.parts) if (sound) keys.add(`/${sound}`)
    }
  }
  return [...keys]
}
