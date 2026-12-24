// 自然拼读原创像素图。点是透明格，# 是轮廓；各色由亮到暗共用一组色阶。
const colors: Record<string, string> = {
  '#': '#302741',
  w: '#fffefa', i: '#d4edff', s: '#90afd1', S: '#52658b',
  c: '#ffedbf', t: '#eeb378', b: '#b96c43', B: '#763f3d',
  l: '#fff694', y: '#ffda47', Y: '#ffa328', o: '#ff8437', O: '#d95129',
  p: '#ffb4c7', P: '#f477a0', r: '#ff565e', R: '#bf304e',
  a: '#8cf3f2', u: '#3dc9f3', U: '#3286e1', d: '#3855a9',
  m: '#c1f56b', g: '#66d55a', G: '#219865',
  v: '#c6a5ff', V: '#8952d2',
}

const art: Record<string, string[]> = {
  rocket: [
    '.....##.....',
    '....#rr#....',
    '...#rRrr#...',
    '...#wwwi#...',
    '...#wUUi#...',
    '...#wuUi#...',
    '..##wwwi##..',
    '.#r#wwwi#r#.',
    '#rr#rrrR#rr#',
    '###.####.###',
    '....#YY#....',
    '....#ll#....',
    '.....##.....',
  ],
  duck: [
    '.....####...',
    '....#lyyy#..',
    '....#yy#y#..',
    '....#yyyYoo#',
    '.#...#yyY#..',
    '#l###lyyY#..',
    '#yllyyyyy#..',
    '.#yYYYyYY#..',
    '..#YYYYY#...',
    '...#####....',
  ],
  panda: [
    '.###....###.',
    '#####..#####',
    '###wwwwww###',
    '.#wwwwwwww#.',
    '#ww##ww##ww#',
    '#w#i#ww#i#w#',
    '#w##wwww##w#',
    '#ppww##wwpp#',
    '.#iwwwwwwi#.',
    '..##iiii##..',
    '....####....',
  ],
  smile: [
    '...######...',
    '..#llyyyy#..',
    '.#lyyyyyyy#.',
    '#lyyyyyyyyy#',
    '#yy##yy##yy#',
    '#yy##yy##yy#',
    '#ppyyyyyypp#',
    '#yy#yyyy#yy#',
    '.#yy####yY#.',
    '..#YYYYYY#..',
    '...######...',
  ],
  cat: [
    '..##........##..',
    '.#Yo#......#oY#.',
    '.#Ypo######opY#.',
    '.#YpYooYYooYpY#.',
    '.#YYlYoYYoYYYY#.',
    '.#YlYYYYYYYYYo#.',
    '#oYY##YYYY##YYo#',
    '#YYY##YccY##YYo#',
    '#YppYcc##ccYppo#',
    '##ccccc##ccccc##',
    '#occc##cc##ccco#',
    '.##cccccccccc##.',
    '...##tttttt##...',
    '.....######.....',
  ],
  map: [
    '....##.......##.',
    '..##lY##...##lY#',
    '##llcYcc###llcY#',
    '#ccmgYcccYcrcrt#',
    '#cmggYc#cYccrct#',
    '#cggcYcc#Ycrcrt#',
    '#cc#cYcccYcccct#',
    '#c#ccYcccYcggct#',
    '#ccc#YcaaYcgggt#',
    '#cmccYauuYccgct#',
    '#cggcYaacYcccct#',
    '#ccclYcccYcctt##',
    '#ttt##tttYct##..',
    '.###..##tY##....',
    '........##......',
  ],
  hat: [
    '.....######.....',
    '....#lyyyyy#....',
    '...#llyyyyyY#...',
    '...#lyyyyyyY#...',
    '...#yyyyyyyY#...',
    '...#RRrrrrRR#...',
    '..##rRrrrrRr##..',
    '.#lyYYYYYYYYyY#.',
    '#llyyyyyyyyyyyY#',
    '#yyyyyyyyyyyyYY#',
    '.##YYYYYYYYYY##.',
    '...##########...',
  ],
  bag: [
    '......####......',
    '.....#YyyY#.....',
    '....########....',
    '...#pprrrrrR#...',
    '..#pprrrrrrrR#..',
    '..#prrrrrrrrR#..',
    '.##rrrrccrrrR##.',
    '#R#rrrrYYrrrR#R#',
    '#r#r########R#r#',
    '#r##lyyyyyYY##r#',
    '#r##bbbbb#bb##r#',
    '#R##yyyyy#YY##R#',
    '#R##yyyyyyYY##R#',
    '.###YYYYYYYY###.',
    '..#R########R#..',
    '...##########...',
  ],
  pen: [
    '...........###..',
    '..........#auU#.',
    '.........#awuUd#',
    '........#awuUd##',
    '.......#auUud#s#',
    '......#auUud#s#.',
    '.....#auUud#s#..',
    '....#auUud###...',
    '...#auUud#......',
    '..#lyYud#.......',
    '..#wiyY#........',
    '.#wi#s#.........',
    '.#i#s#..........',
    '.#ss#...........',
    '#S##............',
    '##..............',
  ],
  bed: [
    '.##...............',
    '#tb#..............',
    '#tb######.........',
    '#tb#wwwww#........',
    '#tb#wwi########...',
    '#tb#ii#auuuuuuU##.',
    '#tb###awauuuuuU#t#',
    '#tbwwwauuuuuuuU#t#',
    '#tbiiiUUUUUUUUd#b#',
    '#tb#############b#',
    '#tttttttttttttttb#',
    '#bbbbbbbbbbbbbbbb#',
    '#b##############b#',
    '##..............##',
  ],
  pig: [
    '.###........###.',
    '#ppP########Ppp#',
    '#pRPppwwppppPRp#',
    '#pPppwpppppppPp#',
    '.#ppwppppppppp#.',
    '.#pppppppppppP#.',
    '#ppp##pppp##ppP#',
    '#ppp##pppp##ppP#',
    '#pPPpPRRRRPpPPP#',
    '#pppRppppppRppP#',
    '.#ppRP#PP#PRpP#.',
    '.#PppRPPPPRpPP#.',
    '..##ppRRRRpP##..',
    '....##PPPP##....',
    '......####......',
  ],
  pin: [
    '........###.....',
    '.......#ppr#....',
    '.......#pwrr#...',
    '......##rprrr#..',
    '....##prrrrrrR#.',
    '...#prrrrRrrrRR#',
    '..#pwrrrRR##RRR#',
    '..#prrrRRR#.###.',
    '...#rrrRRR#.....',
    '....#rrRRRR#....',
    '...#i#RRRRR#....',
    '..#wiS#####.....',
    '..#is#..........',
    '.#is#...........',
    '#s##............',
    '##..............',
  ],
  fox: [
    '##............##',
    '#o##........##o#',
    '#Yto##....##otY#',
    '#owto######otwo#',
    '.#wooYYoooooow#.',
    '.#ooYYoooooooO#.',
    '.#oYoooooooooO#.',
    '#wooo#oooo#ooow#',
    '#wwwo#oooo#owww#',
    '.#wwwwoooowwww#.',
    '..#iwwwOOwwwi#..',
    '...##ww##ww##...',
    '.....#w##w#.....',
    '......####......',
  ],
  pot: [
    '......####......',
    '.....#SSsS#.....',
    '....########....',
    '..##wiiiiiis##..',
    '.#wwiiiiiiiiss#.',
    '.##############.',
    '###prrrrrrrrR###',
    '#S#rwprrrrrrR#S#',
    '###rpprrrrrrR###',
    '..#rprrrrrrrR#..',
    '..#rrrrrrrrRR#..',
    '...#RRRRRRRR#...',
    '....########....',
  ],
  sun: [
    '.......##.......',
    '..#....YY....#..',
    '.#y#........#y#.',
    '..#Y..####..Y#..',
    '.....#lyyy#.....',
    '....#llyyyy#....',
    '...#lyyyyyyY#...',
    '#Y.#yy#yy#yY#.Y#',
    '#Y.#yy#yy#yY#.Y#',
    '...#yppyyppY#...',
    '....#yy##yY#....',
    '.....#YYYY#.....',
    '..#Y..####..Y#..',
    '.#y#........#y#.',
    '..#....YY....#..',
    '.......##.......',
  ],
  cup: [
    '..##########....',
    '.#wwiiiiiiis#...',
    '#wiBBBBBBBBis#..',
    '#wBbbbbbbbbBs##.',
    '#awiiiiiiiiuaau#',
    '#uuaaaaaaauU##U#',
    '#uwuuuuuuuU#.#U#',
    '#uauwwuwwuU##uU#',
    '#uuuwwwwwuUuuU#.',
    '.#uuuwwwuUU###..',
    '.#uuuuwuuUU#....',
    '..#UUUUUUU#.....',
    '...#######......',
  ],
  jam: [
    '...##########...',
    '..#wrrwwrrwwr#..',
    '..#rwwrrwwrrw#..',
    '..#RRRRRRRRRR#..',
    '...#wiiiiiis#...',
    '..#wprrrrrrRs#..',
    '.#wprrrrrrrRRs#.',
    '.#irccccccccRs#.',
    '.#irccgGggccRs#.',
    '.#irccrrrrccRs#.',
    '.#ircryrryrcRs#.',
    '.#irccrrrRccRs#.',
    '.#ircccrRcccRs#.',
    '.#irccccccccRs#.',
    '.#iRRRRRRRRRRs#.',
    '..#iiiiiiiiss#..',
    '...##########...',
  ],
  van: [
    '..##########......',
    '.#lyyyyyyyyy##....',
    '#yyyyyyyyyyyyY#...',
    '#y#####y###Y#u#...',
    '#y#waa#y#wa#Y#u#..',
    '#y#auu#y#au#Y#uU#.',
    '#y#####y####Y####.',
    '#yyyyyyyYyy#YyyyY#',
    '#yyyyyyyYyy#Yyycw#',
    '#OOOOOOOOOOOOOOOY#',
    '#YY###YYYYYY###YY#',
    '.##SsS######SsS##.',
    '..#Sis#....#Sis#..',
    '...###......###...',
  ],
  zip: [
    '##..........##',
    '#U##......##U#',
    '#uu##....##uu#',
    '.#Uis#..#siU#.',
    '.#uU#i##i#Uu#.',
    '..#u######u#..',
    '..#U#wiiS#U#..',
    '..#u#i##s#u#..',
    '..#U#i##s#U#..',
    '..#u#isss#u#..',
    '..#U######U#..',
    '..#uuww#uuU#..',
    '..#uu#isuuU#..',
    '..#uuww#uuU#..',
    '..#uu#isuuU#..',
    '..#uuww#uuU#..',
    '..##########..',
  ],
  yak: [
    '.#............#.',
    '#c#..........#c#',
    '#ct#..####..#tc#',
    '#ct###bbtb###tc#',
    '.#tc#tbtbtb#ct#.',
    '..##btbtbbbb##..',
    '.#bbbbbBbbBbbb#.',
    '#btBbbBbbBbBBtb#',
    '.##B#bBbBbB#B##.',
    '..#B##bBBb##B#..',
    '..#BbcctttcbB#..',
    '..#BtcccccttB#..',
    '..#BtBttttBtb#..',
    '...#BttttttB#...',
    '...#bBBBBBBb#...',
    '....#B#bb#B#....',
    '.....#.##.#.....',
  ],
  fish: [
    '......###.......',
    '.....#Yyo#......',
    '....######......',
    '..##lyyYow##..##',
    '.#lyyyYoowoO##y#',
    '#ly##yYowwoOoyY#',
    '#yy##yYowwoOOY#.',
    '#yyyyyYowwoOoyY#',
    '.#YyyyYowwoO##o#',
    '..##YYYowo##..##',
    '....######......',
    '......#oY#......',
    '.......##.......',
  ],
  ship: [
    '......##..........',
    '.....#ii#..##.....',
    '......##..#is#....',
    '........##.##.....',
    '.....###RR###.....',
    '.....#r#rr#r#.....',
    '....##########....',
    '...#wwwwwwwwwi#...',
    '...#wuuwuuwuui#...',
    '..#wwwwwwwwwwwi#..',
    '##################',
    '#UuuuuuuuuuuuuuUd#',
    '.#UdwdwdwdwdwdUd#.',
    '..#RRrrrrrrrrRR#..',
    '...############...',
    '.aa..aaa..aaa..aa.',
    'uuUuuUUUuuUUUuuUUu',
  ],
  chick: [
    '......##.##.....',
    '.....#yy#y#.....',
    '....##lyyy##....',
    '...#llyyyyyY#...',
    '..#llyyyyyyyY#..',
    '..#lyyyyyyyyY#..',
    '..#yy#yyyy#yY#..',
    '..#yy#yOOy#yY#..',
    '.#yyppOooOppYY#.',
    '#lyyyyyOOyyyyYY#',
    '#yyYyyyyyyyyYyY#',
    '.##YyyyyyyyyY##.',
    '...#YYYYYYYY#...',
    '....########....',
    '.....O....O.....',
    '....OO....OO....',
  ],
  ring: [
    '.....######.....',
    '....#waaawu#....',
    '...#waawauuU#...',
    '...#auuuuuuU#...',
    '....#uUauUU#....',
    '.....#UaUU#.....',
    '....##dUUd##....',
    '...#ly####yY#...',
    '..#lyY#..#YyY#..',
    '.#lyY#....#YyY#.',
    '.#ly#......#yY#.',
    '.#yy#......#yY#.',
    '.#yyY#....#yyY#.',
    '..#Yyy####yyY#..',
    '...#YyyyyyyY#...',
    '....##YYYY##....',
    '......####......',
  ],
  frog: [
    '..####....####..',
    '.#mmgg#..#mmgg#.',
    '#mgwwwg##gwwwgg#',
    '#mgw##gggg##wgg#',
    '#ggw##gggg##wgG#',
    '.#gggggggggggG#.',
    '#mggggggggggggG#',
    '#gppg######gppG#',
    '.#ggmccccccmgG#.',
    '..##cccccccc##..',
    '.#mg#cccccc#gg#.',
    '#mgG#gccccg#Ggg#',
    '#gG#gg#cc#gg#GG#',
    '.##ggg####ggg##.',
    '...###....###...',
  ],
  flag: [
    '.###............',
    '.#ly#.####.....#',
    '.#####prrr##..##',
    '.#s#pprrrrrr##R#',
    '.#s#prryrrrrrrR#',
    '.#s#rryyyrrrrrR#',
    '.#s#rrryrrrrrrR#',
    '.#s#rrrRRRRrrrR#',
    '.#s#RR####RrrrR#',
    '.####.....##RR#.',
    '.#s#........##..',
    '.#s#............',
    '.#s#............',
    '.#s#............',
    '#SSS#...........',
    '#####...........',
  ],
  desk: [
    '....############..',
    '...#cttttttttttb#.',
    '..#ctttttttttttb#.',
    '.#ctttttttttttttb#',
    '#cttttttttttttttb#',
    '##################',
    '#bbbbbbbbbbbbbbbB#',
    '##################',
    '.#t#.....#tttttb#.',
    '.#b#.....#tc##tb#.',
    '.#b#.....#bbbbbB#.',
    '.#b#.....########.',
    '.#b#.........#b#..',
    '.#B#.........#B#..',
    '.###.........###..',
  ],
  milk: [
    '....########....',
    '....#auuuuU#....',
    '....########....',
    '...#iwwwwwwi#...',
    '..#iwwwwwwwis#..',
    '.#iwwwwwwwiiss#.',
    '.##########sss#.',
    '.#wwwwwwwi#iis#.',
    '.#wwwwauwi#iis#.',
    '.#wwwaauUi#iis#.',
    '.#wwuwwuuU#iis#.',
    '.#wwuaauuU#iis#.',
    '.#wwwuuuUi#iiU#.',
    '.#wwwwwwwi#uUd#.',
    '.#aauuuuuU#Udd#.',
    '.#uuUUUUUd#d##..',
    '.###########....',
  ],
  cake: [
    '....Y......Y....',
    '...#ly#..#ly#...',
    '....##....##....',
    '...#au#..#Pr#...',
    '...#wu#..#wr#...',
    '..##au####Pr##..',
    '.#wwwwwwwwwwwi#.',
    '#wwrpwwrrwwprwi#',
    '#wwrrwwRRwwrrwi#',
    '#iwiiwwwwiiwwii#',
    '#tiittiittiiitt#',
    '#cccttttccccctt#',
    '#PrrrrrrrrrrrPR#',
    '#cccccccccccctt#',
    '#ttttttttttttbb#',
    '.##############.',
  ],
  kite: [
    '.......##.......',
    '.....##ry##.....',
    '...##pr#yyy##...',
    '.##pprr#lyyyy##.',
    '#prrrrr#yyyyyyY#',
    '.##############.',
    '..#auuu#mmggg#..',
    '...#aau#mgGg#...',
    '....#uu#ggG#....',
    '.....#u#gG#.....',
    '......#gG#......',
    '.......##.......',
    '.......#..r.r...',
    '........##RrR...',
    '..........r#r...',
    '...........#....',
    '........yy#.....',
    '.......Y#Y......',
  ],
  bike: [
    '.............####...',
    '............#s#.....',
    '....####.....#s#....',
    '.....#s#.....#r#....',
    '......#rrrrrr#r#....',
    '......r#....r.r.....',
    '..####.r...r..####..',
    '.#siis#r..r..#siis#.',
    '#s..r..#rr..#sr...s#',
    '#i.r...#r...#i.r..i#',
    '#i.#rrrr#y#.#i.#..i#',
    '#s.....#.#..#s....s#',
    '.#siis#..##..#siis#.',
    '..####........####..',
  ],
  bone: [
    '..........###...',
    '.........#www#..',
    '.........#www##.',
    '.........#wwwww#',
    '........#wwwwwi#',
    '.......#wwwwii#.',
    '......#wwwi###..',
    '.....#wwwi#.....',
    '....#wwwi#......',
    '..##wwwi#.......',
    '.#wwwwi#........',
    '#wwwwwi#........',
    '#wwwwwwi#.......',
    '.##iwwwi#.......',
    '...#iii#........',
    '....###.........',
  ],
  tree: [
    '......####......',
    '....##mmmg##....',
    '...#mmmmmggg#...',
    '..#mmggrrgggG#..',
    '..#mgggRrgggG#..',
    '.#mmgggggggggG#.',
    '#mmggggggggrrgG#',
    '#mgrrggggggRRgG#',
    '#ggRRggggggggGG#',
    '.#ggggbgggbgGG#.',
    '..##GGGbgbGG##..',
    '....###tb###....',
    '......#tb#......',
    '......#tb#......',
    '.....#ttbb#.....',
    '...##bbbbbb##...',
    '...##########...',
  ],
  boat: [
    '.......##.......',
    '.......#r##.....',
    '......##rrr#....',
    '.....#w####.....',
    '....#ww#b##.....',
    '...#wwi#b#y#....',
    '..#wwwi#b#yy#...',
    '.#wwwii#b#yyy#..',
    '#wwwwii#b#yyYY#.',
    '.#######b######.',
    '.......#b#......',
    '################',
    '#roorrrrrrrrrRR#',
    '.#rrwwwwwwwwrR#.',
    '..#RRRRRRRRRR#..',
    '...##########...',
    '.auuuaauuuaauuu.',
  ],
  moon: [
    '......####......',
    '....##lyyY#.....',
    '...#llyyY#......',
    '..#llyyY#....y..',
    '.#llyyY#....yly.',
    '.#lyyyY#.....y..',
    '#llyyyY#........',
    '#lyy#yY#........',
    '#lyy#yyY#.......',
    '#yypyyyyY##...##',
    '.#yy#yy#yYY###Y#',
    '.#yyy##yyyyyyyY#',
    '..#yyyyyyyyyyyY#',
    '...#YyyyyyyyYY#.',
    '....##YYYYYY##..',
    '......######....',
  ],
  rain: [
    '......#####.....',
    '....##iiiii#....',
    '...#iwwiiiis#...',
    '..##iwiiiiiis##.',
    '.#wwiiiiiiiiiis#',
    '#wiiiiiiiiiiiis#',
    '#iiiiiiiiiiiiss#',
    '.#ssssssssssss#.',
    '..############..',
    '................',
    '...U....U....U..',
    '..au...au...au..',
    '..U....U....U...',
    '.....U....U.....',
    '....au...au.....',
    '....U....U......',
  ],
  star: [
    '.......##.......',
    '......#ly#......',
    '......#ly#......',
    '.....#llyY#.....',
    '.....#lyyY#.....',
    '.####lyyyyY####.',
    '#lllyyyyyyyyyyY#',
    '.#yyyy#yy#yyyY#.',
    '..#yyy#yy#yyY#..',
    '...#yppyyppY#...',
    '...#yyy##yyY#...',
    '...#yyyyyyyY#...',
    '..#lyyyYYyyyY#..',
    '..#yyyY##YyyY#..',
    '..#yyY#..#YyY#..',
    '...###....###...',
  ],
  fork: [
    '###.###.###',
    '#w#.#w#.#w#',
    '#i#.#i#.#i#',
    '#i#.#i#.#i#',
    '#i#.#i#.#i#',
    '#i###i###i#',
    '#iwwwwwwws#',
    '.#wiiiiis#.',
    '..##iis##..',
    '....#i#....',
    '....#i#....',
    '...#####...',
    '...#auU#...',
    '...#auU#...',
    '...#auU#...',
    '...#uuU#...',
    '....###....',
  ],
  bird: [
    '......##.##.....',
    '.....#aU#u#.....',
    '....##auuu##....',
    '...#aauuuuuu#...',
    '...#auuuuwwU#...',
    '...#uuuuu##u##..',
    '...#uuuup##uyy#.',
    '...#uuuuupp#YYY#',
    '##.#uUUUuiww###.',
    '#u##UuuuUiww#...',
    '#UuUuaauUiwi#...',
    '.#UUuuuUiwi#....',
    '..##UUUiii#.....',
    '....######......',
    '.....O..O.......',
    '.....OO.OO......',
  ],
  book: [
    '...#####.#####...',
    '..#wwwww#wwwww#..',
    '.#wwwwww#wwwwwi#.',
    '##wsswww#wwsswi##',
    '#Uwwwwww#wwwwwiU#',
    '#Uwssssw#wssswiU#',
    '#Uwwwwww#wwwwwiU#',
    '#Uwsswww#wssswiU#',
    '#Uwwwwww#wwwwwiU#',
    '#Uwiiiii#iiiiiiU#',
    '#Uii####i####iiU#',
    '#U##UUUrRrUUU##U#',
    '###...#rRr#...###',
    '......#r#r#......',
  ],
  cow: [
    '...##......##...',
    '..#ct#....#tc#..',
    '..#tt######tt#..',
    '.###SSSwwwww###.',
    '#ww#SSSwwwwi#SS#',
    '#pp#SSwwwwSS#pp#',
    '.##wSSwwwwSSS##.',
    '..#w##wwww##S#..',
    '..#w##wwww##S#..',
    '.#wwwwwwwwwwiS#.',
    '.#wiPPPPPPPPii#.',
    '..#PppppppppP#..',
    '..#p#pppppp#p#..',
    '..#PppppppppP#..',
    '...#PPPPPPPP#...',
    '....########....',
  ],
  coin: [
    '.....######.....',
    '...##llyyyy##...',
    '..#lllyyyyyYY#..',
    '.#llYYYYYYYYYY#.',
    '.#lyYyyyyyyYoY#.',
    '#lyYyyylyyyyYoY#',
    '#lyYyylllyyyYoY#',
    '#lyYlllllllyYoY#',
    '#yyYylllllyyYoY#',
    '#yyYyllYllyyYoY#',
    '#yyYylyyylyyYoY#',
    '.#yyYyyyyyyYoY#.',
    '.#YyyooooooyYy#.',
    '..#YyyyyyyyyY#..',
    '...##YYYYYY##...',
    '.....######.....',
  ],
  toy: [
    '..###......###..',
    '.#tbb######bbt#.',
    '#tbBbtcttttbBbt#',
    '#tbBttttttttBbt#',
    '.##tttttttttb##.',
    '..#tt#tcct#tt#..',
    '..#tt#c##c#tb#..',
    '..#tppccccppb#..',
    '...#btccccbb#...',
    '..##b#rRRr#b##..',
    '.#ttt#rRRr#ttb#.',
    '.#ttbtcccctbtb#.',
    '..##ttccccbb##..',
    '.#tttbccccbttt#.',
    '#tccctbbbbtccct#',
    '#tcccb####bcccb#',
    '.#bbb#....#bbb#.',
    '..###......###..',
  ],
  cloud: [
    '......#####.....',
    '.....#wwwww#....',
    '....#wwwwwii#...',
    '..##wwwwwwwi##..',
    '.#wwwwwwwwwwwi#.',
    '#wwwwwwwwwwwwwi#',
    '#wwww#wwww#wwwi#',
    '#wwww#wwww#wwii#',
    '#iwppww##wwppii#',
    '.#iiwwwwwwwiis#.',
    '..##iiiiiiis##..',
    '....#######.....',
  ],
  queen: [
    '........r........',
    '..#....#y#....#..',
    '..#y#.#yly#.#y#..',
    '..#ly#yyyyy#yY#..',
    '...#yyyuUuyyY#...',
    '...#YYYYYYYYY#...',
    '..#b#########b#..',
    '.#btbtttbbtttbb#.',
    '.#bbttcccccttbb#.',
    '.#btt#ccccc#ctb#.',
    '.#btc#ccccc#ctb#.',
    '.#bcppcccccppcb#.',
    '.#ybcccrrrcccty#.',
    '.#bb#ccccccc#bb#.',
    '..##V#ccccc#V##..',
    '..#vvV#w#w#Vvv#..',
    '.#vvVVVyyyVVVvv#.',
    '.###############.',
  ],
  box: [
    '......####......',
    '....##tccc##....',
    '..##tttccctt##..',
    '##ttttttcccttt##',
    '#cttttttttccctb#',
    '#t##tttttttcc#b#',
    '#ttt##tttt##ccb#',
    '#ctttt####bbccb#',
    '#cttttt#bbbbccb#',
    '#cttttt#bbbbbbb#',
    '#cttttt#bbbbbbB#',
    '#tttttt#bbbbBB##',
    '.##tttt#bbBB##..',
    '...##tt#bb##....',
    '.....#####......',
  ],
  wheel: [
    '.....######.....',
    '...##SSSSSS##...',
    '..#SsSSSSSSSS#..',
    '.#SsS######SSS#.',
    '.#sS#wiSSiw#SS#.',
    '#Ss#wiissiiw#SS#',
    '#SS#iSiwwiSi#SS#',
    '#SS#sswYYwss#SS#',
    '#SS#sswYYwss#SS#',
    '#SS#iSiwwiSi#SS#',
    '#SS#wiissiiw#SS#',
    '.#SS#wiSSiw#SS#.',
    '.#SSS######SSS#.',
    '..#SSSSSSSSSS#..',
    '...##SSSSSS##...',
    '.....######.....',
  ],
  sock: [
    '......#########.',
    '.....#wwwwwwwii#',
    '.....#wiiwiwiii#',
    '.....#iiiiiiiis#',
    '......#rrrrrrR#.',
    '......#pprrrrR#.',
    '......#wwwwwwi#.',
    '......#prrrrrR#.',
    '......#wwwwwwi#.',
    '.....#prrrrrRR#.',
    '....#prrrrriii#.',
    '..##prrrrrriis#.',
    '.#wwirrrrrrii#..',
    '#wwwiirrrRR##...',
    '#wwwwirRR##.....',
    '.#iiiRR##.......',
    '..#####.........',
  ],
  sheep: [
    '.....##..##.....',
    '...##ww##ww##...',
    '..#wwwwwwwwwi#..',
    '.#wwwwwwwwwwwi#.',
    '.#wwiiwwwwiiwi#.',
    '##iiSSiiiiSSii##',
    '#SpSSSSSSSSSSpS#',
    '.##Sw#SSSS#wS##.',
    '.#wSw#SSSS#wSi#.',
    '#wwSSSccccSSSwi#',
    '#iwSScc##ccSSii#',
    '.#iiSSc##cSSii#.',
    '.#wiSSSSSSSSii#.',
    '..#iwwSSSSwii#..',
    '...##iwwwwi##...',
    '.....######.....',
  ],
  bath: [
    '.............###..',
    '............#wis#.',
    '....##......#s#s#.',
    '...#wi#.....#s#s#.',
    '....##..##...a#s#.',
    '..##..##wi#...#s#.',
    '.#ww##wwww##..#s#.',
    '.#wwwwwwwwww###s#.',
    '##################',
    '#waaaaaaaaaaaaaau#',
    '.################.',
    '.#wwiiiiiiiiiiiu#.',
    '..#wwiiiiiiiiiu#..',
    '..#iiiiiiiiiiuu#..',
    '...#uuuuuuuuuu#...',
    '....##########....',
    '....#S#....#S#....',
    '....###....###....',
  ],
  chair: [
    '...##########...',
    '..#cttttttttb#..',
    '..#tttttttttb#..',
    '..#bbbbbbbbbb#..',
    '..#t########b#..',
    '..#t#......#b#..',
    '..#t#......#b#..',
    '..#t########b#..',
    '..#prrrrrrrrR#..',
    '.#prrrrrrrrrRR#.',
    '#prrrrrrrrrrRRR#',
    '#bbbbbbbbbbbbbb#',
    '.##############.',
    '.#t#b#....#b#t#.',
    '.#b###....###b#.',
    '.#b#........#b#.',
    '.###........###.',
  ],
  spoon: [
    '.........####...',
    '........#wwwi#..',
    '.......#wwiiis#.',
    '......#wwiiiis#.',
    '......#wiiisss#.',
    '......#iiisss#..',
    '......#iisss#...',
    '.....#wi####....',
    '....#wi#........',
    '...#wi#.........',
    '..#auU#.........',
    '.#auU#..........',
    '#aau#...........',
    '#auU#...........',
    '.###............',
  ],
}

