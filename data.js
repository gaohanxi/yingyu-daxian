/* 初一英语学习系统 —— 数据层
   教材：人教版 2024 新版 七年级上册（Starter 1-3 + Unit 1-7）
   词块按主题归类，跨单元通用；以孩子手上教材词表为准。 */

/* ---------------- 音标（48 个） ---------------- */
const PHONEMES = [
  {
    g: "单元音 12", note: "嘴型固定不动，长短要分清",
    items: [
      { s: "/iː/", tip: "长「衣」，嘴角向两边拉开，像微笑", words: ["see", "tree", "meet"] },
      { s: "/ɪ/", tip: "短「衣」，嘴巴放松，不要拉长", words: ["sit", "big", "this"] },
      { s: "/e/", tip: "短「哎」，嘴巴张开一半", words: ["bed", "ten", "red"] },
      { s: "/æ/", tip: "大嘴「哎」，能塞进一根手指", words: ["bad", "cat", "map"] },
      { s: "/ɑː/", tip: "长「啊」，嘴张大，舌头放平", words: ["car", "far", "park"] },
      { s: "/ʌ/", tip: "短促「阿」，像被吓一跳", words: ["cup", "bus", "under"] },
      { s: "/ɒ/", tip: "短「哦」，嘴圆但小", words: ["hot", "dog", "box"] },
      { s: "/ɔː/", tip: "长「哦」，嘴圆，声音拖长", words: ["door", "four", "ball"] },
      { s: "/ʊ/", tip: "短「乌」，嘴唇稍圆不突出", words: ["book", "good", "put"] },
      { s: "/uː/", tip: "长「乌」，嘴唇用力收圆", words: ["food", "school", "blue"] },
      { s: "/ɜː/", tip: "长「额」，舌中部抬起，嘴放松", words: ["girl", "bird", "work"] },
      { s: "/ə/", tip: "最轻的「额」，只出现在轻读音节", words: ["about", "teacher", "banana"] }
    ]
  },
  {
    g: "双元音 8", note: "两个音滑过去，前重后轻",
    items: [
      { s: "/eɪ/", tip: "「诶」滑向「衣」", words: ["name", "day", "cake"] },
      { s: "/aɪ/", tip: "「啊」滑向「衣」", words: ["bike", "my", "five"] },
      { s: "/ɔɪ/", tip: "「哦」滑向「衣」", words: ["boy", "toy", "point"] },
      { s: "/aʊ/", tip: "「啊」滑向「乌」", words: ["house", "now", "out"] },
      { s: "/əʊ/", tip: "「额」滑向「乌」", words: ["go", "no", "home"] },
      { s: "/ɪə/", tip: "「衣」滑向「额」", words: ["here", "near", "idea"] },
      { s: "/eə/", tip: "「哎」滑向「额」", words: ["there", "hair", "chair"] },
      { s: "/ʊə/", tip: "「乌」滑向「额」", words: ["sure", "tour", "poor"] }
    ]
  },
  {
    g: "爆破音 6", note: "先憋气再放气，声带不振动是清音",
    items: [
      { s: "/p/", tip: "双唇闭紧再放气，清音（手放嘴前有气）", words: ["pen", "pig", "map"] },
      { s: "/b/", tip: "同 /p/ 但声带振动，浊音", words: ["bag", "big", "job"] },
      { s: "/t/", tip: "舌尖抵上牙龈再放气，清音", words: ["ten", "tea", "cat"] },
      { s: "/d/", tip: "同 /t/ 但声带振动", words: ["dog", "day", "red"] },
      { s: "/k/", tip: "舌根抵软腭放气，清音", words: ["key", "cat", "book"] },
      { s: "/g/", tip: "同 /k/ 但声带振动", words: ["go", "bag", "girl"] }
    ]
  },
  {
    g: "摩擦音 9", note: "气流从缝隙挤出来，持续不断",
    items: [
      { s: "/f/", tip: "上齿轻咬下唇，清音", words: ["five", "fish", "leaf"] },
      { s: "/v/", tip: "同 /f/ 但声带振动", words: ["very", "love", "seven"] },
      { s: "/s/", tip: "舌尖靠近牙龈，像蛇叫，清音", words: ["see", "sit", "bus"] },
      { s: "/z/", tip: "同 /s/ 但声带振动，像蜜蜂", words: ["zoo", "is", "bags"] },
      { s: "/θ/", tip: "舌尖轻放在上下齿之间，清音（咬舌）", words: ["think", "three", "mouth"] },
      { s: "/ð/", tip: "同 /θ/ 但声带振动（咬舌浊）", words: ["this", "that", "mother"] },
      { s: "/ʃ/", tip: "双唇前突，像让人安静「嘘」", words: ["she", "ship", "fish"] },
      { s: "/ʒ/", tip: "同 /ʃ/ 但声带振动", words: ["measure", "usually", "vision"] },
      { s: "/h/", tip: "像哈气，纯气流，声带不振动", words: ["hat", "he", "hello"] }
    ]
  },
  {
    g: "破擦音 6", note: "先堵住再摩擦，一气呵成",
    items: [
      { s: "/tʃ/", tip: "「吃」的清音", words: ["chair", "China", "watch"] },
      { s: "/dʒ/", tip: "「知」的浊音", words: ["job", "age", "orange"] },
      { s: "/tr/", tip: "/t/ 快速滑到 /r/", words: ["tree", "try", "train"] },
      { s: "/dr/", tip: "/d/ 快速滑到 /r/", words: ["dress", "draw", "dream"] },
      { s: "/ts/", tip: "「次」，多在名词复数词尾", words: ["cats", "sits", "hats"] },
      { s: "/dz/", tip: "「兹」，多在复数词尾", words: ["beds", "needs", "hands"] }
    ]
  },
  {
    g: "鼻音 · 边音 · 半元音 7", note: "鼻音走鼻腔，边音走舌侧，半元音像元音起头",
    items: [
      { s: "/m/", tip: "双唇闭，声音从鼻子出", words: ["man", "mum", "come"] },
      { s: "/n/", tip: "舌尖抵牙龈，声音从鼻子出", words: ["no", "name", "ten"] },
      { s: "/ŋ/", tip: "舌根抵软腭，像「嗯」的后鼻音", words: ["sing", "long", "English"] },
      { s: "/l/", tip: "舌尖抵牙龈，气流从舌两侧出", words: ["leg", "like", "school"] },
      { s: "/r/", tip: "舌尖卷起但不碰到上膛", words: ["red", "run", "right"] },
      { s: "/w/", tip: "双唇收圆，像 /uː/ 的起头", words: ["we", "want", "water"] },
      { s: "/j/", tip: "像 /iː/ 的起头，很短", words: ["yes", "you", "new"] }
    ]
  }
];

/* 最小对立对：练耳朵，每天读一遍 */
const MINIMAL_PAIRS = [
  ["ship", "sheep"], ["bad", "bed"], ["think", "sink"],
  ["walk", "work"], ["full", "fool"], ["light", "right"],
  ["cat", "cut"], ["bag", "bug"], ["sheep", "shop"],
  ["three", "tree"], ["west", "vest"], ["cheap", "jeep"]
];

