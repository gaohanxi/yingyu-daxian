/* 读背短文 · 按人教版（2024）七年级上册各单元主题编写
   说明：这些是按单元话题和核心词块自编的读背材料，不是教材原文照搬。
   每篇 6-8 句，句子短、结构重复、全是本单元词块，适合「听一句读一句 → 挖空背」。 */

const ARTICLES = [
  {
    id: "S1", u: "Starter 1", title: "Good morning!", img: "img/unit-s1.svg",
    theme: "打招呼 · 自我介绍",
    lines: [
      { en: "Good morning, everyone!", zh: "大家早上好！" },
      { en: "My name is Li Hua.", zh: "我叫李华。" },
      { en: "Nice to meet you.", zh: "很高兴认识你。" },
      { en: "How are you today?", zh: "你今天好吗？" },
      { en: "I am fine, thank you.", zh: "我很好，谢谢你。" },
      { en: "Can you spell your name?", zh: "你能拼一下你的名字吗？" },
      { en: "Yes. L-I, H-U-A.", zh: "可以。L-I，H-U-A。" },
      { en: "See you tomorrow!", zh: "明天见！" }
    ]
  },
  {
    id: "S2", u: "Starter 2", title: "What's this in English?", img: "img/unit-s2.svg",
    theme: "学习用品 · 方位介词",
    lines: [
      { en: "What's this in English?", zh: "这个用英语怎么说？" },
      { en: "It's a ruler.", zh: "这是一把尺子。" },
      { en: "And what's that?", zh: "那是什么？" },
      { en: "It's my schoolbag.", zh: "是我的书包。" },
      { en: "Is this your dictionary?", zh: "这是你的字典吗？" },
      { en: "No, it isn't. It's hers.", zh: "不，不是。是她的。" },
      { en: "My eraser is in the pencil box.", zh: "我的橡皮在铅笔盒里。" },
      { en: "Please keep your desk tidy.", zh: "请保持你的书桌整洁。" }
    ]
  },
  {
    id: "S3", u: "Starter 3", title: "What colour is it?", img: "img/unit-s3.svg",
    theme: "颜色 · 物品",
    lines: [
      { en: "Look at this cup.", zh: "看这个杯子。" },
      { en: "What colour is it?", zh: "它是什么颜色的？" },
      { en: "It's red and white.", zh: "它是红白两色的。" },
      { en: "I like blue and green.", zh: "我喜欢蓝色和绿色。" },
      { en: "The sky is blue today.", zh: "今天天空是蓝色的。" },
      { en: "The leaves are green in spring.", zh: "春天叶子是绿色的。" },
      { en: "Yellow is a warm colour.", zh: "黄色是一种温暖的颜色。" },
      { en: "Black and white go well together.", zh: "黑白搭配很好看。" }
    ]
  },
  {
    id: "U1", u: "Unit 1", title: "You and Me", img: "img/unit-u1.svg",
    theme: "朋友 · 爱好 · 来自哪里",
    lines: [
      { en: "This is my new friend, Tom.", zh: "这是我的新朋友，汤姆。" },
      { en: "He is my classmate, too.", zh: "他也是我的同班同学。" },
      { en: "His first name is Tom, and his last name is Green.", zh: "他叫汤姆，姓格林。" },
      { en: "He comes from Canada.", zh: "他来自加拿大。" },
      { en: "Now he lives in Beijing with his parents.", zh: "现在他和父母住在北京。" },
      { en: "He is good at sports.", zh: "他擅长运动。" },
      { en: "His hobby is playing basketball.", zh: "他的爱好是打篮球。" },
      { en: "We are good friends now.", zh: "我们现在是好朋友了。" }
    ]
  },
  {
    id: "U2", u: "Unit 2", title: "We're Family", img: "img/unit-u2.svg",
    theme: "家庭成员 · 介绍家人",
    lines: [
      { en: "Look at this photo of my family.", zh: "看这张我家的照片。" },
      { en: "This is my father, and this is my mother.", zh: "这是我爸爸，这是我妈妈。" },
      { en: "They are both doctors.", zh: "他们都是医生。" },
      { en: "This is my brother. He is a student.", zh: "这是我哥哥。他是学生。" },
      { en: "My grandfather and grandmother live with us.", zh: "我爷爷奶奶和我们住在一起。" },
      { en: "That little girl is my cousin.", zh: "那个小女孩是我表妹。" },
      { en: "We are a big and happy family.", zh: "我们是一个大家庭，很快乐。" },
      { en: "I love my parents very much.", zh: "我很爱我的父母。" }
    ]
  },
  {
    id: "U3", u: "Unit 3", title: "My School", img: "img/unit-u3.svg",
    theme: "校园场所 · 位置",
    lines: [
      { en: "Welcome to my school!", zh: "欢迎来到我的学校！" },
      { en: "There are many buildings here.", zh: "这里有很多楼。" },
      { en: "My classroom is on the second floor.", zh: "我的教室在二楼。" },
      { en: "The library is next to the lab.", zh: "图书馆在实验室旁边。" },
      { en: "We have lunch in the dining hall.", zh: "我们在食堂吃午饭。" },
      { en: "The playground is very big.", zh: "操场很大。" },
      { en: "We play games there after class.", zh: "下课后我们在那儿玩游戏。" },
      { en: "My school is beautiful. I like it.", zh: "我的学校很美，我喜欢它。" }
    ]
  },
  {
    id: "U4", u: "Unit 4", title: "My Favourite Subject", img: "img/unit-u4.svg",
    theme: "学科 · 为什么喜欢",
    lines: [
      { en: "We have many subjects at school.", zh: "我们在学校有很多科目。" },
      { en: "My favourite subject is history.", zh: "我最喜欢的科目是历史。" },
      { en: "It is interesting, and I like it because of my teacher.", zh: "它很有趣，我喜欢它也因为我的老师。" },
      { en: "She teaches us very well.", zh: "她教我们教得很好。" },
      { en: "Maths is difficult for me, but I work hard.", zh: "数学对我来说很难，但我很努力。" },
      { en: "Geography helps me know the world.", zh: "地理帮我了解世界。" },
      { en: "Science is fun. We do experiments.", zh: "科学很有意思，我们做实验。" },
      { en: "What's your favourite subject?", zh: "你最喜欢什么科目？" }
    ]
  },
  {
    id: "U5", u: "Unit 5", title: "Fun Clubs", img: "img/unit-u5.svg",
    theme: "社团 · 能力",
    lines: [
      { en: "Our school has many clubs.", zh: "我们学校有很多社团。" },
      { en: "I want to join the music club.", zh: "我想加入音乐社团。" },
      { en: "I can sing, but I can't play the piano.", zh: "我会唱歌，但不会弹钢琴。" },
      { en: "My friend can play the guitar very well.", zh: "我朋友吉他弹得很好。" },
      { en: "He can dance, too.", zh: "他还会跳舞。" },
      { en: "The chess club is quiet and fun.", zh: "象棋社很安静也很有意思。" },
      { en: "We can tell stories in the English club.", zh: "在英语社我们可以讲故事。" },
      { en: "Come and join us!", zh: "来加入我们吧！" }
    ]
  },
  {
    id: "U6", u: "Unit 6", title: "A Day in the Life", img: "img/unit-u6.svg",
    theme: "日常作息 · 时间表达",
    lines: [
      { en: "I usually get up at six thirty.", zh: "我通常六点半起床。" },
      { en: "Then I brush my teeth and wash my face.", zh: "然后我刷牙洗脸。" },
      { en: "I have breakfast at seven o'clock.", zh: "我七点吃早饭。" },
      { en: "School starts at half past seven.", zh: "七点半开始上课。" },
      { en: "I go to school by bike.", zh: "我骑自行车上学。" },
      { en: "After school, I do my homework first.", zh: "放学后我先做作业。" },
      { en: "Sometimes I play football with my friends.", zh: "有时我和朋友踢足球。" },
      { en: "I go to bed at nine thirty.", zh: "我九点半睡觉。" }
    ]
  },
  {
    id: "U7", u: "Unit 7", title: "Happy Birthday!", img: "img/unit-u7.svg",
    theme: "生日 · 日期 · 邀请",
    lines: [
      { en: "My birthday is on May sixth.", zh: "我的生日是五月六日。" },
      { en: "How old are you? I am thirteen.", zh: "你多大了？我十三岁。" },
      { en: "When is your birthday?", zh: "你的生日是什么时候？" },
      { en: "I want to have a party at home.", zh: "我想在家办一个聚会。" },
      { en: "I will invite all my good friends.", zh: "我会邀请所有好朋友。" },
      { en: "There will be a big cake with twelve candles.", zh: "会有一个插着十二根蜡烛的大蛋糕。" },
      { en: "We will sing and play games together.", zh: "我们会一起唱歌做游戏。" },
      { en: "Thank you for your presents!", zh: "谢谢你们的礼物！" }
    ]
  }
];

/* 音标口型图：6 大组各一张 */
const PHON_IMG = {
  "单元音 12": "img/mouth-vowel.svg",
  "双元音 8": "img/mouth-diph.svg",
  "爆破音 6": "img/mouth-plosive.svg",
  "摩擦音 9": "img/mouth-fricative.svg",
  "破擦音 6": "img/mouth-affricate.svg",
  "鼻音 · 边音 · 半元音 7": "img/mouth-nasal.svg"
};