// 首次出现时合并横向同色格，按颜色缓存 [起列, 终列, 行]，动画重绘时每色只设一次 fillStyle。
const cache = new Map<string, [string, number[]][]>()

function layersFor(word: string, rows: string[]) {
  const cached = cache.get(word)
  if (cached) return cached
  const runs: Record<string, number[]> = {}
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length;) {
      const start = i
      const key = row[i++]
      while (row[i] === key) i++
      if (key === '.') continue
      const color = colors[key]
      if (!runs[color]) runs[color] = []
      runs[color].push(start, i, j)
    }
  })
  const layers = Object.entries(runs)
  cache.set(word, layers)
  return layers
}

const fins = new Set('crab eel clam shark shell fin seal whale ray cod shrimp squid duck'.split(' '))
const beasts = new Set('cub pup hen bee ant moth'.split(' '))
const balls = new Set('ball kick goal team game run jump swim bat net race hop foot pass hoop pool'.split(' '))
const rides = new Set('car bus cab rail lamp'.split(' '))

function drawCatch(ctx: CanvasRenderingContext2D, word: string, x: number, y: number, size: number) {
  const s = size / 16
  const block = (dx: number, dy: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x + dx * s), Math.round(y + dy * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)))
  }
  if (fins.has(word)) {
    block(-6, -3, 10, 6, '#3aa0d8')
    block(4, -2, 4, 4, '#1d6f9a')
    block(-2, -5, 2, 2, '#fff6d8')
    return true
  }
  if (beasts.has(word)) {
    block(-4, -2, 8, 6, word === 'bee' ? '#e7b14a' : '#c4844e')
    block(-2, -6, 4, 4, '#8a5a32')
    if (word === 'bee' || word === 'moth' || word === 'ant') block(-7, -4, 3, 3, '#fff6d8')
    return true
  }
  if (balls.has(word)) {
    const color = word === 'hoop' ? '#e15b45' : word === 'pool' ? '#3aa0d8' : '#f4f7fb'
    block(-4, -4, 8, 8, color)
    block(-1, -1, 2, 2, '#50343a')
    return true
  }
  if (rides.has(word)) {
    if (word === 'lamp') {
      block(-1, -2, 2, 10, '#6b4428')
      block(-3, -6, 6, 4, '#ffd25a')
    } else if (word === 'rail') {
      block(-7, 2, 14, 2, '#6b4428')
      block(-5, -4, 10, 6, '#4b609b')
    } else {
      block(-7, -3, 14, 6, word === 'bus' ? '#e7b14a' : '#c4554a')
      block(-5, -6, 6, 3, '#8ec8e8')
      block(-5, 2, 3, 3, '#34506a')
      block(3, 2, 3, 3, '#34506a')
    }
    return true
  }
  return false
}