/* ---------------- 自然拼读（Phonics）：见词能读 ---------------- */
const PHONICS = [
  {
    g: "元音字母 · 一个字母两种读法",
    note: "被辅音「关住」就读短音；结尾加个不发音的 e「开门」，就读字母本音。规律只有这一条。",
    items: [
      { p: "a", ipa: "/æ/", words: ["cat", "map", "bag"], tip: "大嘴「哎」，嘴巴要向两边撑开" },
      { p: "a…e", ipa: "/eɪ/", words: ["name", "cake", "game"], tip: "结尾 e 不发音，只负责把 a 拉长成「A」" },
      { p: "e", ipa: "/e/", words: ["bed", "pen", "red"], tip: "嘴张开一半，短「哎」" },
      { p: "e…e", ipa: "/iː/", words: ["he", "she", "these"], tip: "开音节里的 e 反而读长「衣」" },
      { p: "i", ipa: "/ɪ/", words: ["big", "sit", "pig"], tip: "短「衣」，别拉长，下巴放松" },
      { p: "i…e", ipa: "/aɪ/", words: ["bike", "five", "time"], tip: "i 一开门就变「爱」" },
      { p: "o", ipa: "/ɒ/", words: ["dog", "box", "hot"], tip: "短「哦」，嘴唇圆而小" },
      { p: "o…e", ipa: "/əʊ/", words: ["home", "nose", "note"], tip: "o 一开门就变「欧」" },
      { p: "u", ipa: "/ʌ/", words: ["bus", "cup", "under"], tip: "短促「阿」，像被吓一跳" },
      { p: "u…e", ipa: "/juː/", words: ["use", "cute", "music"], tip: "u 一开门就变「优」" }
    ]
  },
  {
    g: "元音组合 · 两个字母一个音",
    note: "两个元音挨在一起，通常只发一个音，而且多读「前面那个字母的名字」。",
    items: [
      { p: "ai / ay", ipa: "/eɪ/", words: ["rain", "wait", "day", "play"], tip: "a 后面跟着 i 或 y，还是读「A」" },
      { p: "ee / ea", ipa: "/iː/", words: ["see", "tree", "tea", "read"], tip: "双保险的长「衣」，笑得最开" },
      { p: "oa / ow", ipa: "/əʊ/", words: ["boat", "coat", "snow", "window"], tip: "o 的老搭档，读「欧」" },
      { p: "oo（长）", ipa: "/uː/", words: ["food", "school", "room"], tip: "长「乌」，嘴唇要往前撅出去" },
      { p: "oo（短）", ipa: "/ʊ/", words: ["book", "look", "good"], tip: "k 前面多半短促，别拖" },
      { p: "ou / ow", ipa: "/aʊ/", words: ["house", "out", "now", "how"], tip: "读「奥」，像被踩了一脚" },
      { p: "oi / oy", ipa: "/ɔɪ/", words: ["join", "boy", "point", "toy"], tip: "从「奥」滑到「衣」，一口气不停" },
      { p: "au / aw", ipa: "/ɔː/", words: ["autumn", "draw", "saw"], tip: "长长的「哦」，嘴圆" },
      { p: "igh", ipa: "/aɪ/", words: ["light", "night", "right"], tip: "gh 不发音，igh 就是「爱」" }
    ]
  },
  {
    g: "r 音节 · r 一出现，元音就变",
    note: "元音后面跟上 r，读音会被 r 带跑，这是初中最常考的一组。",
    items: [
      { p: "ar", ipa: "/ɑː/", words: ["car", "far", "park"], tip: "长「啊」，舌头往后缩" },
      { p: "or", ipa: "/ɔː/", words: ["door", "four", "sport"], tip: "长「哦」，嘴唇圆" },
      { p: "er / ir / ur", ipa: "/ɜː/", words: ["her", "girl", "turn", "bird"], tip: "三种写法一个音，短促的「额」" }
    ]
  },
  {
    g: "辅音组合 · 两个字母一个音",
    note: "辅音组合不拆开读，整块记一个声音就行。",
    items: [
      { p: "sh", ipa: "/ʃ/", words: ["she", "fish", "shop"], tip: "像「嘘——」，让人安静" },
      { p: "ch", ipa: "/tʃ/", words: ["chair", "China", "teach"], tip: "像打喷嚏「啾」" },
      { p: "th（清）", ipa: "/θ/", words: ["think", "three", "mouth"], tip: "舌尖伸到上下牙之间，只吹气" },
      { p: "th（浊）", ipa: "/ð/", words: ["this", "that", "mother"], tip: "同上，但喉咙要震" },
      { p: "ph", ipa: "/f/", words: ["phone", "photo"], tip: "ph 就是 f，别读成「p 加 h」" },
      { p: "wh", ipa: "/w/", words: ["what", "when", "white"], tip: "w 后面多个 h，还是「w」" },
      { p: "ng", ipa: "/ŋ/", words: ["sing", "long", "English"], tip: "鼻音，舌尖别碰上牙" },
      { p: "ck", ipa: "/k/", words: ["book", "black", "back"], tip: "两个字母，一个「k」" },
      { p: "qu", ipa: "/kw/", words: ["quick", "queen", "question"], tip: "q 后面一定跟 u，读「kw」" }
    ]
  },
  {
    g: "特殊规则 · 记住就少走弯路",
    note: "这几条覆盖了初中单词里最容易读错的地方。",
    items: [
      { p: "c + e/i/y", ipa: "/s/", words: ["face", "city", "nice"], tip: "后面跟 e/i/y，c 就变「s」" },
      { p: "c + 其他", ipa: "/k/", words: ["cat", "cup", "come"], tip: "其余时候 c 读「k」" },
      { p: "g + e/i/y", ipa: "/dʒ/", words: ["page", "giant", "orange"], tip: "g 后面跟 e/i/y，常读「j」" },
      { p: "y 结尾（短词）", ipa: "/aɪ/", words: ["my", "fly", "sky"], tip: "词越短，越读「爱」" },
      { p: "y 结尾（长词）", ipa: "/i/", words: ["happy", "baby", "family"], tip: "长词尾巴，读轻轻的「衣」" },
      { p: "kn / wr / mb", ipa: "/n/ /r/ /m/", words: ["knee", "write", "climb"], tip: "看得见，但不发音，别读出来" },
      { p: "tion", ipa: "/ʃn/", words: ["station", "question", "information"], tip: "长词尾巴的固定读法" },
      { p: "s / es 词尾", ipa: "/s/ 或 /z/", words: ["books", "pens", "buses"], tip: "清辅音后面读 /s/（books），浊辅音和元音后面读 /z/（pens），-ches/-shes/-ses 后面读 /ɪz/（buses）" },
  ]
  }
];

