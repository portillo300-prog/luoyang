/* COMIC ADVENTURE — chapter scripts.
   narr: reading sentences by "paragraph.sentence" (the textbook text and its recording, never re-typed here).
   bubbles: what the characters say. lit:1 = the textbook's own words (quote or note), otherwise derived from what the text reports.
   kind: 'say' (speech), 'note' (paper note), 'think' (whisper/thought).
   check: a quick question shown after that panel (answer = index of the right choice; the app shuffles the choices).
   draft: 1 = still being made (pictures or voice clips missing). Hidden in the app; the build checks the text but not the files. */
window.COMIC = {
  u1: {
    cast: {
      host: { s: '主持人', t: '主持人', c: '#b5523b' },
      judge: { s: '评委', t: '評委', c: '#3b6fb5' },
      judge2: { s: '年轻评委', t: '年輕評委', c: '#2f8a6b' },
      w1: { s: '第一位妻子', t: '第一位妻子', c: '#9b4f96' },
      h1: { s: '第一位丈夫', t: '第一位丈夫', c: '#6b5b3e' },
      w2: { s: '第二位妻子', t: '第二位妻子', c: '#c07a2c' },
      h2: { s: '第二位丈夫', t: '第二位丈夫', c: '#4d6b8a' },
      w3: { s: '女人', t: '女人', c: '#c0445a' },
      h3: { s: '男人', t: '男人', c: '#3e6b4f' }
    },
    panels: [
      { img: 'p01', narr: ['0.0', '0.1'], bubbles: [
        { who: 'host', s: '欢迎收听！今天我们要选出最恩爱的夫妻。', t: '歡迎收聽！今天我們要選出最恩愛的夫妻。', en: 'Welcome! Today we will choose the most loving couple.' },
        { who: 'host', s: '对比以后，有三对夫妻入围了！', t: '對比以後，有三對夫妻入圍了！', en: 'After comparing, three couples made the shortlist!' }
      ] },
      { img: 'p02', narr: ['1.0'], bubbles: [
        { who: 'judge', s: '请你们说说，你们是如何恩爱的？', t: '請你們說說，你們是如何恩愛的？', en: 'Please tell us: how are you two so loving?' }
      ] },
      { img: 'p03', narr: ['1.1', '1.2'], bubbles: [
        { who: 'w1', s: '前几年我全身瘫痪了，医生说我站起来的可能性很小。', t: '前幾年我全身癱瘓了，醫生說我站起來的可能性很小。', en: 'A few years ago I was completely paralyzed. The doctor said I would probably never stand again.' },
        { who: 'w1', s: '别人都觉得他会跟我离婚，我也想过要自杀。', t: '別人都覺得他會跟我離婚，我也想過要自殺。', en: 'Everyone thought he would divorce me. I even thought about taking my own life.' }
      ] },
      { img: 'p04', narr: ['1.3', '1.4'], bubbles: [
        { who: 'h1', s: '别怕，慢慢来，我一直在这儿。', t: '別怕，慢慢來，我一直在這兒。', en: "Don't be afraid. Take it slowly. I'm always here." },
        { who: 'w1', s: '我……我站起来了！', t: '我……我站起來了！', en: 'I... I am standing!' }
      ] },
      { img: 'p05', narr: ['1.5'], bubbles: [
        { who: 'judge', s: '这个故事太感人了……', t: '這個故事太感人了……', en: 'This story is so moving...' }
      ], check: { q: { s: '评委们听了都很____。', t: '評委們聽了都很____。' }, en: 'The judges, hearing it, were all very ____.',
        choices: [{ s: '感动', t: '感動' }, { s: '感人', t: '感人' }, { s: '恩爱', t: '恩愛' }], answer: 0,
        why: { s: '感动 = a person is moved. 感人 = a story is moving (那个故事十分感人).', t: '感動 = a person is moved. 感人 = a story is moving (那個故事十分感人).' } } },
      { img: 'p06', narr: ['2.0', '2.1', '2.2'], bubbles: [
        { who: 'h2', s: '结婚十几年，我们从来没为任何事红过脸、吵过架。', t: '結婚十幾年，我們從來沒為任何事紅過臉、吵過架。', en: "Married over ten years, and we've never once gotten upset or quarreled about anything." },
        { who: 'w2', s: '我们一直相亲相爱、相敬如宾。', t: '我們一直相親相愛、相敬如賓。', en: 'We have always loved each other and treated each other with respect.' }
      ], check: { q: { s: '"相敬如宾"是什么意思？', t: '「相敬如賓」是什麼意思？' }, en: 'What does this idiom mean?',
        choices: [{ s: 'treat each other with respect, like guests', t: 'treat each other with respect, like guests' }, { s: 'share hard times together', t: 'share hard times together' }, { s: 'never stop working hard', t: 'never stop working hard' }], answer: 0,
        why: { s: '宾 = guest. "Share hard times together" is 患难与共, the first couple\'s prize.', t: '賓 = guest. "Share hard times together" is 患難與共, the first couple\'s prize.' } } },
      { img: 'p07', narr: ['3.0', '3.1'], bubbles: [
        { who: 'judge2', s: '第三对夫妻怎么还不进来？', t: '第三對夫妻怎麼還不進來？', en: "Why hasn't the third couple come in yet?" },
        { who: 'judge', s: '我们出去看个究竟吧。', t: '我們出去看個究竟吧。', en: "Let's go out and see what's going on." }
      ] },
      { img: 'p08', narr: ['3.2', '3.3'], bubbles: [
        { who: 'judge2', s: '先生，醒醒——', t: '先生，醒醒——', en: 'Sir, wake up—' },
        { who: 'w3', s: '嘘——', t: '噓——', en: 'Shh—', kind: 'think' }
      ] },
      { img: 'p09', narr: ['3.4'], bubbles: [],
        check: { q: { s: '她为什么用左手写字？', t: '她為什麼用左手寫字？' }, en: 'Why does she write with her left hand?',
          choices: [{ s: '因为她的右肩一直让丈夫的脑袋靠着。', t: '因為她的右肩一直讓丈夫的腦袋靠著。' }, { s: '因为她的右手受伤了。', t: '因為她的右手受傷了。' }, { s: '因为她习惯用左手写字。', t: '因為她習慣用左手寫字。' }], answer: 0,
          why: { s: 'Moving her right arm would wake him: 她的右肩一直让丈夫的脑袋靠着.', t: 'Moving her right arm would wake him: 她的右肩一直讓丈夫的腦袋靠著.' } } },
      { img: 'p10', narr: ['3.5', '3.6', '3.7'], bubbles: [
        { who: 'w3', s: '别出声，他昨晚没睡好。', t: '別出聲，他昨晚沒睡好。', en: "Don't make a sound. He didn't sleep well last night.", lit: 1, kind: 'note' },
        { who: 'judge', s: '但是女士，我们得听你们夫妻俩的叙述啊！', t: '但是女士，我們得聽你們夫妻倆的敘述啊！', en: 'But madam, we have to hear the two of you tell your story!', lit: 1, kind: 'note' },
        { who: 'w3', s: '那我们就不参加了。', t: '那我們就不參加了。', en: "Then we won't take part.", lit: 1, kind: 'note' }
      ] },
      { img: 'p11', narr: ['4.0', '4.1'], bubbles: [
        { who: 'judge2', s: '她居然愿意放弃这次机会！', t: '她居然願意放棄這次機會！', en: "She's actually willing to give up this chance!", kind: 'think' },
        { who: 'judge', s: '先别催他们，我们再等一会儿吧。', t: '先別催他們，我們再等一會兒吧。', en: "Let's not rush them. Let's wait a little longer.", kind: 'think' }
      ] },
      { img: 'p12', narr: ['4.2', '4.3'], bubbles: [
        { who: 'judge', s: '你醒了？你怎么那么累啊？', t: '你醒了？你怎麼那麼累啊？', en: "You're awake? Why are you so tired?" }
      ] },
      { img: 'p13', narr: ['4.4', '4.5'], bubbles: [
        { who: 'h3', s: '我家住一楼，蚊子多。昨晚半夜我被蚊子叮醒了，我怕我老婆再被吵醒，所以后半夜就在为她赶蚊子。', t: '我家住一樓，蚊子多。昨晚半夜我被蚊子叮醒了，我怕我老婆再被吵醒，所以後半夜就在為她趕蚊子。', en: 'We live on the first floor, and there are lots of mosquitoes. Last night a mosquito bit me awake around midnight. I was afraid my wife would be woken up again, so I spent the rest of the night chasing mosquitoes away for her.', lit: 1 }
      ], check: { q: { s: '两个人都没睡好。为什么？', t: '兩個人都沒睡好。為什麼？' }, en: 'Neither of them slept well. Why?',
        choices: [{ s: '他为她赶蚊子，她让他靠着睡觉。', t: '他為她趕蚊子，她讓他靠著睡覺。' }, { s: '他们吵架了，所以都很累。', t: '他們吵架了，所以都很累。' }, { s: '电台的评委让他们等了很久。', t: '電台的評委讓他們等了很久。' }], answer: 0,
        why: 'Each one gave up sleep for the other. That is why they win.' } },
      { img: 'p14', narr: ['5.0', '5.1', '5.2'], bubbles: [
        { who: 'host', s: '"患难与共夫妻"——第一对！"相敬如宾夫妻"——第二对！', t: '「患難與共夫妻」——第一對！「相敬如賓夫妻」——第二對！', en: '"Through Thick and Thin Couple": the first couple! "Respect Like Guests Couple": the second!' },
        { who: 'host', s: '真正的"最恩爱夫妻"奖，给第三对夫妻！', t: '真正的「最恩愛夫妻」獎，給第三對夫妻！', en: 'And the true "Most Loving Couple" award goes to the third couple!' }
      ] }
    ]
  },
  u2: {
    draft: 1,   /* hidden in the app until the pictures and voice clips are in: see the build note */
    cast: {
      me: {"s": "我", "t": "我", "c": "#3e6b8a"},
      wife: {"s": "妻子", "t": "妻子", "c": "#b5523b"},
      dad: {"s": "父亲", "t": "父親", "c": "#6b5b3e"},
      mom: {"s": "母亲", "t": "母親", "c": "#9b4f96"},
      kid: {"s": "儿子", "t": "兒子", "c": "#2f8a6b"}
    },
    panels: [
      { img: "p01", narr: ["0.0", "0.1"], bubbles: [
        {"who": "mom", "s": "城里再好，也不如我们的老屋。", "t": "城裡再好，也不如我們的老屋。", "en": "The city may be nice, but it can't compare to our old house."}
      ],
        check: {"q": {"s": "父母为什么不在城里住？", "t": "父母為什麼不在城裡住？"}, "en": "Why won't the parents live in the city?", "choices": [{"s": "因为他们对老屋的感情很深。", "t": "因為他們對老屋的感情很深。"}, {"s": "因为城里的房子太贵了。", "t": "因為城裡的房子太貴了。"}, {"s": "因为他们跟亲戚的关系不好。", "t": "因為他們跟親戚的關係不好。"}], "answer": 0, "why": {"s": "对老屋的感情，就像没断奶的孩子对母亲一样: they love the old house the way a small child loves its mother.", "t": "對老屋的感情，就像沒斷奶的孩子對母親一樣: they love the old house the way a small child loves its mother."}} },
      { img: "p02", narr: ["1.0"], bubbles: [
        {"who": "wife", "s": "我们终于有自己的新房了！", "t": "我們終於有自己的新房了！", "en": "We finally have a new home of our own!"}
      ] },
      { img: "p03", narr: ["1.1"], bubbles: [
        {"who": "dad", "s": "好！真好！", "t": "好！真好！", "en": "Wonderful! Really wonderful!"},
        {"who": "mom", "s": "这么亮堂，真好看！", "t": "這麼亮堂，真好看！", "en": "So bright, it looks lovely!"}
      ] },
      { img: "p04", narr: ["1.2"], bubbles: [
        {"who": "wife", "s": "爸、妈，我们留一串钥匙给你们吧。", "t": "爸、媽，我們留一串鑰匙給你們吧。", "en": "Dad, Mom, let us leave you a set of keys."},
        {"who": "mom", "s": "不用不用，我们住惯了老屋。", "t": "不用不用，我們住慣了老屋。", "en": "No need, no need. We're used to the old house."}
      ] },
      { img: "p05", narr: ["1.3", "1.4"], bubbles: [
        {"who": "me", "s": "天这么晚了，就在新房住一夜吧！", "t": "天這麼晚了，就在新房住一夜吧！", "en": "It's so late. Just stay the night here!"},
        {"who": "dad", "s": "不了，我们坐最后一趟车回去。", "t": "不了，我們坐最後一趟車回去。", "en": "No, we'll take the last bus back."}
      ],
        check: {"q": {"s": "天色已晚，父母最后怎么做了？", "t": "天色已晚，父母最後怎麼做了？"}, "en": "It was already late. What did the parents do in the end?", "choices": [{"s": "坚持坐最后一趟车回老家。", "t": "堅持坐最後一趟車回老家。"}, {"s": "在新房住了一夜。", "t": "在新房住了一夜。"}, {"s": "去城里的姥姥家住。", "t": "去城裡的姥姥家住。"}], "answer": 0, "why": {"s": "他们仍坚持坐上了最后一趟回老家的车。仍 = still: even after the couple urged them to stay.", "t": "他們仍堅持坐上了最後一趟回老家的車。仍 = still: even after the couple urged them to stay."}} },
      { img: "p06", narr: ["2.0"], bubbles: [
        {"who": "wife", "s": "新房只能上锁空着了。", "t": "新房只能上鎖空著了。", "en": "The new place will just have to sit locked and empty."}
      ] },
      { img: "p07", narr: ["2.1", "2.2"], bubbles: [
        {"who": "dad", "s": "你妈说了，你还是留一串新房的钥匙给我们。", "t": "你媽說了，你還是留一串新房的鑰匙給我們。", "en": "Your mother says you should leave us a set of keys to the new place after all.", "lit": 1, "kind": "think"},
        {"who": "dad", "s": "要是我和你妈什么时候想来了，就来住上几天，顺便给你们晒晒被子，打扫打扫卫生。", "t": "要是我和你媽什麼時候想來了，就來住上幾天，順便給你們曬曬被子，打掃打掃衛生。", "en": "If she and I ever feel like coming, we can stay a few days, and air out your quilts and clean up a bit while we're at it.", "lit": 1, "kind": "think"}
      ] },
      { img: "p08", narr: ["2.3"], bubbles: [
        {"who": "me", "s": "爸怎么像个害羞的孩子？", "t": "爸怎麼像個害羞的孩子？", "en": "Why is Dad acting like a shy child?", "kind": "think"}
      ],
        check: {"q": {"s": "父亲说这话的时候是什么样子？", "t": "父親說這話的時候是什麼樣子？"}, "en": "What was Father like as he said this?", "choices": [{"s": "轻声细语，还红着脸。", "t": "輕聲細語，還紅著臉。"}, {"s": "大声说话，很生气。", "t": "大聲說話，很生氣。"}, {"s": "笑着开玩笑。", "t": "笑著開玩笑。"}], "answer": 0, "why": {"s": "轻声细语 = speaking softly. 红着脸 = blushing, 像个害羞的孩子.", "t": "輕聲細語 = speaking softly. 紅著臉 = blushing, 像個害羞的孩子."}} },
      { img: "p09", narr: ["3.0", "3.1"], bubbles: [
        {"who": "kid", "s": "好冷啊！", "t": "好冷啊！", "en": "It's so cold!"},
        {"who": "wife", "s": "别哭别哭，快到家了。", "t": "別哭別哭，快到家了。", "en": "Don't cry, don't cry. We're almost home."}
      ] },
      { img: "p10", narr: ["3.2"], bubbles: [
        {"who": "me", "s": "家里一定满是灰尘，冷冷清清的……", "t": "家裡一定滿是灰塵，冷冷清清的……", "en": "The place must be full of dust, cold and empty...", "kind": "think"}
      ] },
      { img: "p11", narr: ["3.3"], bubbles: [
        {"who": "wife", "s": "你看！我们家怎么亮着灯？", "t": "你看！我們家怎麼亮著燈？", "en": "Look! Why are our lights on?"}
      ],
        check: {"q": {"s": "他们来到楼下，发现了什么？", "t": "他們來到樓下，發現了什麼？"}, "en": "When they got downstairs, what did they find?", "choices": [{"s": "自家亮着灯。", "t": "自家亮著燈。"}, {"s": "家门开着。", "t": "家門開著。"}, {"s": "邻居在等他们。", "t": "鄰居在等他們。"}], "answer": 0, "why": {"s": "抬头一看，却发现自家亮着灯光。却 marks the surprise: not the dark, empty home they pictured.", "t": "抬頭一看，卻發現自家亮著燈光。卻 marks the surprise: not the dark, empty home they pictured."}} },
      { img: "p12", narr: ["3.4"], bubbles: [
        {"who": "mom", "s": "回来啦！快进来，饭马上就好。", "t": "回來啦！快進來，飯馬上就好。", "en": "You're back! Come in, dinner is almost ready."}
      ] },
      { img: "p13", narr: ["4.0", "4.1"], bubbles: [
        {"who": "dad", "s": "你妈昨天接到电话，知道你们今晚回来，今天来新房忙了一天了。", "t": "你媽昨天接到電話，知道你們今晚回來，今天來新房忙了一天了。", "en": "Your mother got a call yesterday and found out you were coming home tonight, so she came to the new place today and worked all day.", "lit": 1}
      ],
        check: {"q": {"s": "父母为什么要一串钥匙？", "t": "父母為什麼要一串鑰匙？"}, "en": "Why did the parents want a set of keys?", "choices": [{"s": "为了让我们回来时，能立刻感受到家的温暖。", "t": "為了讓我們回來時，能立刻感受到家的溫暖。"}, {"s": "为了自己搬进新房住。", "t": "為了自己搬進新房住。"}, {"s": "为了帮我们把新房租出去。", "t": "為了幫我們把新房租出去。"}], "answer": 0, "why": {"s": "原来……只是为了让我们回来时，能立刻感受到家的温暖！原来 = so it turns out.", "t": "原來……只是為了讓我們回來時，能立刻感受到家的溫暖！原來 = so it turns out."}} },
      { img: "p14", narr: ["4.2"], bubbles: [
        {"who": "me", "s": "爸、妈……谢谢你们。", "t": "爸、媽……謝謝你們。", "en": "Dad, Mom... thank you.", "kind": "think"}
      ] }
    ]
  },
  u3: {
    draft: 1,   /* hidden in the app until the pictures and voice clips are in: see the build note */
    cast: {
      zf: {"s": "翟峰", "t": "翟峰", "c": "#3e6b8a"},
      wife: {"s": "妻子", "t": "妻子", "c": "#b5523b"},
      girl: {"s": "女儿", "t": "女兒", "c": "#2f8a6b"},
      mom: {"s": "翟峰的妈妈", "t": "翟峰的媽媽", "c": "#9b4f96"}
    },
    panels: [
      { img: "p01", narr: ["0.0", "0.1"], bubbles: [
        {"who": "wife", "s": "我们工作稳定，有房有车，日子过得不错。", "t": "我們工作穩定，有房有車，日子過得不錯。", "en": "We have steady jobs, a home and a car. Life is good."}
      ] },
      { img: "p02", narr: ["0.2", "0.3", "0.4"], bubbles: [
        {"who": "zf", "s": "我不想一辈子都过这样平静的生活。", "t": "我不想一輩子都過這樣平靜的生活。", "en": "I don't want to live such a quiet life forever.", "kind": "think"}
      ],
        check: {"q": {"s": "翟峰为什么迷上了帆船？", "t": "翟峰為什麼迷上了帆船？"}, "en": "Why did Zhai Feng get hooked on sailing?", "choices": [{"s": "他觉得帆船能带他去任何想去的地方。", "t": "他覺得帆船能帶他去任何想去的地方。"}, {"s": "他想换一份铁路上的工作。", "t": "他想換一份鐵路上的工作。"}, {"s": "他想买一辆更好的车。", "t": "他想買一輛更好的車。"}], "answer": 0, "why": {"s": "帆船能带他撞开“世界之门”：只要有一艘船，就能到任何自己想去的地方。", "t": "帆船能帶他撞開「世界之門」：只要有一艘船，就能到任何自己想去的地方。"}} },
      { img: "p03", narr: ["1.0"], bubbles: [
        {"who": "zf", "s": "就叫它“彩虹号”吧！", "t": "就叫它「彩虹號」吧！", "en": "Let's call her \"Rainbow\"!"},
        {"who": "wife", "s": "房子和车都卖了，以后这艘船就是我们的家。", "t": "房子和車都賣了，以後這艘船就是我們的家。", "en": "The house and the car are sold. From now on this boat is our home."}
      ] },
      { img: "p04", narr: ["1.1"], bubbles: [
        {"who": "zf", "s": "风向、海图、天气……我都要学会。", "t": "風向、海圖、天氣……我都要學會。", "en": "Wind, charts, weather... I have to learn all of it.", "kind": "think"}
      ] },
      { img: "p05", narr: ["1.2"], bubbles: [
        {"who": "mom", "s": "你疯了吗？好好的工作为什么不要了？", "t": "你瘋了嗎？好好的工作為什麼不要了？", "en": "Have you gone crazy? Why would you give up a perfectly good job?"}
      ],
        check: {"q": {"s": "大家怎么看翟峰的决定？", "t": "大家怎麼看翟峰的決定？"}, "en": "What did everyone think of Zhai Feng's decision?", "choices": [{"s": "大家都觉得他疯了。", "t": "大家都覺得他瘋了。"}, {"s": "大家都很支持他。", "t": "大家都很支持他。"}, {"s": "只有他的妻子觉得他疯了。", "t": "只有他的妻子覺得他瘋了。"}], "answer": 0, "why": {"s": "包括翟峰的父母，所有人都觉得，翟峰“疯了”。包括 = including.", "t": "包括翟峰的父母，所有人都覺得，翟峰「瘋了」。包括 = including."}} },
      { img: "p06", narr: ["2.0"], bubbles: [
        {"who": "girl", "s": "爸爸，我们真的出海了！", "t": "爸爸，我們真的出海了！", "en": "Dad, we're really out at sea!"},
        {"who": "zf", "s": "出发！", "t": "出發！", "en": "Let's go!"}
      ] },
      { img: "p07", narr: ["2.1", "2.2"], bubbles: [
        {"who": "wife", "s": "你去休息吧，现在换我来开船。", "t": "你去休息吧，現在換我來開船。", "en": "Go rest. It's my turn to sail now."},
        {"who": "girl", "s": "我画了一艘彩虹色的帆船！", "t": "我畫了一艘彩虹色的帆船！", "en": "I drew a rainbow-colored sailboat!"}
      ] },
      { img: "p08", narr: ["2.3", "2.4"], bubbles: [
        {"who": "zf", "s": "钓到了！今天晚上吃鱼！", "t": "釣到了！今天晚上吃魚！", "en": "Got one! Fish for dinner tonight!"},
        {"who": "wife", "s": "开饭了！今天吃海鲜。", "t": "開飯了！今天吃海鮮。", "en": "Dinner's ready! Seafood today."}
      ],
        check: {"q": {"s": "在船上，女儿每天做什么？", "t": "在船上，女兒每天做什麼？"}, "en": "On the boat, what did the daughter do every day?", "choices": [{"s": "看书、学习、画画儿。", "t": "看書、學習、畫畫兒。"}, {"s": "帮爸爸开船。", "t": "幫爸爸開船。"}, {"s": "跟妈妈做饭。", "t": "跟媽媽做飯。"}], "answer": 0, "why": {"s": "女儿在船上看书、学习、画画儿。休学 = she took time off school, but she kept studying.", "t": "女兒在船上看書、學習、畫畫兒。休學 = she took time off school, but she kept studying."}} },
      { img: "p09", narr: ["3.0", "3.1"], bubbles: [
        {"who": "girl", "s": "今天晚上我们看哪部电影？", "t": "今天晚上我們看哪部電影？", "en": "Which movie are we watching tonight?"}
      ] },
      { img: "p10", narr: ["3.2", "3.3"], bubbles: [
        {"who": "zf", "s": "以前在家里，我们各自在自己的房间，很少聊天。", "t": "以前在家裡，我們各自在自己的房間，很少聊天。", "en": "Back home, we were each in our own rooms and hardly talked.", "kind": "think"}
      ],
        check: {"q": {"s": "跟以前在陆地上比，一家人的晚上有什么不同？", "t": "跟以前在陸地上比，一家人的晚上有什麼不同？"}, "en": "Compared with life on land, how were the family's evenings different?", "choices": [{"s": "现在一家人坐在一起看电影、聊天。", "t": "現在一家人坐在一起看電影、聊天。"}, {"s": "现在每个人都在自己的房间里。", "t": "現在每個人都在自己的房間裡。"}, {"s": "现在一家人晚上都要工作。", "t": "現在一家人晚上都要工作。"}], "answer": 0, "why": {"s": "以前……他们在各自的房间，一家人没有更多的交流。各自 = each on their own.", "t": "以前……他們在各自的房間，一家人沒有更多的交流。各自 = each on their own."}} },
      { img: "p11", narr: ["4.0", "4.1", "4.2"], bubbles: [
        {"who": "wife", "s": "船漏水了！快！", "t": "船漏水了！快！", "en": "The boat is leaking! Quick!"},
        {"who": "zf", "s": "别慌，我来！", "t": "別慌，我來！", "en": "Don't panic, I've got it!"}
      ] },
      { img: "p12", narr: ["4.3", "4.4"], bubbles: [
        {"who": "girl", "s": "爸爸，我怕！", "t": "爸爸，我怕！", "en": "Dad, I'm scared!"},
        {"who": "zf", "s": "别怕，我们在一起。", "t": "別怕，我們在一起。", "en": "Don't be afraid. We're together."}
      ],
        check: {"q": {"s": "他们最怕什么时候？", "t": "他們最怕什麼時候？"}, "en": "When were they most afraid?", "choices": [{"s": "雷电交加的时候。", "t": "雷電交加的時候。"}, {"s": "下午游泳的时候。", "t": "下午游泳的時候。"}, {"s": "晚上看电影的时候。", "t": "晚上看電影的時候。"}], "answer": 0, "why": {"s": "他们最怕雷电交加的时刻，因为小船随时有可能被下一道闪电击到。", "t": "他們最怕雷電交加的時刻，因為小船隨時有可能被下一道閃電擊到。"}} },
      { img: "p13", narr: ["5.0"], bubbles: [
        {"who": "wife", "s": "八个月，四千多海里，我们终于回家了！", "t": "八個月，四千多海里，我們終於回家了！", "en": "Eight months and over four thousand nautical miles. We are finally home!"}
      ] },
      { img: "p14", narr: ["6.0", "6.1", "6.2", "6.3", "6.4"], bubbles: [
        {"who": "zf", "s": "我和太太想要看看这个时代、这个世界到底是什么样子。", "t": "我和太太想要看看這個時代、這個世界到底是什麼樣子。", "en": "My wife and I want to see what this era and this world are really like.", "lit": 1},
        {"who": "zf", "s": "人生有选择，一切可改变。", "t": "人生有選擇，一切可改變。", "en": "Life has choices, and everything can change.", "lit": 1},
        {"who": "girl", "s": "下一站，澳大利亚和新西兰！", "t": "下一站，澳大利亞和新西蘭！", "en": "Next stop: Australia and New Zealand!"}
      ],
        check: {"q": {"s": "翟峰觉得航海是什么？", "t": "翟峰覺得航海是什麼？"}, "en": "What does Zhai Feng think sailing is?", "choices": [{"s": "人生道路上一段长长的台阶，通向他想要的未来。", "t": "人生道路上一段長長的台階，通向他想要的未來。"}, {"s": "一次危险的错误，以后不会再去了。", "t": "一次危險的錯誤，以後不會再去了。"}, {"s": "一份新的工作，可以挣很多钱。", "t": "一份新的工作，可以掙很多錢。"}], "answer": 0, "why": {"s": "一切只是开始: they plan to set out again this November. 台阶 = a flight of steps.", "t": "一切只是開始: they plan to set out again this November. 台階 = a flight of steps."}} }
    ]
  }
};
/* Voice clips: comic/<unit>/a/pNN-J.m4a, one per bubble in order (every chapter). */
Object.keys(window.COMIC).forEach(function (uid) {
  window.COMIC[uid].panels.forEach(function (p, i) { p.bubbles.forEach(function (b, j) { if (!b.a) b.a = 'p' + String(i + 1).padStart(2, '0') + '-' + (j + 1); }); });
});
