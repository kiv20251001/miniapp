import { unitWords, type Unit } from './books'

// 每一单元一段原创情景对话。人物、台词和画面都是原创的，不搬课本角色或原文。
export type TalkTurn = { who: string; whoZh: string; en: string; zh: string }
export type UnitTalk = { host: string; hostZh: string; pal: string; palZh: string; turns: TalkTurn[]; reply: string; replyZh: string }

const names: Record<string, string> = { Bo: '小波', Nan: '楠楠', Rui: '瑞瑞', Lan: '兰兰', Duo: '多多', May: '阿美', Kit: '小奇', Lou: '小楼' }

type Seed = { host: string; pal: string; lines: string[]; zh: string[]; reply: string; replyZh: string }
const seeds: Record<string, Seed> = {
  '交朋友': { host: 'Bo', pal: 'Nan', lines: ['Hello! I am new in class.', 'Hi! I am Nan. Let us be friends.', 'Nice to meet you. Here is my hand.', 'Nice to meet you too. Welcome!'], zh: ['你好！我是班里的新同学。', '嗨！我是楠楠。我们做朋友吧。', '很高兴认识你。这是我的手。', '我也很高兴认识你。欢迎！'], reply: 'Hi! Let us be friends.', replyZh: '嗨！我们做朋友吧。' },
  '不一样的家': { host: 'Nan', pal: 'Bo', lines: ['This is my mom and my dad.', 'Who is she?', 'She is my grandma. He is my grandpa.', 'I have a sister and a brother too.'], zh: ['这是我妈妈和我爸爸。', '她是谁？', '她是我奶奶。他是我爷爷。', '我还有姐妹和兄弟。'], reply: 'This is my mom and my dad.', replyZh: '这是我妈妈和我爸爸。' },
  '动物朋友': { host: 'Rui', pal: 'Lan', lines: ['Look! A cat and a dog are here.', 'I see a bird and a duck.', 'The panda is my favourite.', 'The fox is by the tree.'], zh: ['看！这里有一只猫和一只狗。', '我看见一只鸟和一只鸭子。', '熊猫是我最喜欢的。', '狐狸在树旁边。'], reply: 'I see a cat and a dog.', replyZh: '我看见一只猫和一只狗。' },
  '身边的植物': { host: 'Lan', pal: 'Rui', lines: ['This tree has a green leaf.', 'Look at the seed and the flower.', 'Plants need water.', 'I like the apple on the tree.'], zh: ['这棵树有一片绿叶。', '看这颗种子和这朵花。', '植物需要水。', '我喜欢树上的苹果。'], reply: 'Plants need water.', replyZh: '植物需要水。' },
  '彩色世界': { host: 'Duo', pal: 'Bo', lines: ['I see red, blue and green.', 'Yellow and orange are bright.', 'Pink is on my bag.', 'The world is colourful!'], zh: ['我看见红色、蓝色和绿色。', '黄色和橙色很亮。', '粉色在我的包上。', '世界是彩色的！'], reply: 'I see red and blue.', replyZh: '我看见红色和蓝色。' },
  '有用的数字': { host: 'Bo', pal: 'Duo', lines: ['I have one bag and two pens.', 'Can you count to six?', 'Three, four, five, six!', 'Numbers help us every day.'], zh: ['我有一个包和两支钢笔。', '你能数到六吗？', '三、四、五、六！', '数字每天都帮我们。'], reply: 'I have one bag.', replyZh: '我有一个包。' },
  '复习 做好客人': { host: 'Bo', pal: 'Nan', lines: ['Welcome! Please come in.', 'Thank you. This cake is for you.', 'Would you like tea or an apple?', 'Yes, please. You are a good friend.'], zh: ['欢迎！请进。', '谢谢。这个蛋糕给你。', '你想喝茶还是吃苹果？', '好的，谢谢。你是好朋友。'], reply: 'Thank you. This cake is for you.', replyZh: '谢谢。这个蛋糕给你。' },
  '认识新朋友': { host: 'Bo', pal: 'Kit', lines: ['Hi! What is your name?', 'My name is Kit. I am new here.', 'Nice to meet you. Can I help?', 'Yes. Let us walk to class together.'], zh: ['嗨！你叫什么名字？', '我叫小奇。我是新来的。', '很高兴认识你。我能帮忙吗？', '可以。我们一起走进教室吧。'], reply: 'My name is Kit.', replyZh: '我叫小奇。' },
  '我的言行': { host: 'Nan', pal: 'Bo', lines: ['Are you sad today?', 'A little. Please share with me.', 'Here, I can help. Please smile.', 'Thank you. I feel glad now. Let us rest.'], zh: ['你今天难过吗？', '有一点。请和我分享。', '给你，我能帮忙。请笑一笑。', '谢谢。我现在高兴了。我们休息一下。'], reply: 'Please smile. I can help.', replyZh: '请笑一笑。我能帮忙。' },
  '学习工具和感官': { host: 'Lou', pal: 'Bo', lines: ['I use my eyes to read this book.', 'I use my ears to listen.', 'Please pass the pen and the ruler.', 'My bag is ready for school.'], zh: ['我用眼睛读这本书。', '我用耳朵来听。', '请把钢笔和尺子递给我。', '我的书包准备好上学了。'], reply: 'I use my eyes to read.', replyZh: '我用眼睛来读。' },
  '健康食物': { host: 'May', pal: 'Nan', lines: ['Do you want rice or bread?', 'I want rice and an egg.', 'Milk and juice are good too.', 'An apple is healthy. Let us eat.'], zh: ['你想要米饭还是面包？', '我想要米饭和一个鸡蛋。', '牛奶和果汁也很好。', '苹果很健康。我们吃吧。'], reply: 'I want rice and an egg.', replyZh: '我想要米饭和一个鸡蛋。' },
  '旧物新用': { host: 'Kit', pal: 'Lou', lines: ['This old box can be a toy house.', 'I can put a doll and a book in it.', 'The bag can hold cards.', 'Old things can be useful again.'], zh: ['这个旧盒子可以当玩具屋。', '我可以把娃娃和书放进去。', '这个包可以装卡片。', '旧东西还能再用。'], reply: 'Old things can be useful again.', replyZh: '旧东西还能再用。' },
  '生活中的数字': { host: 'Bo', pal: 'Kit', lines: ['How many coins do you have?', 'I have six. You have seven.', 'Eight, nine and ten are on the card.', 'Numbers are all around us.'], zh: ['你有几枚硬币？', '我有六枚。你有七枚。', '八、九和十在卡片上。', '数字就在我们身边。'], reply: 'I have six coins.', replyZh: '我有六枚硬币。' },
  '复习 校园义卖': { host: 'Kit', pal: 'Bo', lines: ['Welcome to our school fair!', 'I want a cake and a toy.', 'This ball and this flag are for sale.', 'Thank you, friend. See you at the shop.'], zh: ['欢迎来到校园义卖！', '我想要一个蛋糕和一个玩具。', '这个球和这面旗在卖。', '谢谢你，朋友。商店见。'], reply: 'I want a cake and a toy.', replyZh: '我想要一个蛋糕和一个玩具。' },
  '在家帮忙': { host: 'Lou', pal: 'Nan', lines: ['Can you help at home?', 'Yes. I can wash and sweep.', 'I can cook. Please keep it clean.', 'Thank you. We help together.'], zh: ['你能在家帮忙吗？', '能。我会洗，也会扫。', '我会做饭。请保持干净。', '谢谢。我们一起帮忙。'], reply: 'I can wash and sweep.', replyZh: '我会洗，也会扫。' },
  '我的朋友': { host: 'Bo', pal: 'Nan', lines: ['This is my friend Nan.', 'She has a kind smile.', 'We share and help each other.', 'A good friend knows my name.'], zh: ['这是我的朋友楠楠。', '她笑起来很友善。', '我们互相分享，互相帮助。', '好朋友知道我的名字。'], reply: 'This is my friend Nan.', replyZh: '这是我的朋友楠楠。' },
  '我们住的地方': { host: 'Rui', pal: 'Bo', lines: ['My home is near the school.', 'The park and the shop are close.', 'Our city has a long river.', 'I like the place we live in.'], zh: ['我家在学校附近。', '公园和商店都很近。', '我们的城市有一条长河。', '我喜欢我们住的地方。'], reply: 'My home is near the school.', replyZh: '我家在学校附近。' },
  '社区里帮忙': { host: 'Lan', pal: 'Duo', lines: ['Can you help in the community?', 'Yes. Please wait in line.', 'The bus and the car must be safe.', 'The police can help us too.'], zh: ['你能在社区里帮忙吗？', '能。请排队等候。', '公交车和小汽车都要注意安全。', '警察也能帮助我们。'], reply: 'Yes. I can help.', replyZh: '可以。我能帮忙。' },
  '天气和我们': { host: 'Duo', pal: 'Lan', lines: ['How is the weather today?', 'It is sunny, but wind is coming.', 'Rain and snow can come later.', 'If it is hot or cold, we get ready.'], zh: ['今天天气怎么样？', '现在是晴天，可是要起风了。', '稍后可能会下雨或下雪。', '天气热或冷，我们都要准备好。'], reply: 'It is sunny today.', replyZh: '今天是晴天。' },
  '跟着季节变': { host: 'Nan', pal: 'Duo', lines: ['Spring and summer feel warm.', 'Autumn leaves come down.', 'Winter is cold. Please wear a coat.', 'We change with the seasons.'], zh: ['春天和夏天感觉暖和。', '秋天的叶子落下来。', '冬天很冷。请穿上外套。', '我们跟着季节变化。'], reply: 'Winter is cold.', replyZh: '冬天很冷。' },
  '复习 一起帮忙': { host: 'Lan', pal: 'Lou', lines: ['Can we help at home and in the park?', 'Yes. I can cook and clean.', 'A friend can help too.', 'Helping together feels good.'], zh: ['我们能在家里和公园帮忙吗？', '能。我会做饭，也会打扫。', '朋友也可以帮忙。', '一起帮忙感觉很好。'], reply: 'I can cook and clean.', replyZh: '我会做饭，也会打扫。' },
  '班级规则': { host: 'Bo', pal: 'Lan', lines: ['Please wait in line.', 'Be quiet and listen.', 'Raise your hand and take turns.', 'These are our class rules.'], zh: ['请排队。', '保持安静，认真听。', '举手，并且轮流来。', '这些是我们的班级规则。'], reply: 'Please wait in line.', replyZh: '请排队。' },
  '家庭规则': { host: 'Lou', pal: 'Nan', lines: ['What are your home rules?', 'I help and keep my room clean.', 'I sleep early on school nights.', 'Rules help our family.'], zh: ['你家有什么规则？', '我帮忙，并且保持房间干净。', '上学前一天晚上我早睡。', '规则帮助我们一家人。'], reply: 'I help at home.', replyZh: '我在家帮忙。' },
  '上学时间': { host: 'Rui', pal: 'Bo', lines: ['Look at the clock. It is morning.', 'Do not be late for school.', 'The bus comes early.', 'Let us go now.'], zh: ['看时钟。现在是早上。', '上学不要迟到。', '公交车来得早。', '我们现在走吧。'], reply: 'Do not be late for school.', replyZh: '上学不要迟到。' },
  '去购物': { host: 'Kit', pal: 'May', lines: ['Welcome to the shop.', 'I want to buy a bag.', 'The price is cheap today.', 'Please pay here. Thank you!'], zh: ['欢迎光临商店。', '我想买一个包。', '今天价格便宜。', '请在这里付钱。谢谢！'], reply: 'I want to buy a bag.', replyZh: '我想买一个包。' },
  '农场和我们': { host: 'Lou', pal: 'Rui', lines: ['Welcome to the barn.', 'I see a cow, a pig and a hen.', 'The farmer grows corn.', 'Farms give us food.'], zh: ['欢迎来到谷仓。', '我看见一头牛、一头猪和一只母鸡。', '农夫种植玉米。', '农场给我们食物。'], reply: 'I see a cow in the barn.', replyZh: '我看见谷仓里有一头牛。' },
  '从农场到餐桌': { host: 'May', pal: 'Lou', lines: ['The rice, egg and milk come from farms.', 'Bread is on the plate.', 'Please use the fork.', 'Farm food is on our table.'], zh: ['米饭、鸡蛋和牛奶来自农场。', '面包在盘子上。', '请用叉子。', '农场的食物到了我们桌上。'], reply: 'Farm food is on our table.', replyZh: '农场的食物到了我们桌上。' },
  '复习 周末好计划': { host: 'Bo', pal: 'Nan', lines: ['What is your weekend plan?', 'I will see a friend in the park.', 'We can share a cake and rest.', 'That is a great plan!'], zh: ['你的周末计划是什么？', '我要在公园见一个朋友。', '我们可以分享蛋糕，然后休息。', '这是个很棒的计划！'], reply: 'I will see a friend in the park.', replyZh: '我要在公园见一个朋友。' },
  '不一样的朋友': { host: 'Bo', pal: 'Rui', lines: ['My friend is tall. I am short.', 'That is OK. We are different.', 'A kind smile can help.', 'We share and stay friends.'], zh: ['我的朋友个子高。我个子矮。', '没关系。我们不一样。', '友善的微笑能帮忙。', '我们分享，并且一直做朋友。'], reply: 'We are different friends.', replyZh: '我们是不一样的朋友。' },
  '我的心情': { host: 'Nan', pal: 'Lan', lines: ['Are you glad or sad?', 'I am tired and hungry.', 'I am sorry. Please rest.', 'Thank you. I feel happy now.'], zh: ['你是高兴还是难过？', '我又累又饿。', '对不起。请休息一下。', '谢谢。我现在觉得快乐。'], reply: 'I feel happy now.', replyZh: '我现在觉得快乐。' },
  '工作和玩耍': { host: 'Duo', pal: 'Bo', lines: ['First we work, then we play.', 'Can we play a game with the team?', 'Yes. After the ball game, we rest.', 'Work and play both matter.'], zh: ['我们先干活，再玩耍。', '我们能和队伍一起玩游戏吗？', '能。球赛之后我们休息。', '工作和玩耍都很重要。'], reply: 'First we work, then we play.', replyZh: '我们先干活，再玩耍。' },
  '健康习惯': { host: 'Lan', pal: 'May', lines: ['Healthy habits help us.', 'Sleep well, eat well, drink water.', 'Wash your hands and do sport.', 'I can keep these habits.'], zh: ['健康习惯帮助我们。', '睡好，吃好，喝水。', '洗手，并且做运动。', '我能保持这些习惯。'], reply: 'I can keep healthy habits.', replyZh: '我能保持健康习惯。' },
  '我们吃的食物': { host: 'May', pal: 'Nan', lines: ['What food do you eat?', 'Rice, noodles and vegetables.', 'Fruit, milk and eggs too.', 'Good food helps us grow.'], zh: ['你吃什么食物？', '米饭、面条和蔬菜。', '还有水果、牛奶和鸡蛋。', '好食物帮助我们成长。'], reply: 'I eat rice and vegetables.', replyZh: '我吃米饭和蔬菜。' },
  '自然和我们': { host: 'Rui', pal: 'Lan', lines: ['A bird is by the cave.', 'Look at the hill, the river and the flower.', 'The tree is part of the earth.', 'Nature and us live together.'], zh: ['一只鸟在山洞旁边。', '看小山、河流和花。', '树是地球的一部分。', '自然和我们一起生活。'], reply: 'Nature and us live together.', replyZh: '自然和我们一起生活。' },
  '复习 新年派对': { host: 'May', pal: 'Bo', lines: ['Welcome to our New Year party!', 'Here is a gift and a card.', 'Let us share the cake with friends.', 'Happy New Year!'], zh: ['欢迎来到新年派对！', '这是礼物和卡片。', '我们和朋友一起分享蛋糕吧。', '新年快乐！'], reply: 'Happy New Year!', replyZh: '新年快乐！' },
  '我的一天': { host: 'Rui', pal: 'Nan', lines: ['What do you do in the morning?', 'I go to school and eat.', 'After school I play.', 'At night I sleep.'], zh: ['你早上做什么？', '我去上学，并且吃饭。', '放学后我玩耍。', '晚上我睡觉。'], reply: 'At night I sleep.', replyZh: '晚上我睡觉。' },
  '我最喜欢的季节': { host: 'Nan', pal: 'Lan', lines: ['Which season do you like?', 'I like spring. Flowers come out.', 'I like winter. I can see snow.', 'Summer and autumn are nice too.'], zh: ['你喜欢哪个季节？', '我喜欢春天。花开了。', '我喜欢冬天。我能看见雪。', '夏天和秋天也很好。'], reply: 'I like spring.', replyZh: '我喜欢春天。' },
  '我的校历': { host: 'Bo', pal: 'Rui', lines: ['Look at the school calendar.', 'Monday we have a test.', 'Friday is a holiday.', 'I mark the days on my calendar.'], zh: ['看学校日历。', '星期一我们有测验。', '星期五是假期。', '我在日历上标出这些日子。'], reply: 'Friday is a holiday.', replyZh: '星期五是假期。' },
  '艺术展在什么时候': { host: 'Bo', pal: 'Duo', lines: ['When is the art show?', 'It is on Friday at school.', 'Do we need a ticket?', 'Yes. Let us go together.'], zh: ['艺术展在什么时候？', '星期五在学校。', '我们需要票吗？', '需要。我们一起去吧。'], reply: 'It is on Friday.', replyZh: '在星期五。' },
  '这是谁的狗': { host: 'Rui', pal: 'Bo', lines: ['Whose dog is this?', 'It is not mine.', 'Is it yours?', 'No. It is my friend in the park.'], zh: ['这是谁的狗？', '不是我的。', '是你的吗？', '不是。是我公园里那个朋友的。'], reply: 'It is not mine.', replyZh: '不是我的。' },
  '请安静': { host: 'Bo', pal: 'Lan', lines: ['This is the library. Please be quiet.', 'I will listen and speak quietly.', 'That is the rule.', 'Thank you. Please come in.'], zh: ['这里是图书馆。请安静。', '我会听，并且小声说话。', '这是规则。', '谢谢。请进。'], reply: 'Please be quiet.', replyZh: '请安静。' },
  '奇妙的地方': { host: 'Bo', pal: 'Rui', lines: ['Where do you want to go?', 'I want to see a city by the lake.', 'The hill and the museum look amazing.', 'Let us take a map and go.'], zh: ['你想去哪里？', '我想看湖边的城市。', '小山和博物馆看起来很奇妙。', '我们带上地图出发吧。'], reply: 'I want to see the museum.', replyZh: '我想看博物馆。' },
  '聚在一起': { host: 'May', pal: 'Bo', lines: ['Let us get together!', 'I have a gift and a card.', 'Friends can share the cake.', 'A party is happy when we meet.'], zh: ['我们聚在一起吧！', '我有礼物和卡片。', '朋友们可以分享蛋糕。', '见面时，派对就很快乐。'], reply: 'Let us get together!', replyZh: '我们聚在一起吧！' },
  '健康生活': { host: 'Lan', pal: 'May', lines: ['How can we live a healthy life?', 'Do sport, sleep well, eat good food.', 'If you feel ill, see a doctor.', 'Then rest. You will feel better.'], zh: ['我们怎样过健康生活？', '做运动，睡好，吃好食物。', '如果觉得不舒服，去看医生。', '然后休息。你会感觉好些。'], reply: 'Do sport and sleep well.', replyZh: '做运动，并且睡好。' },
  '好好用钱': { host: 'Kit', pal: 'Bo', lines: ['How do you use money?', 'I save coins in a bank.', 'I look at the price before I buy.', 'Using money well is a good habit.'], zh: ['你怎么用钱？', '我把硬币存在银行。', '买之前我先看价格。', '好好用钱是好习惯。'], reply: 'I save coins in a bank.', replyZh: '我把硬币存在银行。' },
  '探索太空': { host: 'Nan', pal: 'Rui', lines: ['Look up! The moon and a star are out.', 'A rocket can go to space.', 'An astronaut visits a planet.', 'Space is amazing.'], zh: ['抬头看！月亮和一颗星星出来了。', '火箭可以去太空。', '宇航员去拜访一颗行星。', '太空真奇妙。'], reply: 'A rocket can go to space.', replyZh: '火箭可以去太空。' },
  '能源 自然和我们': { host: 'Duo', pal: 'Lan', lines: ['The mill uses sun, wind and water.', 'This energy can help the earth.', 'Please save energy at home.', 'Nature and us need each other.'], zh: ['风车用上太阳、风和水。', '这些能源能帮助地球。', '请在家节约能源。', '自然和我们彼此需要。'], reply: 'Please save energy at home.', replyZh: '请在家节约能源。' },
  '复习 在博物馆学习': { host: 'Bo', pal: 'Rui', lines: ['Welcome to the museum.', 'Look, read and listen to the story.', 'The map shows where to go.', 'We can learn a lot here.'], zh: ['欢迎来到博物馆。', '看一看，读一读，听听故事。', '地图告诉我们往哪里走。', '我们能在这里学到很多。'], reply: 'We can learn a lot here.', replyZh: '我们能在这里学到很多。' },
  '你有多高': { host: 'Lan', pal: 'Bo', lines: ['How tall are you?', 'I am tall. My friend is short.', 'Let us look at the height chart.', 'Big, small or long, we are all growing.'], zh: ['你有多高？', '我个子高。我的朋友个子矮。', '我们看看身高尺。', '大、小或长，我们都在长高。'], reply: 'I am tall.', replyZh: '我个子高。' },
  '上周末': { host: 'Bo', pal: 'Nan', lines: ['What did you do last weekend?', 'Yesterday I went to the park.', 'I played a game with a friend.', 'Then we had a rest. It was fun.'], zh: ['上周末你做了什么？', '昨天我去了公园。', '我和朋友玩了游戏。', '然后我们休息了。很好玩。'], reply: 'Yesterday I went to the park.', replyZh: '昨天我去了公园。' },
  '你去了哪里': { host: 'Rui', pal: 'Bo', lines: ['Where did you go?', 'I went to the beach by the lake.', 'Did you see the hill and the city?', 'Yes. I took a map. It was a good trip.'], zh: ['你去了哪里？', '我去了湖边的海滩。', '你看见小山和城市了吗？', '看见了。我带了地图。这是一次很好的旅行。'], reply: 'I went to the beach.', replyZh: '我去了海滩。' },
  '遵守规则': { host: 'Bo', pal: 'Lan', lines: ['Please follow the school rules.', 'Wait in line and be quiet.', 'Listen, and say please.', 'Good rules help our class.'], zh: ['请遵守学校规则。', '排队，并且保持安静。', '认真听，并且说请。', '好规则帮助我们班。'], reply: 'Please follow the school rules.', replyZh: '请遵守学校规则。' },
  '我们的社区': { host: 'Lan', pal: 'Rui', lines: ['Welcome to our community.', 'The shop, school and park are here.', 'The hospital is in the city too.', 'I like our community.'], zh: ['欢迎来到我们的社区。', '商店、学校和公园都在这里。', '医院也在这座城市里。', '我喜欢我们的社区。'], reply: 'Welcome to our community.', replyZh: '欢迎来到我们的社区。' },
  '不同季节的生活': { host: 'Nan', pal: 'Duo', lines: ['Life changes in different seasons.', 'Spring and summer feel warm.', 'Autumn has a holiday. Winter has snow.', 'We live with the seasons.'], zh: ['不同季节的生活会变化。', '春天和夏天感觉暖和。', '秋天有假期。冬天有雪。', '我们跟着季节生活。'], reply: 'We live with the seasons.', replyZh: '我们跟着季节生活。' },
  '我的家乡': { host: 'Rui', pal: 'Bo', lines: ['This is my hometown by the beach.', 'The city has a hill and a river.', 'The park and the lake are near.', 'I like my hometown.'], zh: ['这是我海边的家乡。', '城市里有小山和河流。', '公园和湖都很近。', '我喜欢我的家乡。'], reply: 'I like my hometown.', replyZh: '我喜欢我的家乡。' },
  '四处旅行': { host: 'Bo', pal: 'Rui', lines: ['How can we travel around?', 'We can go by bus or by bike.', 'Sometimes we walk. Take a map.', 'A city trip is fun.'], zh: ['我们怎样四处旅行？', '我们可以坐公交或骑自行车。', '有时我们走路。带上地图。', '城市旅行很有趣。'], reply: 'We can go by bus or by bike.', replyZh: '我们可以坐公交或骑自行车。' },
  '制定旅行计划': { host: 'Bo', pal: 'Nan', lines: ['What is your travel plan?', 'I want a trip. Here is my map.', 'We can stay at a hotel and take a photo.', 'A good plan makes a happy trip.'], zh: ['你的旅行计划是什么？', '我想去旅行。这是我的地图。', '我们可以住酒店，并且拍照。', '好计划让旅行快乐。'], reply: 'I want a trip.', replyZh: '我想去旅行。' },
  '复习 在中国旅行': { host: 'Rui', pal: 'Bo', lines: ['Let us review a trip in China.', 'The map shows a city, a hill and a lake.', 'We can talk about the trip again.', 'Travelling in China is a good review.'], zh: ['我们来复习在中国的旅行。', '地图上有城市、小山和湖。', '我们可以再谈谈这次旅行。', '在中国旅行是很好的复习。'], reply: 'Let us review a trip in China.', replyZh: '我们来复习在中国的旅行。' },
  '那时和现在': { host: 'Rui', pal: 'Lou', lines: ['Then we had no phone at home.', 'Now we have a phone and a computer.', 'The old school looks different.', 'Now and then, life changes.'], zh: ['那时家里没有电话。', '现在我们有电话和电脑。', '旧学校看起来不一样了。', '那时和现在，生活在变化。'], reply: 'Now we have a computer.', replyZh: '现在我们有电脑。' },
  '复习 快乐的日子': { host: 'Bo', pal: 'Nan', lines: ['These were happy days.', 'We spent the weekend with friends.', 'We took a trip after school.', 'Home is happy too.'], zh: ['这些是快乐的日子。', '我们和朋友一起过周末。', '放学后我们去旅行。', '家里也很快乐。'], reply: 'These were happy days.', replyZh: '这些是快乐的日子。' },
  '你好新朋友': { host: 'Bo', pal: 'Nan', lines: ['Hello! Welcome, new friend.', 'Hi! My name is Nan.', 'Nice to meet you. Here is my hand.', 'Nice to meet you too. Let us smile.'], zh: ['你好！欢迎你，新朋友。', '嗨！我叫楠楠。', '很高兴认识你。这是我的手。', '我也很高兴认识你。我们笑一笑。'], reply: 'Hi! My name is Nan.', replyZh: '嗨！我叫楠楠。' },
  '身边的数字': { host: 'Bo', pal: 'Duo', lines: ['Look around. Numbers are here.', 'I see one, two and three.', 'Four, five and ten are on the door.', 'Numbers help us count.'], zh: ['看看周围。数字就在这里。', '我看见一、二和三。', '四、五和十在门上。', '数字帮助我们计数。'], reply: 'I see one and two.', replyZh: '我看见一和二。' },
  '可爱的动物': { host: 'Rui', pal: 'Lan', lines: ['These animals are lovely.', 'A cat, a dog and a bird are here.', 'The panda and the rabbit are soft.', 'The duck can swim.'], zh: ['这些动物很可爱。', '这里有一只猫、一只狗和一只鸟。', '熊猫和兔子软软的。', '鸭子会游泳。'], reply: 'These animals are lovely.', replyZh: '这些动物很可爱。' },
  '我能做很多事': { host: 'Duo', pal: 'Kit', lines: ['What can you do?', 'I can run, jump and swim.', 'I can sing, dance and draw too.', 'You can do many things!'], zh: ['你会做什么？', '我会跑、跳和游泳。', '我还会唱歌、跳舞和画画。', '你会做很多事！'], reply: 'I can run and jump.', replyZh: '我会跑，也会跳。' },
  '美丽的颜色': { host: 'Duo', pal: 'Nan', lines: ['Look at these beautiful colours.', 'Red, blue and green are here.', 'Yellow, orange and pink too.', 'Which colour do you like?'], zh: ['看这些美丽的颜色。', '这里有红色、蓝色和绿色。', '还有黄色、橙色和粉色。', '你喜欢哪种颜色？'], reply: 'I like blue.', replyZh: '我喜欢蓝色。' },
  '认识我的家人': { host: 'Nan', pal: 'Bo', lines: ['Come and meet my family.', 'This is my mom and my dad.', 'Grandma and grandpa are here.', 'My sister and brother say hello.'], zh: ['来认识我的家人。', '这是我妈妈和我爸爸。', '奶奶和爷爷也在。', '我的姐妹和兄弟向你问好。'], reply: 'Come and meet my family.', replyZh: '来认识我的家人。' },
  '把东西放整齐': { host: 'Lou', pal: 'Bo', lines: ['Please put things in order.', 'The bag, book and pen go on the desk.', 'Keep the desk clean and tidy.', 'Now the room looks good.'], zh: ['请把东西放整齐。', '包、书和钢笔放在课桌上。', '保持课桌干净整齐。', '现在房间看起来很好。'], reply: 'Please put things in order.', replyZh: '请把东西放整齐。' },
  '认识天气': { host: 'Duo', pal: 'Lan', lines: ['Let us get to know the weather.', 'Today we have sun, then rain.', 'Snow and wind can come too.', 'Hot or cold, we dress for it.'], zh: ['我们来认识天气。', '今天先出太阳，然后下雨。', '也可能下雪、刮风。', '热或冷，我们都按天气穿衣服。'], reply: 'Today we have sun.', replyZh: '今天出太阳。' },
  '我眼里的季节': { host: 'Nan', pal: 'Duo', lines: ['What do you see in each season?', 'Spring and summer feel bright.', 'Autumn has a coat of leaves.', 'Winter is quiet and cool.'], zh: ['每个季节你看见什么？', '春天和夏天感觉明亮。', '秋天像披着一层叶子。', '冬天安静又凉快。'], reply: 'I like spring and summer.', replyZh: '我喜欢春天和夏天。' },
  '认识一周': { host: 'Rui', pal: 'Bo', lines: ['How many days are in a week?', 'Monday, Tuesday and Friday are school days.', 'Saturday and Sunday are for rest.', 'A week has seven days.'], zh: ['一周有几天？', '星期一、星期二和星期五要上学。', '星期六和星期日用来休息。', '一周有七天。'], reply: 'A week has seven days.', replyZh: '一周有七天。' },
  '我最喜欢的食物': { host: 'May', pal: 'Nan', lines: ['What is your favourite food?', 'I like rice and bread.', 'Milk, juice and apples too.', 'Dumplings are my favourite!'], zh: ['你最喜欢的食物是什么？', '我喜欢米饭和面包。', '还有牛奶、果汁和苹果。', '饺子是我的最爱！'], reply: 'Dumplings are my favourite!', replyZh: '饺子是我的最爱！' },
  '分享和关心': { host: 'Nan', pal: 'Bo', lines: ['Can we share and care?', 'Yes. I can help a friend.', 'A smile shows we care.', 'Kind friends share.'], zh: ['我们能分享和关心吗？', '能。我能帮助朋友。', '微笑表示我们在关心。', '友善的朋友会分享。'], reply: 'Kind friends share.', replyZh: '友善的朋友会分享。' },
  '做好朋友': { host: 'Bo', pal: 'Kit', lines: ['How can we be good friends?', 'Know each other by name.', 'Play, share and help.', 'A good friend stays kind.'], zh: ['我们怎样做好朋友？', '记住彼此的名字。', '一起玩，分享，并且帮忙。', '好朋友一直友善。'], reply: 'We play, share and help.', replyZh: '我们一起玩，分享，并且帮忙。' },
  '做友善的人': { host: 'Lan', pal: 'Bo', lines: ['Please be a nice person.', 'Help others. Say please and thank you.', 'If you bump someone, say sorry.', 'Wait in line and be kind.'], zh: ['请做友善的人。', '帮助别人。说请和谢谢。', '如果碰到别人，说对不起。', '排队，并且友善。'], reply: 'Please say thank you.', replyZh: '请说谢谢。' },
  '好好吃饭': { host: 'May', pal: 'Lan', lines: ['Please eat well.', 'Rice, vegetables and fruit help us.', 'Milk, bread and eggs too.', 'A good meal keeps us strong.'], zh: ['请好好吃饭。', '米饭、蔬菜和水果帮助我们。', '还有牛奶、面包和鸡蛋。', '好好吃饭让我们有力气。'], reply: 'Please eat well.', replyZh: '请好好吃饭。' },
  '亲近自然': { host: 'Lan', pal: 'Rui', lines: ['Let us get close to nature.', 'Trees, flowers and birds are here.', 'The river runs by the hill.', 'A leaf falls. Nature is near.'], zh: ['我们去亲近自然。', '这里有树、花和鸟。', '河从小山旁边流过。', '一片叶子落下。自然就在身边。'], reply: 'Let us get close to nature.', replyZh: '我们去亲近自然。' },
  '在一起': { host: 'May', pal: 'Nan', lines: ['Let us be together today.', 'We have a party and gifts.', 'Family can share cake and cards.', 'Being together makes us happy.'], zh: ['今天我们在一起。', '我们有派对和礼物。', '家人可以分享蛋糕和卡片。', '在一起让我们快乐。'], reply: 'Being together makes us happy.', replyZh: '在一起让我们快乐。' },
  '我的爱好': { host: 'Duo', pal: 'Kit', lines: ['What is your hobby?', 'I like music and dance.', 'I also draw, read and do sport.', 'Hobbies make free time fun.'], zh: ['你的爱好是什么？', '我喜欢音乐和舞蹈。', '我还画画、阅读和做运动。', '爱好让空闲时间变得有趣。'], reply: 'I like music and dance.', replyZh: '我喜欢音乐和舞蹈。' },
  '注意安全': { host: 'Duo', pal: 'Lan', lines: ['Please keep safe on the road.', 'Stop at the light.', 'Use the crosswalk and wait in line.', 'Be careful. Safety comes first.'], zh: ['请在路上注意安全。', '看到灯就停下。', '走斑马线，并且排队。', '小心。安全第一。'], reply: 'Please keep safe.', replyZh: '请注意安全。' },
  '做运动': { host: 'Duo', pal: 'Bo', lines: ['Let us do sports!', 'I can run, jump and swim.', 'Football and basketball need a team.', 'Sport keeps us strong.'], zh: ['我们来做运动！', '我会跑、跳和游泳。', '足球和篮球需要队伍。', '运动让我们强壮。'], reply: 'Let us do sports!', replyZh: '我们来做运动！' },
  '庆祝特别的日子': { host: 'May', pal: 'Nan', lines: ['Today is a special day.', 'Happy birthday! Here is a gift.', 'We have a party, cake and cards.', 'Let us celebrate together.'], zh: ['今天是特别的日子。', '生日快乐！这是礼物。', '我们有派对、蛋糕和卡片。', '我们一起庆祝吧。'], reply: 'Happy birthday!', replyZh: '生日快乐！' },
  '享受快乐生活': { host: 'Bo', pal: 'Duo', lines: ['How can we enjoy a happy life?', 'Play a game with friends in the park.', 'Listen to music and rest.', 'Happy days come from small joys.'], zh: ['我们怎样享受快乐生活？', '和朋友在公园玩游戏。', '听音乐，并且休息。', '快乐的日子来自小小的开心。'], reply: 'Play a game with friends.', replyZh: '和朋友玩游戏。' },
  '欢迎来到我们社区': { host: 'Lan', pal: 'Rui', lines: ['Welcome to our community.', 'The shop, school and park are here.', 'The hospital is down the road.', 'Our neighbour can show you around.'], zh: ['欢迎来到我们社区。', '商店、学校和公园都在这里。', '医院在路的那一头。', '我们的邻居可以带你转转。'], reply: 'Welcome to our community.', replyZh: '欢迎来到我们社区。' },
  '我最喜欢的东西': { host: 'Kit', pal: 'Bo', lines: ['What is your favourite thing?', 'I like this toy and this book.', 'I also like the ball and music.', 'My hobby is playing with friends.'], zh: ['你最喜欢的东西是什么？', '我喜欢这个玩具和这本书。', '我也喜欢球和音乐。', '我的爱好是和朋友一起玩。'], reply: 'I like this toy.', replyZh: '我喜欢这个玩具。' },
  '传统节日': { host: 'May', pal: 'Nan', lines: ['Which festival do you like?', 'I like the day we eat dumplings.', 'Lanterns shine under the moon.', 'Family shares gifts at festivals.'], zh: ['你喜欢哪个节日？', '我喜欢吃饺子的那一天。', '灯笼在月亮下发光。', '节日里家人分享礼物。'], reply: 'Family shares gifts at festivals.', replyZh: '节日里家人分享礼物。' },
  '劳动的价值': { host: 'Lou', pal: 'Lan', lines: ['Why does work matter?', 'Work helps us clean and cook.', 'Farm work and volunteer work help others.', 'Every job has value.'], zh: ['劳动为什么重要？', '劳动帮我们打扫和做饭。', '农场劳动和志愿劳动帮助别人。', '每一种劳动都有价值。'], reply: 'Every job has value.', replyZh: '每一种劳动都有价值。' },
  '游中国': { host: 'Bo', pal: 'Rui', lines: ['Let us travel around China.', 'Beijing has a famous wall and palace.', 'We can see pandas too.', 'Take a map. The trip starts now.'], zh: ['我们去游中国。', '北京有著名的城墙和宫殿。', '我们还能看见熊猫。', '带上地图。旅行现在开始。'], reply: 'Let us travel around China.', replyZh: '我们去游中国。' },
  '我们的世界': { host: 'Rui', pal: 'Lan', lines: ['This is our world.', 'The earth has rivers, hills and forests.', 'The sea is wide and blue.', 'Let us care for our world.'], zh: ['这是我们的世界。', '地球上有河流、小山和森林。', '大海宽阔又蓝。', '我们来爱护我们的世界。'], reply: 'Let us care for our world.', replyZh: '我们来爱护我们的世界。' },
  '世界各地的运动': { host: 'Duo', pal: 'Bo', lines: ['People play sports around the world.', 'Football, basketball and ping-pong are popular.', 'Some people swim with a team.', 'Sport brings us together.'], zh: ['世界各地的人都做运动。', '足球、篮球和乒乓球很受欢迎。', '有的人和队伍一起游泳。', '运动让我们聚在一起。'], reply: 'Sport brings us together.', replyZh: '运动让我们聚在一起。' },
  '处理问题': { host: 'Nan', pal: 'Bo', lines: ['I have a problem. Can you help?', 'Yes. Please ask, and say please.', 'If I am wrong, I say sorry.', 'A brave friend can solve it.'], zh: ['我遇到问题了。你能帮忙吗？', '能。请提问，并且说请。', '如果我错了，我会说对不起。', '勇敢的朋友能解决它。'], reply: 'Can you help?', replyZh: '你能帮忙吗？' },
  '奇妙的植物': { host: 'Lan', pal: 'Rui', lines: ['Plants are amazing.', 'A tree has a leaf, seed and root.', 'Flowers need water.', 'Let us watch them grow.'], zh: ['植物很奇妙。', '树有叶子、种子和根。', '花需要水。', '我们看着它们长大。'], reply: 'Plants are amazing.', replyZh: '植物很奇妙。' },
  '植物和我们': { host: 'Lan', pal: 'May', lines: ['Plants help us every day.', 'Apples, rice and vegetables come from plants.', 'Flowers and trees make places nice.', 'We need plants, and plants need care.'], zh: ['植物每天都帮助我们。', '苹果、米饭和蔬菜来自植物。', '花和树让地方变好看。', '我们需要植物，植物也需要照顾。'], reply: 'Plants help us every day.', replyZh: '植物每天都帮助我们。' },
  '不同的购物方式': { host: 'Kit', pal: 'May', lines: ['How can we shop?', 'We can buy in a shop and pay there.', 'We can also shop online.', 'Look at the price, then take the bag.'], zh: ['我们可以怎样购物？', '我们可以在商店买，并且在那里付钱。', '我们也可以在网上买。', '先看价格，再拿上包。'], reply: 'We can shop online.', replyZh: '我们可以在网上买。' },
  '梦想的工作': { host: 'Lou', pal: 'Bo', lines: ['What is your dream job?', 'I want to be a teacher or a doctor.', 'A nurse, farmer or driver helps too.', 'A scientist asks questions.'], zh: ['你梦想的工作是什么？', '我想当老师或医生。', '护士、农夫或司机也能帮忙。', '科学家会提出问题。'], reply: 'I want to be a teacher.', replyZh: '我想当老师。' },
  '欢迎来到北京': { host: 'Bo', pal: 'Rui', lines: ['Welcome to Beijing!', 'Look at the wall and the palace.', 'Pandas live here too.', 'Take a map and see the city.'], zh: ['欢迎来到北京！', '看城墙和宫殿。', '熊猫也住在这里。', '带上地图，看看这座城市。'], reply: 'Welcome to Beijing!', replyZh: '欢迎来到北京！' },
  '精彩的暑假': { host: 'Bo', pal: 'Nan', lines: ['How was your summer holiday?', 'I took a trip to the beach and the lake.', 'I met a friend and took a photo.', 'It was a happy holiday.'], zh: ['你的暑假过得怎么样？', '我去海滩和湖边旅行了。', '我见到一个朋友，还拍了照片。', '这是一个快乐的假期。'], reply: 'It was a happy holiday.', replyZh: '这是一个快乐的假期。' },
  '安全和健康': { host: 'Lan', pal: 'May', lines: ['Stay safe and healthy.', 'Do sport and eat good food.', 'If you feel ill, see a doctor.', 'Be careful every day.'], zh: ['注意安全和健康。', '做运动，并且吃好食物。', '如果觉得不舒服，去看医生。', '每天都要小心。'], reply: 'Stay safe and healthy.', replyZh: '注意安全和健康。' },
  '科技和生活': { host: 'Nan', pal: 'Kit', lines: ['How does technology help our lives?', 'A robot and a computer can work for us.', 'A phone can help us learn.', 'Science opens the future.'], zh: ['科技怎样帮助我们的生活？', '机器人和电脑能帮我们做事。', '电话能帮助我们学习。', '科学打开未来。'], reply: 'A computer can help us learn.', replyZh: '电脑能帮助我们学习。' },
  '著名人物': { host: 'Bo', pal: 'Lan', lines: ['Who is a famous person you know?', 'A hero, a teacher or a scientist.', 'They are kind and keep learning.', 'Their stories can help us.'], zh: ['你知道哪位著名人物？', '英雄、老师或科学家。', '他们友善，并且一直学习。', '他们的故事能帮助我们。'], reply: 'Their stories can help us.', replyZh: '他们的故事能帮助我们。' },
  '我们的衣服': { host: 'Kit', pal: 'Nan', lines: ['What clothes do you wear?', 'I wear a coat and a shirt.', 'A dress, pants, shoes and a hat too.', 'Clothes keep us warm and tidy.'], zh: ['你穿什么衣服？', '我穿外套和衬衫。', '还有连衣裙、裤子、鞋子和帽子。', '衣服让我们暖和又整齐。'], reply: 'I wear a coat and a shirt.', replyZh: '我穿外套和衬衫。' },
  '十二生肖': { host: 'Rui', pal: 'Duo', lines: ['Do you know the Chinese zodiac?', 'I see a rabbit, a tiger and a dragon.', 'A monkey and a horse come next.', 'Each year has an animal.'], zh: ['你知道十二生肖吗？', '我看见兔子、老虎和龙。', '接下来是猴子和马。', '每一年都有一种动物。'], reply: 'Each year has an animal.', replyZh: '每一年都有一种动物。' },
  '你在找什么': { host: 'Kit', pal: 'Bo', lines: ['What are you looking for?', 'I am looking for my bag and book.', 'Where are they? Can you help?', 'They are in the shop. Here you are.'], zh: ['你在找什么？', '我在找我的包和书。', '它们在哪里？你能帮忙吗？', '它们在商店里。给你。'], reply: 'I am looking for my bag.', replyZh: '我在找我的包。' },
  '再多介绍她': { host: 'Bo', pal: 'Nan', lines: ['Can you tell me more about her?', 'She is my friend. She is kind and tall.', 'Her hobby is drawing. She has a nice smile.', 'Her name is Nan.'], zh: ['你能再多介绍她吗？', '她是我的朋友。她友善，个子高。', '她的爱好是画画。她笑起来很好看。', '她叫楠楠。'], reply: 'She is my friend.', replyZh: '她是我的朋友。' },
  '低碳生活': { host: 'Duo', pal: 'Lan', lines: ['Let us live a low-carbon life.', 'Recycle plastic and paper.', 'Save energy and plant a tree.', 'Small acts help the earth.'], zh: ['我们来过低碳生活。', '回收塑料和纸。', '节约能源，并且种一棵树。', '小小的行动帮助地球。'], reply: 'Recycle plastic and paper.', replyZh: '回收塑料和纸。' },
  '天气怎么样': { host: 'Duo', pal: 'Bo', lines: ['What is the weather like?', 'It is sunny now, but it may be rainy.', 'Cloudy and windy days come too.', 'Hot or cold, check before you go.'], zh: ['天气怎么样？', '现在是晴天，但可能会下雨。', '也会有多云和有风的日子。', '热或冷，出门前先看看。'], reply: 'It is sunny now.', replyZh: '现在是晴天。' },
  '我们要上中学': { host: 'Bo', pal: 'Lan', lines: ['We are going to high school.', 'I will miss this school and my friends.', 'Our teacher says we can keep learning.', 'The future starts with a brave step.'], zh: ['我们要上中学了。', '我会想念这所学校和我的朋友。', '老师说我们可以继续学习。', '未来从勇敢的一步开始。'], reply: 'We are going to high school.', replyZh: '我们要上中学了。' },
  '复习本册': { host: 'Bo', pal: 'Nan', lines: ['Let us review this book.', 'I can find things and talk with friends.', 'I know how to recycle and talk about weather.', 'School helps me think about the future.'], zh: ['我们来复习这本书。', '我会找东西，也会和朋友交谈。', '我知道怎样回收，也会谈天气。', '学校帮助我想未来。'], reply: 'Let us review this book.', replyZh: '我们来复习这本书。' },
  '打招呼': { host: 'Bo', pal: 'Nan', lines: ['Hello! Good morning.', 'Hi! Good morning to you.', 'How are you today?', 'I am fine. Nice to see you.'], zh: ['你好！早上好。', '嗨！你也早上好。', '你今天好吗？', '我很好。很高兴见到你。'], reply: 'Hello! Good morning.', replyZh: '你好！早上好。' },
  '你叫什么名字': { host: 'Bo', pal: 'Kit', lines: ['What is your name?', 'My name is Kit. What is yours?', 'My name is Bo. Nice to meet you.', 'Nice to meet you too. Please sit here.'], zh: ['你叫什么名字？', '我叫小奇。你呢？', '我叫小波。很高兴认识你。', '我也很高兴认识你。请坐这里。'], reply: 'My name is Kit.', replyZh: '我叫小奇。' },
  '认一认新同学': { host: 'Bo', pal: 'Nan', lines: ['Who is the new classmate?', 'She is Nan. She is new at school.', 'Let us say hello and help her.', 'Welcome! Please smile.'], zh: ['谁是新同学？', '她是楠楠。她刚来学校。', '我们去问好，并且帮助她。', '欢迎！请笑一笑。'], reply: 'Welcome! Please smile.', replyZh: '欢迎！请笑一笑。' },
  '这是我的朋友': { host: 'Bo', pal: 'Kit', lines: ['This is my friend Kit.', 'He likes to play and share.', 'We smile and help each other.', 'A friend makes school fun.'], zh: ['这是我的朋友小奇。', '他喜欢玩，也喜欢分享。', '我们微笑，并且互相帮助。', '朋友让学校变得有趣。'], reply: 'This is my friend Kit.', replyZh: '这是我的朋友小奇。' },
  '她是我妈妈': { host: 'Nan', pal: 'Bo', lines: ['Who is she?', 'She is my mom.', 'Who is he?', 'He is my dad. My sister and brother are at home.'], zh: ['她是谁？', '她是我妈妈。', '他是谁？', '他是我爸爸。我的姐妹和兄弟在家。'], reply: 'She is my mom.', replyZh: '她是我妈妈。' },
  '他是你爷爷吗': { host: 'Bo', pal: 'Nan', lines: ['Is he your grandpa?', 'Yes, he is. She is my grandma.', 'Are they your mom and dad?', 'Yes. This is my family at home.'], zh: ['他是你爷爷吗？', '是的。她是我奶奶。', '他们是你的妈妈和爸爸吗？', '是的。这是我家里的家人。'], reply: 'Yes, he is my grandpa.', replyZh: '是的，他是我爷爷。' },
  '生日快乐': { host: 'May', pal: 'Nan', lines: ['Happy birthday!', 'Thank you! Is this gift for me?', 'Yes. Here is a cake and a card.', 'You are a good friend.'], zh: ['生日快乐！', '谢谢！这个礼物是给我的吗？', '是的。这里有蛋糕和卡片。', '你是好朋友。'], reply: 'Happy birthday!', replyZh: '生日快乐！' },
  '我能帮你做事': { host: 'Lou', pal: 'Nan', lines: ['Can I help you?', 'Yes, please. Can you wash and sweep?', 'I can cook and keep the home clean.', 'Thank you. You are a helper.'], zh: ['我能帮你做事吗？', '可以。你能洗和扫吗？', '我会做饭，并且保持家里干净。', '谢谢。你是小帮手。'], reply: 'Can I help you?', replyZh: '我能帮你做事吗？' },
  '家庭海报': { host: 'Nan', pal: 'Bo', lines: ['This is my family poster.', 'Mom, dad, sister and brother are here.', 'Our home is in the middle.', 'Family is the best team.'], zh: ['这是我的家庭海报。', '妈妈、爸爸、姐妹和兄弟都在这里。', '我们的家在中间。', '家人是最好的队伍。'], reply: 'This is my family poster.', replyZh: '这是我的家庭海报。' },
  '学习用品': { host: 'Lou', pal: 'Bo', lines: ['What school things do you have?', 'A pen, a bag and a book.', 'A ruler, a pencil and an eraser too.', 'I keep them ready for class.'], zh: ['你有哪些学习用品？', '钢笔、书包和书。', '还有尺子、铅笔和橡皮。', '我把它们准备好上课。'], reply: 'I have a pen and a book.', replyZh: '我有一支钢笔和一本书。' },
  '打扫教室': { host: 'Lan', pal: 'Lou', lines: ['Let us clean our classroom.', 'I can sweep by the desk.', 'Please be quiet and help.', 'Now the room is clean.'], zh: ['我们来打扫教室。', '我可以在课桌旁扫地。', '请安静，并且帮忙。', '现在教室干净了。'], reply: 'Let us clean our classroom.', replyZh: '我们来打扫教室。' },
  '课堂规则': { host: 'Bo', pal: 'Lan', lines: ['What are the classroom rules?', 'Wait in line and be quiet.', 'Listen, raise your hand, and say please.', 'Good rules help us learn.'], zh: ['课堂规则是什么？', '排队，并且保持安静。', '认真听，举手，并且说请。', '好规则帮助我们学习。'], reply: 'Listen and raise your hand.', replyZh: '认真听，并且举手。' },
  '课后玩一玩': { host: 'Duo', pal: 'Bo', lines: ['Let us have fun after class.', 'We can play with a ball.', 'I can run and jump in a game.', 'Playing with friends is fun.'], zh: ['课后我们玩一玩。', '我们可以玩球。', '我能在游戏里跑和跳。', '和朋友玩很有趣。'], reply: 'Let us have fun after class.', replyZh: '课后我们玩一玩。' },
  '做好学生': { host: 'Bo', pal: 'Lan', lines: ['How can I be a good student?', 'Bring your book and listen.', 'Be quiet, help friends, and try.', 'You can do it.'], zh: ['我怎样做好学生？', '带上书，并且认真听。', '保持安静，帮助朋友，并且努力。', '你能做到。'], reply: 'Bring your book and listen.', replyZh: '带上书，并且认真听。' },
  '认识水果': { host: 'Lan', pal: 'May', lines: ['Do you know these fruits?', 'This is an apple, a peach and a pear.', 'Grapes and bananas are sweet.', 'Fruit is a healthy snack.'], zh: ['你认识这些水果吗？', '这是苹果、桃子和梨。', '葡萄和香蕉是甜的。', '水果是健康的点心。'], reply: 'Fruit is a healthy snack.', replyZh: '水果是健康的点心。' },
  '在农场': { host: 'Lou', pal: 'Rui', lines: ['We are on the farm.', 'A cow, a pig, a hen and a duck are here.', 'Corn grows in the field.', 'The farm is busy and fun.'], zh: ['我们在农场。', '这里有牛、猪、母鸡和鸭子。', '玉米长在田里。', '农场忙碌又有趣。'], reply: 'We are on the farm.', replyZh: '我们在农场。' },
  '认识动物': { host: 'Rui', pal: 'Lan', lines: ['Let us get to know animals.', 'A cat, a dog and a bird are common.', 'Pandas, rabbits and ducks are lovely.', 'Every animal needs care.'], zh: ['我们来认识动物。', '猫、狗和鸟很常见。', '熊猫、兔子和鸭子很可爱。', '每种动物都需要照顾。'], reply: 'Every animal needs care.', replyZh: '每种动物都需要照顾。' },
  '认识颜色': { host: 'Duo', pal: 'Bo', lines: ['Let us learn colours.', 'Red, blue and green are here.', 'Yellow, orange and pink too.', 'Colours are everywhere.'], zh: ['我们来认识颜色。', '这里有红色、蓝色和绿色。', '还有黄色、橙色和粉色。', '颜色到处都是。'], reply: 'Colours are everywhere.', replyZh: '颜色到处都是。' },
  '自然公园': { host: 'Lan', pal: 'Rui', lines: ['Welcome to our nature park.', 'Trees, birds and flowers are here.', 'The river runs through the park.', 'Come with a friend and look around.'], zh: ['欢迎来到自然公园。', '这里有树、鸟和花。', '河从公园里流过。', '和朋友一起来看看吧。'], reply: 'Welcome to our nature park.', replyZh: '欢迎来到自然公园。' },
  '学校科目': { host: 'Bo', pal: 'Rui', lines: ['What subjects do you have?', 'Maths, art and music.', 'I also read at school.', 'Every subject can be fun.'], zh: ['你有哪些科目？', '数学、美术和音乐。', '我还在学校阅读。', '每个科目都可以很有趣。'], reply: 'I like maths and art.', replyZh: '我喜欢数学和美术。' },
  '我的一周': { host: 'Rui', pal: 'Bo', lines: ['What do you do this week?', 'Monday and Wednesday I go to school.', 'Friday I play. Saturday and Sunday I rest.', 'My week is full and happy.'], zh: ['你这一周做什么？', '星期一和星期三我去上学。', '星期五我玩。星期六和星期日我休息。', '我的一周充实又快乐。'], reply: 'My week is full and happy.', replyZh: '我的一周充实又快乐。' },
  '我喜欢运动': { host: 'Duo', pal: 'Bo', lines: ['Do you like sport?', 'Yes. I like to run, jump and swim.', 'Football and basketball are fun too.', 'Sport makes me strong.'], zh: ['你喜欢运动吗？', '喜欢。我喜欢跑、跳和游泳。', '足球和篮球也很有趣。', '运动让我强壮。'], reply: 'Yes. I like sport.', replyZh: '喜欢。我喜欢运动。' },
  '每周计划': { host: 'Bo', pal: 'Rui', lines: ['What is your weekly plan?', 'On Monday I go to school.', 'On Friday I play and read.', 'A plan helps my week.'], zh: ['你的每周计划是什么？', '星期一我去上学。', '星期五我玩，并且阅读。', '计划帮助我安排一周。'], reply: 'A plan helps my week.', replyZh: '计划帮助我安排一周。' },
  '不同的玩具': { host: 'Kit', pal: 'Duo', lines: ['These toys look different.', 'A doll, a ball and a kite.', 'A toy car and a game too.', 'Different toys, same fun.'], zh: ['这些玩具看起来不一样。', '娃娃、球和风筝。', '还有玩具车和游戏。', '玩具不同，快乐一样。'], reply: 'Different toys, same fun.', replyZh: '玩具不同，快乐一样。' },
  '看看天气': { host: 'Duo', pal: 'Lan', lines: ['Let us look at the weather.', 'Sun, rain, wind and snow.', 'Is it hot or cold today?', 'It is cold. Please wear more.'], zh: ['我们来看看天气。', '太阳、雨、风和雪。', '今天热还是冷？', '今天冷。请多穿一点。'], reply: 'It is cold today.', replyZh: '今天冷。' },
  '看看季节': { host: 'Nan', pal: 'Lan', lines: ['Let us look at the seasons.', 'Spring has flowers. Summer is warm.', 'Autumn wind comes. Winter has snow.', 'Each season has its own look.'], zh: ['我们来看看季节。', '春天有花。夏天暖和。', '秋风来了。冬天有雪。', '每个季节都有自己的样子。'], reply: 'Each season has its own look.', replyZh: '每个季节都有自己的样子。' },
  '我们穿什么': { host: 'Kit', pal: 'Nan', lines: ['What do we wear today?', 'I wear a coat and a shirt.', 'A dress, a hat, shoes and a scarf too.', 'Clothes match the weather.'], zh: ['我们今天穿什么？', '我穿外套和衬衫。', '还有连衣裙、帽子、鞋子和围巾。', '衣服要和天气相配。'], reply: 'Clothes match the weather.', replyZh: '衣服要和天气相配。' },
  '木偶戏': { host: 'Duo', pal: 'Bo', lines: ['Welcome to our puppet show!', 'My friend will tell a story.', 'We play a game after the show.', 'School is happy today.'], zh: ['欢迎来看木偶戏！', '我的朋友会讲一个故事。', '演出后我们玩游戏。', '今天学校很快乐。'], reply: 'Welcome to our puppet show!', replyZh: '欢迎来看木偶戏！' },
  '我们是朋友': { host: 'Bo', pal: 'Nan', lines: ['We are friends.', 'We smile, share and help.', 'I know your name.', 'Friends stay together.'], zh: ['我们是朋友。', '我们微笑、分享，并且帮忙。', '我知道你的名字。', '朋友待在一起。'], reply: 'We are friends.', replyZh: '我们是朋友。' },
  '在学校帮助别人': { host: 'Lan', pal: 'Bo', lines: ['Can you help others at school?', 'Yes. I say please and thank you.', 'I share and stay kind.', 'Helping makes school better.'], zh: ['你能在学校帮助别人吗？', '能。我说请和谢谢。', '我分享，并且保持友善。', '帮忙让学校变得更好。'], reply: 'Helping makes school better.', replyZh: '帮忙让学校变得更好。' },
  '交通安全': { host: 'Duo', pal: 'Lan', lines: ['Please follow road safety.', 'Stop at the light.', 'Use the crosswalk. Be careful.', 'The bus waits in line too.'], zh: ['请遵守交通安全。', '看到灯就停下。', '走斑马线。小心。', '公交车也排队等候。'], reply: 'Please follow road safety.', replyZh: '请遵守交通安全。' },
  '关心别人': { host: 'Nan', pal: 'Lan', lines: ['How can we care about others?', 'If a friend is sad, I help.', 'If a friend is glad, I smile.', 'I say sorry and stay near.'], zh: ['我们怎样关心别人？', '如果朋友难过，我就帮忙。', '如果朋友高兴，我就微笑。', '我说对不起，并且陪在旁边。'], reply: 'If a friend is sad, I help.', replyZh: '如果朋友难过，我就帮忙。' },
  '学校榜样': { host: 'Bo', pal: 'Lan', lines: ['Who is a good model at school?', 'A kind student who helps.', 'She listens, stays quiet and reads.', 'I want to be like my friend.'], zh: ['谁是学校里的好榜样？', '一个友善并且帮忙的同学。', '她认真听，保持安静，并且阅读。', '我想成为像朋友那样的人。'], reply: 'I want to be like my friend.', replyZh: '我想成为像朋友那样的人。' },
  '出去吃饭': { host: 'May', pal: 'Kit', lines: ['Shall we eat out?', 'Yes. I want rice and noodles.', 'Soup and juice too, please.', 'Here is the menu. Enjoy!'], zh: ['我们出去吃饭好吗？', '好。我想要米饭和面条。', '还要汤和果汁，谢谢。', '这是菜单。请慢用！'], reply: 'I want rice and noodles.', replyZh: '我想要米饭和面条。' },
  '认识职业': { host: 'Lou', pal: 'Kit', lines: ['What jobs do you know?', 'A teacher, a doctor and a nurse.', 'A farmer, a driver and a chef.', 'Every job helps people.'], zh: ['你知道哪些职业？', '老师、医生和护士。', '农夫、司机和厨师。', '每一种职业都帮助人们。'], reply: 'Every job helps people.', replyZh: '每一种职业都帮助人们。' },
  '在家做家务': { host: 'Lou', pal: 'Nan', lines: ['What chores do you do at home?', 'I wash, sweep and cook.', 'I keep my room clean and help.', 'Home feels good after chores.'], zh: ['你在家做哪些家务？', '我洗、扫，并且做饭。', '我保持房间干净，并且帮忙。', '做完家务，家里感觉很好。'], reply: 'I wash, sweep and cook.', replyZh: '我洗、扫，并且做饭。' },
  '在厨房': { host: 'May', pal: 'Lou', lines: ['Come into the kitchen.', 'I can cook rice and eggs.', 'Please put the plate and fork here.', 'The kitchen smells good.'], zh: ['请进厨房。', '我会做米饭和鸡蛋。', '请把盘子和叉子放这里。', '厨房闻起来很香。'], reply: 'Come into the kitchen.', replyZh: '请进厨房。' },
  '好帮手': { host: 'Lou', pal: 'Bo', lines: ['Can you be a good helper?', 'Yes. I can wash and sweep.', 'I can cook, clean and help at home.', 'Thank you, good helper!'], zh: ['你能当好帮手吗？', '能。我会洗，也会扫。', '我会做饭、打扫，并且在家帮忙。', '谢谢你，好帮手！'], reply: 'I can be a good helper.', replyZh: '我能当好帮手。' },
  '好习惯': { host: 'Lan', pal: 'Bo', lines: ['What good habits do you have?', 'I get up early, wash and sleep well.', 'I read, help and keep clean.', 'Good habits help every day.'], zh: ['你有哪些好习惯？', '我早起，洗手，并且睡好。', '我阅读、帮忙，并且保持干净。', '好习惯每天都有帮助。'], reply: 'Good habits help every day.', replyZh: '好习惯每天都有帮助。' },
  '我感觉很好': { host: 'Nan', pal: 'Lan', lines: ['How do you feel?', 'I feel glad and happy.', 'I was tired and hungry, but I had a rest.', 'Now I feel good and healthy.'], zh: ['你感觉怎么样？', '我感觉高兴又快乐。', '我刚才又累又饿，但我休息了。', '现在我感觉很好，也很健康。'], reply: 'Now I feel good.', replyZh: '现在我感觉很好。' },
  '安全第一': { host: 'Duo', pal: 'Lan', lines: ['Safety first!', 'Stop, be careful, and watch the light.', 'Wait in line and follow the rule.', 'Safe kids get home well.'], zh: ['安全第一！', '停下，小心，并且看灯。', '排队，并且遵守规则。', '注意安全的孩子能平安回家。'], reply: 'Safety first!', replyZh: '安全第一！' },
  '快乐生活海报': { host: 'Bo', pal: 'Nan', lines: ['This is my happy life poster.', 'I have weekends with friends.', 'Home, school and the park are here.', 'Happy life is all around me.'], zh: ['这是我的快乐生活海报。', '我和朋友一起过周末。', '家、学校和公园都在这里。', '快乐生活就在我身边。'], reply: 'This is my happy life poster.', replyZh: '这是我的快乐生活海报。' },
  '在周末': { host: 'Bo', pal: 'Duo', lines: ['What do you do at weekends?', 'I go to the park with a friend.', 'We play a game, read and rest.', 'Weekends are for happy time.'], zh: ['你周末做什么？', '我和朋友去公园。', '我们玩游戏、阅读，并且休息。', '周末是快乐的时光。'], reply: 'Weekends are for happy time.', replyZh: '周末是快乐的时光。' },
  '和别人相处': { host: 'Nan', pal: 'Bo', lines: ['How do you get along with others?', 'I am kind and I share.', 'If I am wrong, I say sorry.', 'Please and thank you help too.'], zh: ['你怎样和别人相处？', '我友善，并且分享。', '如果我错了，我说对不起。', '请和谢谢也有帮助。'], reply: 'I am kind and I share.', replyZh: '我友善，并且分享。' },
  '聪明购物': { host: 'Kit', pal: 'May', lines: ['How can we shop smart?', 'Look at the price before you buy.', 'If it is cheap and useful, pay.', 'Then take your bag and go.'], zh: ['我们怎样聪明购物？', '买之前先看价格。', '如果便宜又有用，就付钱。', '然后拿上包离开。'], reply: 'Look at the price before you buy.', replyZh: '买之前先看价格。' },
  '我们爱节日': { host: 'May', pal: 'Bo', lines: ['We love festivals!', 'We have a party, gifts and cake.', 'Cards and happy faces are everywhere.', 'Festivals bring us together.'], zh: ['我们爱节日！', '我们有派对、礼物和蛋糕。', '到处都是卡片和笑脸。', '节日让我们聚在一起。'], reply: 'We love festivals!', replyZh: '我们爱节日！' },
  '邀请卡': { host: 'May', pal: 'Nan', lines: ['This is an invitation card.', 'Please come to my party.', 'We will have cake. Bring a friend.', 'Thank you. I will come!'], zh: ['这是一张邀请卡。', '请来参加我的派对。', '我们会有蛋糕。带上一个朋友。', '谢谢。我会来！'], reply: 'Please come to my party.', replyZh: '请来参加我的派对。' },
  '童话故事': { host: 'Duo', pal: 'Nan', lines: ['Let me tell a fairy tale.', 'A kind friend helps at home.', 'The story ends in a happy way.', 'Stories can teach us to care.'], zh: ['我来讲一个童话故事。', '一个友善的朋友在家帮忙。', '故事有一个快乐的结尾。', '故事能教我们关心别人。'], reply: 'Stories can teach us to care.', replyZh: '故事能教我们关心别人。' },
  '你怎么来学校': { host: 'Rui', pal: 'Bo', lines: ['How do you come to school?', 'I come by bus or by bike.', 'Sometimes I walk. Sometimes I come by car.', 'The metro is fast too.'], zh: ['你怎么来学校？', '我坐公交或骑自行车。', '有时我走路。有时我坐小汽车。', '地铁也很快。'], reply: 'I come by bus.', replyZh: '我坐公交来。' },
  '问路': { host: 'Rui', pal: 'Bo', lines: ['Excuse me. How can I get to the park?', 'Go straight, then turn left.', 'Do not turn right. Stop at the map sign.', 'Thank you for asking the way.'], zh: ['请问，去公园怎么走？', '直走，然后左转。', '不要右转。在地图标志那里停下。', '谢谢你问路。'], reply: 'Go straight, then turn left.', replyZh: '直走，然后左转。' },
  '看医生': { host: 'Lan', pal: 'May', lines: ['I need to see a doctor.', 'The nurse can help too.', 'Do you have a fever or a headache?', 'Take the medicine and rest.'], zh: ['我需要看医生。', '护士也能帮忙。', '你发烧还是头疼？', '吃药，并且休息。'], reply: 'I need to see a doctor.', replyZh: '我需要看医生。' },
  '城市一圈': { host: 'Rui', pal: 'Bo', lines: ['Let us go around our city.', 'We take a bus and ask the way.', 'The hospital is on the map.', 'Then we stop and look around.'], zh: ['我们绕城市走一圈。', '我们坐公交，并且问路。', '医院在地图上。', '然后我们停下，四处看看。'], reply: 'Let us go around our city.', replyZh: '我们绕城市走一圈。' },
  '帮父母做事': { host: 'Lou', pal: 'Nan', lines: ['Can you help your parents?', 'Yes. I wash and sweep.', 'I cook, clean and help at home.', 'Helping parents feels good.'], zh: ['你能帮父母做事吗？', '能。我洗，并且扫。', '我做饭、打扫，并且在家帮忙。', '帮父母做事感觉很好。'], reply: 'I can help my parents.', replyZh: '我能帮父母做事。' },
  '中国节日': { host: 'May', pal: 'Nan', lines: ['Which Chinese festival do you like?', 'I like the day of dumplings.', 'Lanterns glow under the moon.', 'Family shares gifts and feels happy.'], zh: ['你喜欢哪个中国节日？', '我喜欢吃饺子的那一天。', '灯笼在月亮下发光。', '家人分享礼物，感觉快乐。'], reply: 'Family shares gifts.', replyZh: '家人分享礼物。' },
  '过生日': { host: 'May', pal: 'Bo', lines: ['Today is my birthday.', 'Let us have a party with cake.', 'Here is a gift and a card, friend.', 'Happy birthday to you!'], zh: ['今天是我的生日。', '我们开个有蛋糕的派对吧。', '朋友，这是礼物和卡片。', '祝你生日快乐！'], reply: 'Today is my birthday.', replyZh: '今天是我的生日。' },
  '重要的日子': { host: 'May', pal: 'Nan', lines: ['What days are important to you?', 'My birthday and our festivals.', 'Party days with family and gifts.', 'Important days stay in my heart.'], zh: ['哪些日子对你很重要？', '我的生日和我们的节日。', '和家人一起、有礼物的派对日。', '重要的日子留在我心里。'], reply: 'My birthday is important.', replyZh: '我的生日很重要。' },
  '尽力': { host: 'Bo', pal: 'Lan', lines: ['Please try your best.', 'Learn, help and read.', 'A brave friend keeps going.', 'Trying is already a win.'], zh: ['请尽力。', '学习、帮忙，并且阅读。', '勇敢的朋友会继续向前。', '努力本身就是胜利。'], reply: 'Please try your best.', replyZh: '请尽力。' },
  '诚实': { host: 'Lan', pal: 'Bo', lines: ['Please be honest.', 'If you are wrong, say sorry.', 'Say please, and tell the true story.', 'Honest friends stay kind.'], zh: ['请诚实。', '如果你错了，说对不起。', '说请，并且讲真话。', '诚实的朋友保持友善。'], reply: 'Please be honest.', replyZh: '请诚实。' },
  '了不起的人': { host: 'Bo', pal: 'Nan', lines: ['Who is a great person to you?', 'A kind hero who helps others.', 'They keep learning and share stories.', 'I want to learn from my friend.'], zh: ['对你来说谁是了不起的人？', '一个帮助别人的友善英雄。', '他们一直学习，并且分享故事。', '我想向朋友学习。'], reply: 'I want to learn from my friend.', replyZh: '我想向朋友学习。' },
  '更好的我': { host: 'Lan', pal: 'Bo', lines: ['How can I be a better me?', 'Get up early, help and read.', 'Keep clean and stay with friends.', 'A happy heart helps too.'], zh: ['我怎样成为更好的自己？', '早起，帮忙，并且阅读。', '保持干净，并且和朋友在一起。', '快乐的心也有帮助。'], reply: 'I can be a better me.', replyZh: '我能成为更好的自己。' },
  '保持干净': { host: 'Lan', pal: 'Rui', lines: ['Please keep it clean.', 'The park, trees and river need care.', 'Our city looks better when we help.', 'A clean place is a kind place.'], zh: ['请保持干净。', '公园、树木和河流需要照顾。', '我们帮忙时，城市更好看。', '干净的地方也是友善的地方。'], reply: 'Please keep it clean.', replyZh: '请保持干净。' },
  '走向绿色': { host: 'Duo', pal: 'Lan', lines: ['Let us go green.', 'Care for the earth and recycle.', 'Plant a tree and save water.', 'Green life starts with us.'], zh: ['我们走向绿色。', '爱护地球，并且回收。', '种一棵树，并且节约用水。', '绿色生活从我们开始。'], reply: 'Let us go green.', replyZh: '我们走向绿色。' },
  '过去和现在': { host: 'Rui', pal: 'Lou', lines: ['How was life in the past?', 'Then things were old and slow.', 'Now we have phones and computers.', 'School and home have changed too.'], zh: ['过去的生活是怎样的？', '那时东西又旧又慢。', '现在我们有电话和电脑。', '学校和家也变了。'], reply: 'Now we have phones.', replyZh: '现在我们有电话。' },
  '更好的家': { host: 'Lou', pal: 'Nan', lines: ['How can we make a better home?', 'Help, keep clean and stay kind.', 'Family can be happy together.', 'A better home starts with care.'], zh: ['我们怎样让家变得更好？', '帮忙，保持干净，并且友善。', '家人可以一起快乐。', '更好的家从关心开始。'], reply: 'A better home starts with care.', replyZh: '更好的家从关心开始。' },
  '狮子和老鼠': { host: 'Rui', pal: 'Lan', lines: ['Let me tell a story.', 'A lion and a mouse meet.', 'The small mouse can help the lion.', 'Kind friends help each other.'], zh: ['我来讲一个故事。', '狮子和老鼠相遇了。', '小小的老鼠也能帮助狮子。', '友善的朋友互相帮助。'], reply: 'Kind friends help each other.', replyZh: '友善的朋友互相帮助。' },
  '健康饮食': { host: 'May', pal: 'Lan', lines: ['What is a healthy diet?', 'Rice, vegetables and fruit.', 'Milk, eggs and water too.', 'Eat well and feel strong.'], zh: ['什么是健康饮食？', '米饭、蔬菜和水果。', '还有牛奶、鸡蛋和水。', '吃好，并且感觉有力气。'], reply: 'Eat well and feel strong.', replyZh: '吃好，并且感觉有力气。' },
  '做个好学生': { host: 'Bo', pal: 'Lan', lines: ['How can I be a good student?', 'Listen, stay quiet and help.', 'Read at school with friends.', 'A good student keeps trying.'], zh: ['我怎样做个好学生？', '认真听，保持安静，并且帮忙。', '在学校和朋友一起阅读。', '好学生会一直努力。'], reply: 'Listen, stay quiet and help.', replyZh: '认真听，保持安静，并且帮忙。' },
  '开个聚会': { host: 'May', pal: 'Bo', lines: ['Let us have a party!', 'Friends bring cake and gifts.', 'Here is a card for you.', 'A party is better together.'], zh: ['我们开个聚会吧！', '朋友们带来蛋糕和礼物。', '这是给你的卡片。', '聚会一起过更好。'], reply: 'Let us have a party!', replyZh: '我们开个聚会吧！' },
  '有趣的国家': { host: 'Bo', pal: 'Rui', lines: ['This country looks interesting.', 'China is on the map.', 'The city has a flag.', 'The world is full of interesting places.'], zh: ['这个国家看起来很有趣。', '中国在地图上。', '城市里有一面旗。', '世界到处都是有趣的地方。'], reply: 'This country looks interesting.', replyZh: '这个国家看起来很有趣。' },
  '暑假计划': { host: 'Bo', pal: 'Rui', lines: ['What is your summer holiday plan?', 'I want a trip. Here is my map.', 'We can stay at a hotel and take photos.', 'A city trip will make us happy.'], zh: ['你的暑假计划是什么？', '我想去旅行。这是我的地图。', '我们可以住酒店，并且拍照。', '城市旅行会让我们快乐。'], reply: 'I want a trip.', replyZh: '我想去旅行。' },
  '我们的梦想': { host: 'Lou', pal: 'Nan', lines: ['What is your dream?', 'I want to be a teacher or a doctor.', 'A scientist or an astronaut is cool too.', 'The future starts with a dream.'], zh: ['你的梦想是什么？', '我想当老师或医生。', '科学家或宇航员也很酷。', '未来从梦想开始。'], reply: 'The future starts with a dream.', replyZh: '未来从梦想开始。' },
  '旅行手册': { host: 'Bo', pal: 'Rui', lines: ['This is my travel book.', 'The map shows the city and the hotel.', 'I will take photos and feel happy.', 'Come and read my trip notes.'], zh: ['这是我的旅行手册。', '地图上有城市和酒店。', '我会拍照，并且感到快乐。', '来读读我的旅行笔记吧。'], reply: 'This is my travel book.', replyZh: '这是我的旅行手册。' },
}