/* ---------------- 关联记忆：把单词串成网 ---------------- */
const WORD_FAMILIES = [
  {
    g: "加个尾巴，一串都会了",
    ico: "🎒",
    metaphor: "给词根背一个口袋：-ful 是装得鼓鼓的，-less 是破了洞的，-ly 是「怎么怎么样」。",
    note: "认三个尾巴，等于多认几十个词。",
    items: [
      { root: "care", zh: "关心", ipa: "/keə/", e: "🫶", scene: "你发烧了，妈妈一直摸你额头——那就是 care。",
        tip: "🎒 装满关心 = careful 小心的｜🕳️ 关心漏光了 = careless 粗心的",
        words: [
          { w: "careful", zh: "小心的", ipa: "/ˈkeəfl/", e: "🤲" },
          { w: "carefully", zh: "小心地", ipa: "/ˈkeəfəli/", e: "🚶" },
          { w: "careless", zh: "粗心的", ipa: "/ˈkeələs/", e: "🤦" }
        ]},
      { root: "use", zh: "使用", ipa: "/juːz/", e: "🔧", scene: "家里那把最常用的螺丝刀，谁都能拿走用。",
        tip: "🎒 有用的 = useful｜🕳️ 用一次就坏 = useless｜👤 用的人 = user",
        words: [
          { w: "useful", zh: "有用的", ipa: "/ˈjuːsfl/", e: "✅" },
          { w: "useless", zh: "没用的", ipa: "/ˈjuːsləs/", e: "🗑️" },
          { w: "user", zh: "使用者", ipa: "/ˈjuːzə/", e: "👤" }
        ]},
      { root: "help", zh: "帮助", ipa: "/help/", e: "🆘", scene: "作业卡住了，她把手举起来——help。",
        tip: "🎒 帮得上忙 = helpful｜🕳️ 谁也帮不上 = helpless",
        words: [
          { w: "helpful", zh: "有帮助的", ipa: "/ˈhelpfl/", e: "💪" },
          { w: "helpless", zh: "无助的", ipa: "/ˈhelpləs/", e: "😢" }
        ]},
      { root: "beauty", zh: "美", ipa: "/ˈbjuːti/", e: "🌸", scene: "放学路上走神看了一朵花。",
        tip: "⚠️ y 要先变成 i，再加 -ful，这是拼写小陷阱",
        words: [
          { w: "beautiful", zh: "美丽的", ipa: "/ˈbjuːtɪfl/", e: "🌷" },
          { w: "beautifully", zh: "美丽地", ipa: "/ˈbjuːtɪfli/", e: "✨" }
        ]},
      { root: "colour", zh: "颜色", ipa: "/ˈkʌlə/", e: "🎨", scene: "调色盘上每种颜色都挤了一坨。",
        tip: "🎒 装满了颜色 = colourful｜🕳️ 一点颜色都没有 = colourless",
        words: [
          { w: "colourful", zh: "色彩丰富的", ipa: "/ˈkʌləfl/", e: "🌈" },
          { w: "colourless", zh: "无色的", ipa: "/ˈkʌləls/", e: "🫥" }
        ]}
    ]
  },
  {
    g: "门口挂块牌子：不、再一次",
    ico: "🚪",
    metaphor: "词根是房子，前缀是门口那块牌子：un- / dis- 挂「禁止」，re- 挂「再来一次」。",
    note: "看见不认识的词，先看开头那两个字母。",
    items: [
      { root: "happy", zh: "快乐的", ipa: "/ˈhæpi/", e: "😄", scene: "拿到礼物那一刻。",
        tip: "🚫 un- 挂上「不」的牌子", words: [
          { w: "unhappy", zh: "不快乐的", ipa: "/ʌnˈhæpi/", e: "😞" }
        ]},
      { root: "kind", zh: "友善的", ipa: "/kaɪnd/", e: "🤝", scene: "她把自己的橡皮借给了同桌。",
        tip: "🚫 un- = 不那么做", words: [
          { w: "unkind", zh: "不友善的", ipa: "/ʌnˈkaɪnd/", e: "😠" }
        ]},
      { root: "like", zh: "喜欢", ipa: "/laɪk/", e: "👍", scene: "吃到喜欢的菜，眼睛会亮。",
        tip: "🚫 dis- 比 un- 更「当面说不」", words: [
          { w: "dislike", zh: "不喜欢", ipa: "/dɪsˈlaɪk/", e: "👎" }
        ]},
      { root: "agree", zh: "同意", ipa: "/əˈɡriː/", scene: "举手表决时你的手放下来了。", e: "🙋",
        tip: "🚫 dis- = 把手放下", words: [
          { w: "disagree", zh: "不同意", ipa: "/ˌdɪsəˈɡriː/", e: "❌" }
        ]},
      { root: "write", zh: "写", ipa: "/raɪt/", e: "✍️", scene: "作业写歪了，橡皮擦掉重来。",
        tip: "🔁 re- = 再来一次", words: [
          { w: "rewrite", zh: "重写", ipa: "/ˌriːˈraɪt/", e: "📝" }
        ]},
      { root: "do", zh: "做", ipa: "/duː/", e: "🔨", scene: "做坏了就再做一遍。",
        tip: "🔁 re- = 重做", words: [
          { w: "redo", zh: "重做", ipa: "/ˌriːˈduː/", e: "🔁" }
        ]}
    ]
  },
  {
    g: "两块积木一拼，意思自己冒出来",
    ico: "🧱",
    metaphor: "合成词是英语里最好记的一类——拆开两个熟词，意思几乎不用背。",
    note: "看见长单词先别怕，试着从中间劈开看看。",
    items: [
      { root: "classroom", zh: "教室", ipa: "/ˈklɑːsruːm/", e: "🏫", scene: "全班同学挤在一个房间里。",
        tip: "🧱 class 班级 + room 房间", words: [
          { w: "class", zh: "班级", ipa: "/klɑːs/", e: "🧑‍🏫" },
          { w: "room", zh: "房间", ipa: "/ruːm/", e: "🚪" }
        ]},
      { root: "schoolbag", zh: "书包", ipa: "/ˈskuːlbæɡ/", e: "🎒", scene: "背上去肩膀会往下沉的那个包。",
        tip: "🧱 school 学校 + bag 包", words: [
          { w: "school", zh: "学校", ipa: "/skuːl/", e: "🏫" },
          { w: "bag", zh: "包", ipa: "/bæɡ/", e: "👝" }
        ]},
      { root: "playground", zh: "操场", ipa: "/ˈpleɪɡraʊnd/", e: "🏃", scene: "下课铃一响就往那儿跑。",
        tip: "🧱 play 玩 + ground 地面", words: [
          { w: "play", zh: "玩", ipa: "/pleɪ/", e: "⚽" },
          { w: "ground", zh: "地面", ipa: "/ɡraʊnd/", e: "🌱" }
        ]},
      { root: "grandfather", zh: "祖父", ipa: "/ˈɡrænfɑːðə/", e: "👴", scene: "隔一辈的爸爸。",
        tip: "🧱 grand 隔一辈的 + father 爸爸", words: [
          { w: "grand", zh: "隔一辈的", ipa: "/ɡrænd/", e: "👑" },
          { w: "father", zh: "父亲", ipa: "/ˈfɑːðə/", e: "👨" }
        ]},
      { root: "birthday", zh: "生日", ipa: "/ˈbɜːθdeɪ/", e: "🎂", scene: "吹蜡烛的那一天。",
        tip: "🧱 birth 出生 + day 日子", words: [
          { w: "birth", zh: "出生", ipa: "/bɜːθ/", e: "🌱" },
          { w: "day", zh: "日子", ipa: "/deɪ/", e: "📅" }
        ]},
      { root: "homework", zh: "作业", ipa: "/ˈhəʊmwɜːk/", e: "📝", scene: "带回家还得继续做的工作。",
        tip: "🧱 home 家 + work 工作", words: [
          { w: "home", zh: "家", ipa: "/həʊm/", e: "🏠" },
          { w: "work", zh: "工作", ipa: "/wɜːk/", e: "🔨" }
        ]},
      { root: "sometimes", zh: "有时", ipa: "/ˈsʌmtaɪmz/", e: "⏰", scene: "有些时候会，有些时候不会。",
        tip: "🧱 some 一些 + times 次", words: [
          { w: "some", zh: "一些", ipa: "/sʌm/", e: "🔢" },
          { w: "times", zh: "次", ipa: "/taɪmz/", e: "🔁" }
        ]},
      { root: "weekend", zh: "周末", ipa: "/ˌwiːkˈend/", e: "🎉", scene: "一星期的最后那一截。",
        tip: "🧱 week 星期 + end 末尾", words: [
          { w: "week", zh: "星期", ipa: "/wiːk/", e: "📅" },
          { w: "end", zh: "末尾", ipa: "/end/", e: "🔚" }
        ]},
      { root: "dining hall", zh: "食堂", ipa: "/ˈdaɪnɪŋ hɔːl/", e: "🍽️", scene: "第四节课下课冲过去的那个大厅。",
        tip: "🧱 dining 吃饭的 + hall 大厅", words: [
          { w: "dining", zh: "吃饭的", ipa: "/ˈdaɪnɪŋ/", e: "🍴" },
          { w: "hall", zh: "大厅", ipa: "/hɔːl/", e: "🏛️" }
        ]}
    ]
  },
  {
    g: "同一个词根生的孩子",
    ico: "👪",
    metaphor: "一家五口都姓同一个词根：-er 是干活的人，-ing 是干的事，-ly 是变成什么样。",
    note: "见到 -er 先猜「人」，见到 -ing 先猜「事」，八成猜对。",
    items: [
      { root: "friend", zh: "朋友", ipa: "/frend/", e: "🤝", scene: "放学一起走那条路的人。",
        tip: "👪 -ly 变成什么性格，-ship 变成一种关系",
        words: [
          { w: "friendly", zh: "友好的", ipa: "/ˈfrendli/", e: "😊" },
          { w: "friendship", zh: "友谊", ipa: "/ˈfrendʃɪp/", e: "💞" }
        ]},
      { root: "teach", zh: "教", ipa: "/tiːtʃ/", e: "🧑‍🏫", scene: "黑板上写满字的人。",
        tip: "👪 教的人 = teacher，教这件事 = teaching",
        words: [
          { w: "teacher", zh: "老师", ipa: "/ˈtiːtʃə/", e: "👩‍🏫" },
          { w: "teaching", zh: "教学", ipa: "/ˈtiːtʃɪŋ/", e: "📚" }
        ]},
      { root: "sing", zh: "唱歌", ipa: "/sɪŋ/", e: "🎤", scene: "麦克风前闭着眼的那个人。",
        tip: "👪 唱歌的人 = singer；song 是它的「亲兄弟」，拼写完全变了",
        words: [
          { w: "singer", zh: "歌手", ipa: "/ˈsɪŋə/", e: "🎙️" },
          { w: "song", zh: "歌", ipa: "/sɒŋ/", e: "🎵" }
        ]},
      { root: "swim", zh: "游泳", ipa: "/swɪm/", e: "🏊", scene: "泳池里来回游的那条道。",
        tip: "⚠️ 双写 m 再加 -er，别漏掉",
        words: [
          { w: "swimmer", zh: "游泳者", ipa: "/ˈswɪmə/", e: "🏅" },
          { w: "swimming", zh: "游泳（名词）", ipa: "/ˈswɪmɪŋ/", e: "🩱" }
        ]},
      { root: "dance", zh: "跳舞", ipa: "/dɑːns/", e: "💃", scene: "脚底下有节拍。",
        tip: "👪 跳舞的人 = dancer",
        words: [
          { w: "dancer", zh: "舞者", ipa: "/ˈdɑːnsə/", e: "🩰" }
        ]},
      { root: "build", zh: "建造", ipa: "/bɪld/", e: "🏗️", scene: "工地上一层层往上叠。",
        tip: "👪 造出来的东西 = building，造的人 = builder",
        words: [
          { w: "building", zh: "建筑物", ipa: "/ˈbɪldɪŋ/", e: "🏢" },
          { w: "builder", zh: "建造者", ipa: "/ˈbɪldə/", e: "👷" }
        ]},
      { root: "read", zh: "读", ipa: "/riːd/", e: "📖", scene: "台灯下翻页的声音。",
        tip: "👪 读的人 = reader，读这件事 = reading",
        words: [
          { w: "reader", zh: "读者", ipa: "/ˈriːdə/", e: "🙋" },
          { w: "reading", zh: "阅读", ipa: "/ˈriːdɪŋ/", e: "📚" }
        ]}
    ]
  },
  {
    g: "一个场景，一串记住",
    ico: "🗺️",
    metaphor: "大脑本来就按场景存东西。闭眼在脑子里走一圈，词会自己跳出来。",
    note: "不要背「表」，要「走一遍」。",
    items: [
      { root: "学校里的词", zh: "", ipa: "", e: "🏫", scene: "从校门走到教室，路上会经过哪些地方？",
        tip: "🗺️ 进门 → 操场 → 教学楼 → 图书馆 → 实验室 → 食堂",
        words: [
          { w: "classroom", zh: "教室", ipa: "/ˈklɑːsruːm/", e: "🏫" },
          { w: "library", zh: "图书馆", ipa: "/ˈlaɪbrəri/", e: "📚" },
          { w: "playground", zh: "操场", ipa: "/ˈpleɪɡraʊnd/", e: "🏃" },
          { w: "lab", zh: "实验室", ipa: "/læb/", e: "🧪" },
          { w: "building", zh: "楼房", ipa: "/ˈbɪldɪŋ/", e: "🏢" },
          { w: "floor", zh: "楼层", ipa: "/flɔː/", e: "🪜" }
        ]},
      { root: "我的家人", zh: "", ipa: "", e: "👪", scene: "看着全家福，从最年长的数到最小的。",
        tip: "🗺️ 爷爷 → 爸妈 → 哥哥弟弟 → 姐姐妹妹 → 表弟表妹",
        words: [
          { w: "grandfather", zh: "祖父", ipa: "/ˈɡrænfɑːðə/", e: "👴" },
          { w: "parents", zh: "父母", ipa: "/ˈpeərənts/", e: "👫" },
          { w: "brother", zh: "兄弟", ipa: "/ˈbrʌðə/", e: "👦" },
          { w: "sister", zh: "姐妹", ipa: "/ˈsɪstə/", e: "👧" },
          { w: "cousin", zh: "表亲", ipa: "/ˈkʌzn/", e: "🧒" }
        ]},
      { root: "我的课表", zh: "", ipa: "", e: "📅", scene: "把课表用英语念一遍，像报菜名。",
        tip: "🗺️ 数学 → 历史 → 地理 → 科学 → 它们都叫 subject",
        words: [
          { w: "maths", zh: "数学", ipa: "/mæθs/", e: "➗" },
          { w: "history", zh: "历史", ipa: "/ˈhɪstri/", e: "🏺" },
          { w: "geography", zh: "地理", ipa: "/dʒiˈɒɡrəfi/", e: "🌍" },
          { w: "science", zh: "科学", ipa: "/ˈsaɪəns/", e: "🔬" },
          { w: "subject", zh: "学科", ipa: "/ˈsʌbdʒɪkt/", e: "📚" }
        ]},
      { root: "我的一天", zh: "", ipa: "", e: "⏰", scene: "从睁眼说到关灯，一天就串完了。",
        tip: "🗺️ 起床 → 早饭 → 上学 → 作业 → 睡觉",
        words: [
          { w: "get up", zh: "起床", ipa: "/ɡet ʌp/", e: "⏰" },
          { w: "have breakfast", zh: "吃早饭", ipa: "/hæv ˈbrekfəst/", e: "🥣" },
          { w: "go to school", zh: "上学", ipa: "/ɡəʊ tə skuːl/", e: "🎒" },
          { w: "do homework", zh: "做作业", ipa: "/duː ˈhəʊmwɜːk/", e: "✏️" },
          { w: "go to bed", zh: "睡觉", ipa: "/ɡəʊ tə bed/", e: "🛏️" }
        ]},
      { root: "颜色", zh: "", ipa: "", e: "🎨", scene: "指着房间里的东西，一件一件报颜色。",
        tip: "🗺️ 红苹果、蓝水壶、绿叶、黄尺子、黑笔袋、白球鞋",
        words: [
          { w: "red", zh: "红", ipa: "/red/", e: "🍎" },
          { w: "blue", zh: "蓝", ipa: "/bluː/", e: "💧" },
          { w: "green", zh: "绿", ipa: "/ɡriːn/", e: "🌿" },
          { w: "yellow", zh: "黄", ipa: "/ˈjeləʊ/", e: "🍋" },
          { w: "black", zh: "黑", ipa: "/blæk/", e: "🖤" },
          { w: "white", zh: "白", ipa: "/waɪt/", e: "🤍" }
        ]}
    ]
  },
  {
    g: "拆开看，每块都有来历",
    ico: "⛏️",
    metaphor: "长单词不可怕，它只是几块小积木拼起来的，而且每块都有故事。",
    note: "知道来历，比死记十遍管用。",
    items: [
      { root: "geography", zh: "地理", ipa: "/dʒiˈɒɡrəfi/", e: "🌍", scene: "把整个地球画下来——那就是地理。",
        tip: "⛏️ geo = 地球，graphy = 写画",
        words: [
          { w: "geo", zh: "地球", ipa: "/ˈdʒiːəʊ/", e: "🌏" },
          { w: "graphy", zh: "写、画", ipa: "/ɡrəfi/", e: "🖌️" }
        ]},
      { root: "dictionary", zh: "词典", ipa: "/ˈdɪkʃənri/", e: "📕", scene: "告诉你每个词「怎么说」的那本书。",
        tip: "⛏️ dict = 说 → 关于「说」的东西",
        words: [
          { w: "dict", zh: "说", ipa: "/dɪkt/", e: "🗣️" }
        ]},
      { root: "science", zh: "科学", ipa: "/ˈsaɪəns/", e: "🔬", scene: "「我知道了！」的那一下，就是科学的起点。",
        tip: "⛏️ sci = 知道 → 关于「知道」的学问",
        words: [
          { w: "sci", zh: "知道", ipa: "/saɪ/", e: "💡" }
        ]},
      { root: "eraser", zh: "橡皮", ipa: "/ɪˈreɪzə/", e: "🧽", scene: "擦掉写错的字的那块小东西。",
        tip: "⛏️ erase = 擦掉，-er = 干这事的工具",
        words: [
          { w: "erase", zh: "擦掉", ipa: "/ɪˈreɪz/", e: "✋" }
        ]},
      { root: "o'clock", zh: "……点钟", ipa: "/əˈklɒk/", e: "🕐", scene: "老式说法「of the clock」，念快了就缩成一个词。",
        tip: "⛏️ 是 of the clock 的缩写，不用怕那个撇号", words: [] },
      { root: "half past seven", zh: "七点半", ipa: "/hɑːf pɑːst ˈsevn/", e: "🕢", scene: "half 一半 + past 过了 → 过了七点的一半。",
        tip: "⛏️ 英语看时间的方式是「过了多少」，不是「差多少」", words: [] }
    ]
  }
];

