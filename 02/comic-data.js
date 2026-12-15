/* COMIC ADVENTURE — chapter scripts.
   narr: reading sentences by "paragraph.sentence" (the textbook text and its recording, never re-typed here).
   bubbles: what the characters say. lit:1 = the textbook's own words (quote or note), otherwise derived from what the text reports.
   kind: 'say' (speech), 'note' (paper note), 'think' (whisper/thought).
   check: a quick question shown after that panel (answer = index of the right choice). */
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
  }
};
/* Voice clips: comic/u1/a/pNN-J.m4a, one per bubble in order. */
window.COMIC.u1.panels.forEach(function (p, i) { p.bubbles.forEach(function (b, j) { if (!b.a) b.a = 'p' + String(i + 1).padStart(2, '0') + '-' + (j + 1); }); });