const swatch: Record<string, string> = { red: '#e15b45', blue: '#3aa0d8', green: '#3aa06a', pink: '#f477a0', black: '#302741', white: '#fffefa', yellow: '#ffd25a', orange: '#f0a020' }
const tally: Record<string, string> = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' }

function drawLesson(ctx: CanvasRenderingContext2D, word: string, x: number, y: number, size: number) {
  const s = size / 16
  const block = (dx: number, dy: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x + dx * s), Math.round(y + dy * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)))
  }
  if (swatch[word]) {
    block(-6, -6, 12, 12, swatch[word])
    block(-6, -6, 12, 2, '#fff6d8')
    return true
  }
  if (tally[word]) {
    block(-6, -7, 12, 14, '#fff4d1')
    ctx.fillStyle = '#50343a'
    ctx.font = `bold ${Math.max(10, Math.round(size * 0.55))}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(tally[word], x, y + 1)
    return true
  }
  if (word === 'mom' || word === 'dad' || word === 'kid' || word === 'grandma' || word === 'grandpa' || word === 'sister' || word === 'brother' || word === 'friend' || word === 'teacher') {
    block(-3, -7, 6, 5, word === 'dad' || word === 'grandpa' || word === 'brother' ? '#c4844e' : '#f0c16a')
    block(-4, -2, 8, 8, word === 'kid' || word === 'friend' ? '#3aa0d8' : word === 'teacher' ? '#4b609b' : '#e15b45')
    return true
  }
  if (word === 'apple' || word === 'flower' || word === 'ruler' || word === 'pencil' || word === 'eye' || word === 'ear') {
    if (word === 'apple') { block(-5, -4, 10, 10, '#e15b45'); block(-1, -7, 2, 3, '#3aa06a') }
    else if (word === 'flower') { block(-2, -1, 4, 8, '#3aa06a'); block(-5, -6, 10, 6, '#f477a0') }
    else if (word === 'ruler') { block(-7, -2, 14, 4, '#ffd25a'); block(-5, -1, 1, 2, '#50343a'); block(-1, -1, 1, 2, '#50343a'); block(3, -1, 1, 2, '#50343a') }
    else if (word === 'pencil') { block(-6, -2, 10, 4, '#ffd25a'); block(4, -2, 3, 4, '#e15b45') }
    else if (word === 'eye') { block(-6, -3, 12, 6, '#fffefa'); block(-2, -2, 4, 4, '#3aa0d8') }
    else { block(-4, -6, 8, 10, '#f0c16a'); block(-2, -3, 4, 5, '#e7c07a') }
    return true
  }
  if (word === 'dog') {
    block(-6, -2, 10, 6, '#c4844e')
    block(3, -5, 5, 5, '#8a5a32')
    block(-5, 3, 2, 3, '#6b4428')
    block(2, 3, 2, 3, '#6b4428')
    return true
  }
  if (word === 'sad' || word === 'glad') {
    block(-6, -6, 12, 12, '#ffd25a')
    block(-3, -2, 2, 2, '#50343a')
    block(2, -2, 2, 2, '#50343a')
    block(-3, 3, 6, 2, word === 'glad' ? '#e15b45' : '#50343a')
    return true
  }
  if (word === 'snow' || word === 'wind' || word === 'hot' || word === 'cold') {
    if (word === 'snow') { block(-5, -5, 4, 4, '#fffefa'); block(1, -2, 4, 4, '#d4edff'); block(-2, 2, 4, 4, '#fffefa') }
    else if (word === 'wind') { block(-7, -3, 12, 2, '#8ec8e8'); block(-5, 1, 12, 2, '#3aa0d8'); block(-7, 5, 10, 2, '#8ec8e8') }
    else if (word === 'hot') { block(-4, -4, 8, 8, '#ffd25a'); block(-1, -7, 2, 3, '#e15b45') }
    else { block(-5, -5, 10, 10, '#8ec8e8'); block(-2, -2, 4, 4, '#fffefa') }
    return true
  }
  if (word === 'clock' || word === 'day' || word === 'night' || word === 'week') {
    block(-6, -6, 12, 12, word === 'night' ? '#34506a' : '#fff4d1')
    block(-1, -4, 2, 5, word === 'night' ? '#ffd25a' : '#50343a')
    block(-1, -1, 4, 2, word === 'night' ? '#ffd25a' : '#50343a')
    return true
  }
  if (word === 'farm') {
    block(-7, -1, 14, 8, '#c4554a')
    block(-4, -6, 8, 5, '#e7b14a')
    return true
  }
  if (word === 'bread' || word === 'fruit') {
    block(-6, -3, 12, 8, word === 'bread' ? '#e7c07a' : '#e15b45')
    block(-3, -6, 6, 3, word === 'bread' ? '#c4844e' : '#3aa06a')
    return true
  }
  if (word === 'shop' || word === 'home' || word === 'room' || word === 'park') {
    block(-7, -2, 14, 9, word === 'park' ? '#3aa06a' : '#c4554a')
    block(-3, 1, 6, 6, '#6b4428')
    block(-8, -6, 16, 4, '#e7b14a')
    return true
  }
  if (word === 'coat' || word === 'dress' || word === 'shoe') {
    block(-5, -6, 10, 12, word === 'dress' ? '#f477a0' : word === 'shoe' ? '#6b4428' : '#4b609b')
    return true
  }
  if (word === 'tall' || word === 'short') {
    block(-2, word === 'tall' ? -8 : -3, 4, word === 'tall' ? 14 : 8, '#3aa0d8')
    return true
  }
  if (word === 'stop' || word === 'safe' || word === 'quiet' || word === 'help' || word === 'job' || word === 'read' || word === 'sing' || word === 'left' || word === 'right') {
    block(-6, -6, 12, 12, word === 'stop' ? '#e15b45' : '#ffd25a')
    block(-3, -1, 6, 2, '#50343a')
    return true
  }
  return false
}

/** 以 (x, y) 为中心绘制；直接在调用方的坐标系内对齐像素边界。 */
function drawProduce(ctx: CanvasRenderingContext2D, word: string, x: number, y: number, size: number) {
  let n = 0
  for (const ch of word) n = (n * 33 + ch.charCodeAt(0)) >>> 0
  const body = ['#e15b45', '#f0a020', '#7dce55', '#c4554a', '#e7c07a', '#f15a6a', '#8ec85d', '#d45a8a'][n % 8]
  const s = size / 16
  const block = (dx: number, dy: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x + dx * s), Math.round(y + dy * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)))
  }
  const shape = n % 3
  if (shape === 1) {
    block(-6, -7, 12, 5, '#2f7a3a')
    block(-4, -3, 8, 7, body)
  } else if (shape === 2) {
    block(-3, -8, 6, 12, body)
    block(-5, -9, 10, 3, '#2f7a3a')
  } else {
    block(-5, -4, 10, 10, body)
    block(-2, -8, 4, 4, '#2f7a3a')
    block(-1, -3, 2, 2, '#fff6d8')
  }
}

export function drawItem(ctx: CanvasRenderingContext2D, word: string, x: number, y: number, size: number, letterFallback = false): void {
  const rows = art[word]
  if (!(size > 0)) return
  if (!Array.isArray(rows)) {
    if (drawCatch(ctx, word, x, y, size) || drawLesson(ctx, word, x, y, size)) return
    // Abstract course words get a letter stamp, never a random vegetable.
    if (!letterFallback) return drawProduce(ctx, word, x, y, size)
    ctx.fillStyle = ['#377d79', '#8c4f76', '#4764a2'][word.charCodeAt(0) % 3]
    ctx.fillRect(x - size / 2, y - size / 2, size, size)
    ctx.fillStyle = '#fff4d5'
    ctx.font = `bold ${Math.round(size * .72)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(word.charAt(0).toUpperCase(), x, y)
    return
  }
  const width = rows[0].length
  const height = rows.length
  const scale = size / Math.max(width, height)
  const left = Math.ceil(x - width * scale / 2)
  const top = Math.ceil(y - height * scale / 2)
  const dx = (Math.floor(x + width * scale / 2) - left) / width
  const dy = (Math.floor(y + height * scale / 2) - top) / height
  if (dx <= 0 || dy <= 0) return
  ctx.save()
  try {
    for (const [color, runs] of layersFor(word, rows)) {
      ctx.fillStyle = color
      for (let i = 0; i < runs.length; i += 3) {
        const x0 = Math.round(runs[i] * dx)
        const x1 = Math.round(runs[i + 1] * dx)
        const y0 = Math.round(runs[i + 2] * dy)
        const y1 = Math.round((runs[i + 2] + 1) * dy)
        ctx.fillRect(left + x0, top + y0, x1 - x0, y1 - y0)
      }
    }
  } finally {
    ctx.restore()
  }
}