/* ---------------- 词块卡（100 张） ----------------
   zh 正面（中文） / en 背面（英文） / ipa 音标 / sy 音节 / pos 词性 / ex 例句 */
const CARDS = [
  /* Starter Unit 1 问候与自我介绍 */
  { u: "S1", zh: "你好吗？", en: "How are you?", ipa: "/haʊ ɑː juː/", sy: "—", pos: "问候语", ex: "— How are you? — I am fine, thanks." },
  { u: "S1", zh: "很高兴见到你", en: "Nice to meet you.", ipa: "/naɪs tə miːt juː/", sy: "—", pos: "初次见面用语", ex: "Nice to meet you, Mr Li." },
  { u: "S1", zh: "拼写（动词）", en: "spell", ipa: "/spel/", sy: "spell", pos: "v. 拼写", ex: "Can you spell your name?" },
  { u: "S1", zh: "电话号码", en: "phone number", ipa: "/fəʊn ˈnʌmbə/", sy: "—", pos: "n. 电话号码", ex: "What is your phone number?" },
  { u: "S1", zh: "早上好", en: "Good morning.", ipa: "/ɡʊd ˈmɔːnɪŋ/", sy: "—", pos: "问候语", ex: "Good morning, everyone!" },
  { u: "S1", zh: "谢谢你", en: "thank you", ipa: "/θæŋk juː/", sy: "—", pos: "感谢", ex: "Thank you for your help." },
  { u: "S1", zh: "名字", en: "name", ipa: "/neɪm/", sy: "name", pos: "n. 名字", ex: "My name is Li Hua." },
  { u: "S1", zh: "遇见；见到", en: "meet", ipa: "/miːt/", sy: "meet", pos: "v. 遇见", ex: "Glad to meet you." },
  { u: "S1", zh: "再见；回头见", en: "See you.", ipa: "/siː juː/", sy: "—", pos: "告别语", ex: "See you tomorrow!" },
  { u: "S1", zh: "好的；健康的", en: "fine", ipa: "/faɪn/", sy: "fine", pos: "adj. 好的", ex: "I am fine, thank you." },

  /* Starter Unit 2 文具与方位 */
  { u: "S2", zh: "尺子", en: "ruler", ipa: "/ˈruːlə/", sy: "ru-ler", pos: "n. 尺子", ex: "Is this your ruler?" },
  { u: "S2", zh: "橡皮", en: "eraser", ipa: "/ɪˈreɪzə/", sy: "e-ra-ser", pos: "n. 橡皮", ex: "Where is my eraser?" },
  { u: "S2", zh: "书包", en: "schoolbag", ipa: "/ˈskuːlbæɡ/", sy: "school-bag", pos: "n. 书包", ex: "My schoolbag is on the desk." },
  { u: "S2", zh: "词典", en: "dictionary", ipa: "/ˈdɪkʃənri/", sy: "dic-tion-ar-y", pos: "n. 词典", ex: "I have an English dictionary." },
  { u: "S2", zh: "收拾整齐的（形容词）", en: "tidy", ipa: "/ˈtaɪdi/", sy: "ti-dy", pos: "adj. 整洁的", ex: "Keep your room tidy." },
  { u: "S2", zh: "在……里面", en: "in", ipa: "/ɪn/", sy: "in", pos: "prep. 在……里", ex: "The pen is in the pencil box." },
  { u: "S2", zh: "在……上面", en: "on", ipa: "/ɒn/", sy: "on", pos: "prep. 在……上", ex: "The book is on the desk." },
  { u: "S2", zh: "在……下面", en: "under", ipa: "/ˈʌndə/", sy: "un-der", pos: "prep. 在……下", ex: "The ball is under the chair." },
  { u: "S2", zh: "这是你的……吗？", en: "Is this your ...?", au: "Is this your book?", ipa: "/ɪz ðɪs jɔː/", sy: "—", pos: "一般疑问句", ex: "— Is this your book? — Yes, it is." },
  { u: "S2", zh: "不，它不是", en: "No, it isn't.", ipa: "/nəʊ ɪt ˈɪznt/", sy: "—", pos: "否定回答", ex: "— Is that your pen? — No, it isn't." },

  /* Starter Unit 3 颜色与物品 */
  { u: "S3", zh: "欢迎", en: "welcome", ipa: "/ˈwelkəm/", sy: "wel-come", pos: "v./adj. 欢迎", ex: "Welcome to our school!" },
  { u: "S3", zh: "颜色", en: "colour", ipa: "/ˈkʌlə/", sy: "co-lour", pos: "n. 颜色", ex: "What colour is it?" },
  { u: "S3", zh: "红色的", en: "red", ipa: "/red/", sy: "red", pos: "adj. 红色的", ex: "The jacket is red." },
  { u: "S3", zh: "蓝色的", en: "blue", ipa: "/bluː/", sy: "blue", pos: "adj. 蓝色的", ex: "I have a blue cup." },
  { u: "S3", zh: "绿色的", en: "green", ipa: "/ɡriːn/", sy: "green", pos: "adj. 绿色的", ex: "This is a green key." },
  { u: "S3", zh: "黄色的", en: "yellow", ipa: "/ˈjeləʊ/", sy: "yel-low", pos: "adj. 黄色的", ex: "That is a yellow map." },
  { u: "S3", zh: "黑色的", en: "black", ipa: "/blæk/", sy: "black", pos: "adj. 黑色的", ex: "My quilt is black." },
  { u: "S3", zh: "白色的", en: "white", ipa: "/waɪt/", sy: "white", pos: "adj. 白色的", ex: "It is a white ruler." },
  { u: "S3", zh: "它是什么颜色的？", en: "What colour is it?", ipa: "/wɒt ˈkʌlə ɪz ɪt/", sy: "—", pos: "询问颜色", ex: "— What colour is it? — It's green." },
  { u: "S3", zh: "杯子", en: "cup", ipa: "/kʌp/", sy: "cup", pos: "n. 杯子", ex: "I want a cup of tea." },

  /* Unit 1 You and Me */
  { u: "U1", zh: "朋友", en: "friend", ipa: "/frend/", sy: "friend", pos: "n. 朋友", ex: "She is my best friend." },
  { u: "U1", zh: "同班同学", en: "classmate", ipa: "/ˈklɑːsmeɪt/", sy: "class-mate", pos: "n. 同班同学", ex: "He is my classmate." },
  { u: "U1", zh: "名（第一个名字）", en: "first name", ipa: "/fɜːst neɪm/", sy: "—", pos: "n. 名字", ex: "My first name is Ming." },
  { u: "U1", zh: "姓", en: "last name", ipa: "/lɑːst neɪm/", sy: "—", pos: "n. 姓氏", ex: "Her last name is Wang." },
  { u: "U1", zh: "来自", en: "come from", ipa: "/kʌm frɒm/", sy: "—", pos: "短语", ex: "I come from Beijing." },
  { u: "U1", zh: "居住", en: "live", ipa: "/lɪv/", sy: "live", pos: "v. 居住", ex: "I live in Shanghai." },
  { u: "U1", zh: "擅长", en: "be good at", ipa: "/bi ɡʊd æt/", sy: "—", pos: "短语", ex: "He is good at English." },
  { u: "U1", zh: "业余爱好", en: "hobby", ipa: "/ˈhɒbi/", sy: "hob-by", pos: "n. 爱好", ex: "My hobby is reading." },
  { u: "U1", zh: "体育运动", en: "sport", ipa: "/spɔːt/", sy: "sport", pos: "n. 运动", ex: "I like ball sports." },
  { u: "U1", zh: "打篮球", en: "play basketball", ipa: "/pleɪ ˈbɑːskɪtbɔːl/", sy: "—", pos: "短语", ex: "I often play basketball after school." },

  /* Unit 2 We're Family */
  { u: "U2", zh: "家庭", en: "family", ipa: "/ˈfæməli/", sy: "fa-mi-ly", pos: "n. 家庭", ex: "This is a photo of my family." },
  { u: "U2", zh: "父亲", en: "father", ipa: "/ˈfɑːðə/", sy: "fa-ther", pos: "n. 父亲", ex: "My father is a doctor." },
  { u: "U2", zh: "母亲", en: "mother", ipa: "/ˈmʌðə/", sy: "mo-ther", pos: "n. 母亲", ex: "My mother works in a hospital." },
  { u: "U2", zh: "父母（复数）", en: "parents", ipa: "/ˈpeərənts/", sy: "pa-rents", pos: "n. 父母", ex: "My parents are teachers." },
  { u: "U2", zh: "兄弟", en: "brother", ipa: "/ˈbrʌðə/", sy: "bro-ther", pos: "n. 兄弟", ex: "I have one brother." },
  { u: "U2", zh: "姐妹", en: "sister", ipa: "/ˈsɪstə/", sy: "sis-ter", pos: "n. 姐妹", ex: "My sister is a nurse." },
  { u: "U2", zh: "祖父；外祖父", en: "grandfather", ipa: "/ˈɡrænfɑːðə/", sy: "grand-fa-ther", pos: "n. 祖父", ex: "My grandfather likes tea." },
  { u: "U2", zh: "表（堂）兄弟姐妹", en: "cousin", ipa: "/ˈkʌzn/", sy: "cou-sin", pos: "n. 表亲", ex: "My cousin is in Grade 8." },
  { u: "U2", zh: "医生", en: "doctor", ipa: "/ˈdɒktə/", sy: "doc-tor", pos: "n. 医生", ex: "She works as a doctor." },
  { u: "U2", zh: "这是我的……（介绍家人）", en: "This is my ...", au: "This is my uncle.", ipa: "/ðɪs ɪz maɪ/", sy: "—", pos: "介绍句型", ex: "This is my uncle." },

  /* Unit 3 My School */
  { u: "U3", zh: "教室", en: "classroom", ipa: "/ˈklɑːsruːm/", sy: "class-room", pos: "n. 教室", ex: "Our classroom is on the first floor." },
  { u: "U3", zh: "图书馆", en: "library", ipa: "/ˈlaɪbrəri/", sy: "li-bra-ry", pos: "n. 图书馆", ex: "I read books in the library." },
  { u: "U3", zh: "操场", en: "playground", ipa: "/ˈpleɪɡraʊnd/", sy: "play-ground", pos: "n. 操场", ex: "We play football on the playground." },
  { u: "U3", zh: "食堂", en: "dining hall", ipa: "/ˈdaɪnɪŋ hɔːl/", sy: "—", pos: "n. 食堂", ex: "We have lunch in the dining hall." },
  { u: "U3", zh: "实验室", en: "lab", ipa: "/læb/", sy: "lab", pos: "n. 实验室", ex: "There is a science lab in our school." },
  { u: "U3", zh: "建筑物；楼房", en: "building", ipa: "/ˈbɪldɪŋ/", sy: "buil-ding", pos: "n. 建筑物", ex: "It is a tall building." },
  { u: "U3", zh: "楼层；地板", en: "floor", ipa: "/flɔː/", sy: "floor", pos: "n. 楼层", ex: "The library is on the second floor." },
  { u: "U3", zh: "在二楼", en: "on the second floor", ipa: "/ɒn ðə ˈsekənd flɔː/", sy: "—", pos: "方位短语", ex: "Our classroom is on the second floor." },
  { u: "U3", zh: "在……旁边", en: "next to", ipa: "/nekst tə/", sy: "—", pos: "介词短语", ex: "The lab is next to the library." },
  { u: "U3", zh: "美丽的", en: "beautiful", ipa: "/ˈbjuːtɪfl/", sy: "beau-ti-ful", pos: "adj. 美丽的", ex: "Our school is very beautiful." },

  /* Unit 4 My Favourite Subject */
  { u: "U4", zh: "学科；科目", en: "subject", ipa: "/ˈsʌbdʒɪkt/", sy: "sub-ject", pos: "n. 学科", ex: "What is your favourite subject?" },
  { u: "U4", zh: "数学", en: "maths", ipa: "/mæθs/", sy: "maths", pos: "n. 数学", ex: "Maths is difficult but useful." },
  { u: "U4", zh: "历史", en: "history", ipa: "/ˈhɪstri/", sy: "his-to-ry", pos: "n. 历史", ex: "I like history best." },
  { u: "U4", zh: "地理", en: "geography", ipa: "/dʒiˈɒɡrəfi/", sy: "ge-o-gra-phy", pos: "n. 地理", ex: "Geography is interesting." },
  { u: "U4", zh: "科学", en: "science", ipa: "/ˈsaɪəns/", sy: "sci-ence", pos: "n. 科学", ex: "We have science on Monday." },
  { u: "U4", zh: "最喜爱的", en: "favourite", ipa: "/ˈfeɪvərɪt/", sy: "fa-vour-ite", pos: "adj. 最喜爱的", ex: "My favourite subject is English." },
  { u: "U4", zh: "困难的", en: "difficult", ipa: "/ˈdɪfɪkəlt/", sy: "dif-fi-cult", pos: "adj. 困难的", ex: "English is difficult for me." },
  { u: "U4", zh: "有趣的", en: "interesting", ipa: "/ˈɪntrəstɪŋ/", sy: "in-ter-est-ing", pos: "adj. 有趣的", ex: "The story is interesting." },
  { u: "U4", zh: "因为", en: "because", ipa: "/bɪˈkɒz/", sy: "be-cause", pos: "conj. 因为", ex: "I like it because it is fun." },
  { u: "U4", zh: "教；教书", en: "teach", ipa: "/tiːtʃ/", sy: "teach", pos: "v. 教", ex: "Mr Wang teaches us Chinese." },

  /* Unit 5 Fun Clubs */
  { u: "U5", zh: "俱乐部；社团", en: "club", ipa: "/klʌb/", sy: "club", pos: "n. 俱乐部", ex: "I want to join the music club." },
  { u: "U5", zh: "加入", en: "join", ipa: "/dʒɔɪn/", sy: "join", pos: "v. 加入", ex: "Join us after school!" },
  { u: "U5", zh: "吉他", en: "guitar", ipa: "/ɡɪˈtɑː/", sy: "gui-tar", pos: "n. 吉他", ex: "He can play the guitar." },
  { u: "U5", zh: "钢琴", en: "piano", ipa: "/piˈænəʊ/", sy: "pi-a-no", pos: "n. 钢琴", ex: "She plays the piano well." },
  { u: "U5", zh: "唱歌", en: "sing", ipa: "/sɪŋ/", sy: "sing", pos: "v. 唱歌", ex: "She can sing well." },
  { u: "U5", zh: "跳舞", en: "dance", ipa: "/dɑːns/", sy: "dance", pos: "v. 跳舞", ex: "I like to dance." },
  { u: "U5", zh: "游泳", en: "swim", ipa: "/swɪm/", sy: "swim", pos: "v. 游泳", ex: "Can you swim?" },
  { u: "U5", zh: "国际象棋", en: "chess", ipa: "/tʃes/", sy: "chess", pos: "n. 国际象棋", ex: "He likes playing chess." },
  { u: "U5", zh: "讲故事", en: "tell stories", ipa: "/tel ˈstɔːriz/", sy: "—", pos: "短语", ex: "He can tell stories in English." },
  { u: "U5", zh: "画画", en: "draw", ipa: "/drɔː/", sy: "draw", pos: "v. 画画", ex: "I can draw pictures." },

  /* Unit 6 A Day in the Life */
  { u: "U6", zh: "起床", en: "get up", ipa: "/ɡet ʌp/", sy: "—", pos: "短语", ex: "I get up at six o'clock." },
  { u: "U6", zh: "刷牙", en: "brush teeth", ipa: "/brʌʃ tiːθ/", sy: "—", pos: "短语", ex: "Brush your teeth twice a day." },
  { u: "U6", zh: "吃早饭", en: "have breakfast", ipa: "/hæv ˈbrekfəst/", sy: "—", pos: "短语", ex: "We have breakfast at seven." },
  { u: "U6", zh: "去上学", en: "go to school", ipa: "/ɡəʊ tə skuːl/", sy: "—", pos: "短语", ex: "I go to school by bike." },
  { u: "U6", zh: "做作业", en: "do homework", ipa: "/duː ˈhəʊmwɜːk/", sy: "—", pos: "短语", ex: "I do my homework after dinner." },
  { u: "U6", zh: "上床睡觉", en: "go to bed", ipa: "/ɡəʊ tə bed/", sy: "—", pos: "短语", ex: "I go to bed at nine." },
  { u: "U6", zh: "……点钟", en: "o'clock", ipa: "/əˈklɒk/", sy: "—", pos: "时间", ex: "It is seven o'clock now." },
  { u: "U6", zh: "七点半", en: "half past seven", ipa: "/hɑːf pɑːst ˈsevn/", sy: "—", pos: "时间", ex: "School starts at half past seven." },
  { u: "U6", zh: "通常", en: "usually", ipa: "/ˈjuːʒuəli/", sy: "u-su-al-ly", pos: "adv. 通常", ex: "I usually get up early." },
  { u: "U6", zh: "有时", en: "sometimes", ipa: "/ˈsʌmtaɪmz/", sy: "some-times", pos: "adv. 有时", ex: "Sometimes I read before bed." },

  /* Unit 7 Happy Birthday */
  { u: "U7", zh: "生日", en: "birthday", ipa: "/ˈbɜːθdeɪ/", sy: "birth-day", pos: "n. 生日", ex: "Happy birthday to you!" },
  { u: "U7", zh: "聚会；派对", en: "party", ipa: "/ˈpɑːti/", sy: "par-ty", pos: "n. 聚会", ex: "We have a birthday party on Saturday." },
  { u: "U7", zh: "礼物", en: "present", ipa: "/ˈpreznt/", sy: "pre-sent", pos: "n. 礼物", ex: "This is a present for you." },
  { u: "U7", zh: "蛋糕", en: "cake", ipa: "/keɪk/", sy: "cake", pos: "n. 蛋糕", ex: "There is a big birthday cake." },
  { u: "U7", zh: "蜡烛", en: "candle", ipa: "/ˈkændl/", sy: "can-dle", pos: "n. 蜡烛", ex: "There are twelve candles on the cake." },
  { u: "U7", zh: "月；月份", en: "month", ipa: "/mʌnθ/", sy: "month", pos: "n. 月份", ex: "My birthday is in May." },
  { u: "U7", zh: "日期", en: "date", ipa: "/deɪt/", sy: "date", pos: "n. 日期", ex: "What is the date today?" },
  { u: "U7", zh: "什么时候", en: "when", ipa: "/wen/", sy: "when", pos: "adv. 什么时候", ex: "When is your birthday?" },
  { u: "U7", zh: "邀请", en: "invite", ipa: "/ɪnˈvaɪt/", sy: "in-vite", pos: "v. 邀请", ex: "I want to invite you to my party." },
  { u: "U7", zh: "你多大了？", en: "How old are you?", ipa: "/haʊ əʊld ɑː juː/", sy: "—", pos: "询问年龄", ex: "— How old are you? — I am twelve." }
];