function glossWord(unit: Unit, i: number) {
  const word = unitWords(unit)[i]
  return word ? word.zh.replace(/^数字/, '') : ''
}

function fill(line: string, unit: Unit, zh = false) {
  return line.replace(/\{(\d)\}/g, (_, i) => {
    const word = unitWords(unit)[Number(i)]
    if (!word) return ''
    return zh ? word.zh.replace(/^数字/, '') : word.text
  })
}

function reviewSeed(unit: Unit): Seed {
  const words = unitWords(unit).map(word => word.text)
  const a = words[0] || 'friend'
  const b = words[1] || 'school'
  const c = words[2] || 'help'
  return {
    host: 'Bo', pal: 'Nan',
    lines: [
      'Let us look back at this unit.',
      `I can talk about ${a} and ${b}.`,
      `What about ${c}?`,
      `I know ${c}. We can use it together.`,
    ],
    zh: [
      '我们回头看看这一单元。',
      `我能谈谈${glossWord(unit, 0)}和${glossWord(unit, 1)}。`,
      `${glossWord(unit, 2)}呢？`,
      `我认识${glossWord(unit, 2)}。我们可以一起用它。`,
    ],
    reply: `I can talk about ${a} and ${b}.`,
    replyZh: `我能谈谈${glossWord(unit, 0)}和${glossWord(unit, 1)}。`,
  }
}