/* ---------- 并入扩展词表（data-words.js / data-words2.js） ---------- */
if (typeof window !== "undefined" && window.WORD_EXTRA && window.WORD_EXTRA.length) {
  const _seen = {};
  CARDS.forEach(function (c) { _seen[c.en.toLowerCase()] = 1; });
  window.WORD_EXTRA.forEach(function (c) {
    const k = String(c.en || "").toLowerCase();
    if (!k || _seen[k]) return;      // 去重：同一英文只留一张
    _seen[k] = 1;
    CARDS.push(c);
  });
}

/* ---------------- 全册学习计划（按真实词量自动排期） ----------------
   音标 7 天 → 每个单元按「每 12 词一天」切片，再加 1 天收尾（复习+听写+擂台）→ 总测 1 天 */
const PLAN = [];
(function buildPlan() {
  const PER_MAX = 25;                    // 稳定期每天 25 个新词
  const PER_START = 15;                  // 前两周每天 15 个，先把习惯立起来
  const RAMP_DAY = 21;                   // 到第 21 天为止都用 15 个
  function perOf(day) { return day <= RAMP_DAY ? PER_START : PER_MAX; }
  const CN = ["A", "B", "C", "D", "E", "F", "G", "H"];

  const phase1 = [
    { d: 1, title: "单元音 12 个", g: "单元音 12", tasks: ["看口型图，跟读 12 个单元音，一个一个过", "每个音读 3 个例词，读到不用想", "读背页：Starter 1 听一句跟一句", "认读 6 个词块（只认不背）"] },
    { d: 2, title: "双元音 8 个", g: "双元音 8", tasks: ["看口型图，跟读 8 个双元音，注意前重后轻", "每个音读 3 个例词", "最小对立对 3 组（练耳朵）", "读背页：Starter 2 听一句跟一句"] },
    { d: 3, title: "爆破音 + 基础摩擦音", g: "爆破音 6", tasks: ["/p b t d k g/ 六个爆破音，手放嘴前感受气流", "/f v s z/ 四个摩擦音，注意咬唇和声带", "拿 10 个生词自己切块读", "读背页：Starter 3 遮住中文说英文"] },
    { d: 4, title: "难点辅音（咬舌音）", g: "摩擦音 9", tasks: ["/θ ð/ 咬舌音，对着镜子练 20 遍", "/ʃ ʒ/ 和 /tʃ dʒ/ 四组对比读", "最小对立对：think / sink、sheep / cheap", "读背页：Unit 1 挖空背"] },
    { d: 5, title: "剩余辅音补齐", g: "破擦音 6", tasks: ["/tr dr ts dz/ 四组，注意是一口气", "/m n ŋ/ 三个鼻音，摸鼻子感受振动", "/l r w j/ 四个近音", "把 48 个音标整体过一遍，标出还不会的"] },
    { d: 6, title: "自然拼读 · 见词能读", g: "拼读规则", tasks: ["「拼读」页：元音字母两种读法，10 条一条一条读", "make vs map、bike vs big 对比读 20 组，边读边想「关没关门」", "字母组合 ee / ea / oo / ar / or 各点 5 个例词跟读", "「关联记忆」页读完「加个尾巴」和「合成词」两组"] },
    { d: 7, title: "拼读实战验收", g: "全部音标", tasks: ["拿本单元 20 个生词，先自己切块读，再点 🔊 对答案", "读错 3 个以上的音，回对应的音标组重练", "把 48 音标从头到尾读一遍（要求 90% 正确）", "「关联记忆」挑 3 组，只看词根，把一串亲戚说出来"] }
  ];
  phase1.forEach(function (p) { PLAN.push({ d: p.d, phase: "音标", title: p.title, group: p.g, tasks: p.tasks }); });

  let d = 8;

  // 小学词汇：只筛查，不带收尾日
  (function () {
    const n = CARDS.filter(function (c) { return c.u === "PRI"; }).length;
    let from = 1, g = 0;
    while (from <= n) {
      const size = perOf(d);
      const to = Math.min(n, from + size - 1);
      PLAN.push({ d: d, size: to - from + 1, phase: "单词", title: "小学词汇 · 筛查 " + CN[g] + "（" + from + "–" + to + "）", group: "", unit: "PRI", tasks: [
        "「词块」页选「小学词汇」：今天筛 " + (to - from + 1) + " 个，会的直接点「记住了」，一秒一个",
        "心里没底的才停下来读一遍——这些会掉回第一盒，之后自动来找你",
        "读背页：Starter " + Math.min(3, g + 1) + " 听一句跟一句",
        "筛到一半就停也没关系，明天从断点继续"
      ] });
      from = to + 1; g++; d++;
    }
  })();

  const units = [["S1", "Starter 1"], ["S2", "Starter 2"], ["S3", "Starter 3"],
                 ["U1", "Unit 1"], ["U2", "Unit 2"], ["U3", "Unit 3"], ["U4", "Unit 4"],
                 ["U5", "Unit 5"], ["U6", "Unit 6"], ["U7", "Unit 7"]];
  units.forEach(function (u) {
    const key = u[0], nm = u[1];
    const n = CARDS.filter(function (c) { return c.u === key; }).length;
    let from = 1, g = 0;
    while (from <= n) {
      const size = perOf(d);
      const to = Math.min(n, from + size - 1);
      const cnt = to - from + 1;
      const half = Math.ceil(cnt / 2);
      PLAN.push({ d: d, size: cnt, phase: "单词", title: nm + " · " + CN[g] + " 组（" + from + "–" + to + "）", group: "", unit: key, tasks: [
        "「词块」页选 " + nm + "：新词 " + cnt + " 个，分两段做——先 " + half + " 个，站起来喝口水，再回来做剩下 " + (cnt - half) + " 个",
        "复习今天到期的卡片（含昨天的错词）",
        "读背页：" + nm + " 听一句跟一句",
        g === 0 ? "认读本单元剩下的生词（只认不背，混个脸熟）" : "听写 8 个：听音写词，写完对答案"
      ] });
      from = to + 1; g++; d++;
    }
    PLAN.push({ d: d++, phase: "单词", title: nm + " · 收尾（复习 + 擂台）", group: "", unit: key, tasks: [
      "复习到期卡片，把错词本里 " + nm + " 的词重过一遍",
      "听写这一单元 10 个词，错的当场再读 3 遍",
      "读背页：" + nm + " 遮住中文说英文 + 挖空背",
      "⚔️ 擂台：本单元词打一局（3 分钟）"
    ] });
  });

  PLAN.push({ d: d, phase: "总测", title: "全册总验收", group: "", tasks: [
    "30 分钟限时自测：随机 60 个词中英互译",
    "错词全部进错词本，逐条过一遍",
    "48 音标随机抽 10 个，读出例词",
    "挑 3 篇读背短文，不看稿说一遍",
    "写一段 80 词英文自我介绍，用上 15 个词块"
  ] });
})();

/* ================= 擂台英雄 ================= */
const DUEL_HEROES = [
  { id: "fire",  av: "🔥", name: "焰",  title: "火拳少女",   line: "想到就冲，拳头比嘴快",   ult: "爆炎连拳" },
  { id: "ice",   av: "❄️", name: "霜",  title: "冰枪少年",   line: "不慌，看准了再出枪",     ult: "冰河千枪" },
  { id: "bolt",  av: "⚡", name: "雷",  title: "雷电小忍者", line: "眨眼之前，我已经到了",   ult: "万雷天降" },
  { id: "leaf",  av: "🌿", name: "叶",  title: "飞叶少女",   line: "风往哪吹，叶子往哪飞",   ult: "飞叶旋风" },
  { id: "steel", av: "🛡️", name: "钢",  title: "机甲小工匠", line: "坏了就修，修好再打",     ult: "钢铁重炮" },
  { id: "fox",   av: "🦊", name: "狐",  title: "火狐伙伴",   line: "抓得到我，算你赢",       ult: "狐火乱舞" }
];

/* 打电脑时的对手档位 */
const DUEL_DIFFS = [
  { k: "菜鸟",  acc: 0.45, t: 1200, av: "🐣" },
  { k: "新手",  acc: 0.60, t: 1600, av: "🐤" },
  { k: "同桌",  acc: 0.72, t: 2000, av: "🦉" },
  { k: "课代表", acc: 0.85, t: 2400, av: "🐺" },
  { k: "学霸",  acc: 0.95, t: 3000, av: "🐯" }
];