function partB(unit: Unit): { lines: string[]; zh: string[] } {
  const a = unitWords(unit)[0]
  const b = unitWords(unit)[1]
  const c = unitWords(unit)[2]
  return {
    lines: [
      'Now let us use the words in this lesson.',
      `I can talk about ${a?.text || 'friend'} and ${b?.text || 'school'}.`,
      `Can you talk about ${c?.text || 'help'}?`,
      `Yes. We can use ${c?.text || 'help'} together.`,
    ],
    zh: [
      '现在我们来用这一课的词。',
      `我能谈谈${glossWord(unit, 0) || '朋友'}和${glossWord(unit, 1) || '学校'}。`,
      `${glossWord(unit, 2) || '帮忙'}呢？`,
      `能。我们可以一起用${glossWord(unit, 2) || '帮忙'}。`,
    ],
  }
}

function toTalk(seed: Seed): UnitTalk {
  const hostZh = names[seed.host] || seed.host
  const palZh = names[seed.pal] || seed.pal
  const turns = seed.lines.map((en, i) => ({
    who: i % 2 === 0 ? seed.host : seed.pal,
    whoZh: i % 2 === 0 ? hostZh : palZh,
    en,
    zh: seed.zh[i] || '',
  }))
  return { host: seed.host, hostZh, pal: seed.pal, palZh, turns, reply: seed.reply, replyZh: seed.replyZh }
}

export function talkOf(unit: Unit): UnitTalk {
  const seed = unit.zh === '复习一' || unit.zh === '复习二' ? reviewSeed(unit) : (seeds[unit.zh] || reviewSeed(unit))
  const extra = partB(unit)
  return toTalk({ ...seed, lines: [...seed.lines, ...extra.lines], zh: [...seed.zh, ...extra.zh] })
}

// The lights gathered on the road become the six pictures on each destination's sign.
export const missions: Record<string, [string, string]> = {
  '交朋友': ['为新同学点亮欢迎牌', 'Light the welcome sign'],
  '不一样的家': ['拼出全家福', 'Complete the family portrait'],
  '动物朋友': ['找回走散的小动物', 'Reunite the animals'],
  '身边的植物': ['让花园重新开花', 'Bring the garden to life'],
  '彩色世界': ['找回彩虹的颜色', 'Bring back the rainbow'],
  '有用的数字': ['修好商店的数字招牌', 'Fix the number sign'],
  '复习 做好客人': ['备好做客的礼物', 'Pack gifts for a visit'],
  '认识新朋友': ['制作新朋友名片', 'Make a friendship card'],
  '我的言行': ['拼出微笑留言板', 'Fill the kindness board'],
  '学习工具和感官': ['找齐课堂小工具', 'Find the classroom kit'],
  '健康食物': ['配一份能量早餐', 'Pack a power breakfast'],
  '旧物新用': ['布置旧物交换摊', 'Set up a swap stall'],
  '生活中的数字': ['补齐集市价签', 'Fix the market price tags'],
  '复习 校园义卖': ['点亮校园义卖摊', 'Light up the school fair'],
  '在家帮忙': ['完成家务清单', 'Finish the chore chart'],
  '我的朋友': ['制作友情纪念册', 'Make a friendship album'],
  '我们住的地方': ['拼好小镇地图', 'Piece together the town map'],
  '社区里帮忙': ['点亮安全路标', 'Light the safety signs'],
  '天气和我们': ['修好天气预报台', 'Repair the weather station'],
  '跟着季节变': ['拼出四季挂历', 'Make a seasons calendar'],
  '复习 一起帮忙': ['集齐志愿队徽章', 'Collect the helper badges'],
  '班级规则': ['制作班级公约牌', 'Make a class rules sign'],
  '家庭规则': ['拼出家庭约定', 'Complete the family rules'],
  '上学时间': ['修好校车时刻表', 'Restore the bus timetable'],
  '去购物': ['找回购物清单', 'Recover the shopping list'],
  '农场和我们': ['唤醒沉睡的农场', 'Wake up the farm'],
  '从农场到餐桌': ['摆好农场午餐', 'Set the farm table'],
  '复习 周末好计划': ['拼出周末计划', 'Plan a great weekend'],
  '不一样的朋友': ['找齐伙伴的特长卡', 'Collect the talent cards'],
  '我的心情': ['点亮心情信号灯', 'Light the mood lamps'],
  '工作和玩耍': ['组建球场小分队', 'Build a team'],
  '健康习惯': ['集齐健康打卡章', 'Collect healthy habit stamps'],
  '我们吃的食物': ['拼好餐厅新菜单', 'Make a new menu'],
  '自然和我们': ['修复山谷风景画', 'Restore the valley picture'],
  '复习 新年派对': ['点亮新年派对', 'Light the New Year party'],
  '遵守规则': ['找回校园提示牌', 'Recover the school signs'],
  '我们的社区': ['点亮社区街道', 'Light up the neighbourhood'],
  '不同季节的生活': ['拼好四季旅行册', 'Make a seasons scrapbook'],
  '我的家乡': ['制作家乡明信片', 'Make a hometown postcard'],
  '四处旅行': ['修好车站路线图', 'Fix the station map'],
  '制定旅行计划': ['装好旅行背包', 'Pack a travel bag'],
  '复习 在中国旅行': ['集齐旅途纪念章', 'Collect the travel stamps'],
  '奇妙的地方': ['点亮探险地图', 'Light the explorer map'],
  '聚在一起': ['送出聚会邀请函', 'Deliver party invitations'],
  '健康生活': ['制作健康手册', 'Build a health guide'],
  '好好用钱': ['装满梦想储蓄罐', 'Fill the savings jar'],
  '探索太空': ['启动星际火箭', 'Launch the rocket'],
  '能源 自然和我们': ['重启风力发电站', 'Restart the wind farm'],
  '复习 在博物馆学习': ['修复博物馆展板', 'Restore the museum display'],
  '你有多高': ['找齐身高记录卡', 'Find the height cards'],
  '上周末': ['找回周末照片', 'Recover the weekend photos'],
  '你去了哪里': ['拼出海边旅行日记', 'Complete the beach diary'],
  '那时和现在': ['打开校园时光盒', 'Open the time capsule'],
  '复习 快乐的日子': ['点亮毕业纪念册', 'Light the graduation album'],
}

