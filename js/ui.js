/*
  画面の文言。日本語と英語。
  物語そのものの英語は story.en.js にある。
*/
(function (root) {
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const num = (n) => (n >= 0 && n < WORDS.length ? WORDS[n] : String(n));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const ja = {
    doc: 'しわよせ', cover: 'しわよせ', sub: '',
    barLabel: '読書の操作', titleLabel: '表紙', afterLabel: 'しわ寄せ帳', langLabel: 'ことば',
    log: '読み返す', skip: '既読を早送り', auto: '自動', mute: '音を消す', unmute: '音を出す', home: '表紙へ',
    cont: 'つづきから', start: 'はじめから', ends: '結末', set: '文字と音', note: '音を出して、お読みください。', close: '閉じる',
    hintBy: 'しるべのおすすめ', stop: '。',
    rec: 'おすすめ', by: (who) => who + 'のおすすめ',
    timed: 'お返事がなければ、こちらで決めます', cant: '声が、出ない。もう一度',
    cantAria: (full, n) => `${full}。声が出ない。あと${n}回`,
    ask: 'なぜ勧めるのか、訊く', askBack: 'なぜ戻すのか、訊く',
    skipped: '確認は省略されました',
    autoPicked: '◇お返事が、ございませんでしたので。\n◇こちらで、決めておきました。',
    bland: ['信号は、青だった。', '鮭のムニエルは、おいしかった。', '何も、困らなかった。', 'いい夜だった。'],
    rewrite: /福々|餃子|ニラ|焦げ|中華|満席|電話|名取です|犬|老人|左|山のほう|[葵僕]のグラス|人ごみ|謝らなかった|ぶつか|計算から外|お一人様|合う人|名取さんっていう|パーセント」|離れないで/,
    night: (n, k) => `七月の金曜日、第${k}夜`,
    nothingRefused: 'あなたが断ったものは、ありません。今夜、お預かりしたものは、次のとおりです。',
    refused: (n, k) => `あなたが断ったもの、${k}つ。そのしわ寄せと、あなたに返ってきたものです。`,
    noWrinkle: 'しわ寄せは、ありません。',
    again: 'もう一度、はじめからお読みになることを、おすすめします。',
    readAgain: 'はじめから読む', backHome: '表紙へ戻る', thatNight: 'もう一度、あの夜へ', closeBook: '本を閉じる',
    predicted: '満足度予測 97%',
    times: (n) => `${n}回`, notYet: 'まだ',
    speed: '文字の速さ', size: '文字の大きさ', vol: '音の大きさ', language: 'ことば',
    saved: '進み具合は、このブラウザに保存されます。', erase: '記録をすべて消す', eraseSure: 'もう一度押すと、結末も周回もすべて消えます',
    pause: { long: '。!?!?', mid: '、', dots: '…' }, pace: 1,
  };

  const en = {
    doc: 'Shiwayose', cover: 'Shiwa\nyose', sub: 'The wrinkle',
    barLabel: 'Reading controls', titleLabel: 'Title page', afterLabel: 'The wrinkle ledger', langLabel: 'Language',
    log: 'Log', skip: 'Skip read', auto: 'Auto', mute: 'Mute', unmute: 'Unmute', home: 'Title',
    cont: 'Continue', start: 'Start', ends: 'Endings', set: 'Settings', note: 'Best read with the sound on.', close: 'Close',
    hintBy: 'Shirube recommends', stop: '.',
    rec: 'Recommended', by: (who) => who,
    timed: 'If you do not answer, I will decide', cant: 'No voice comes. Again.',
    cantAria: (full, n) => `${full}. No voice comes. ${n} more`,
    ask: 'Ask why', askBack: 'Ask why I should go back',
    skipped: 'Confirmation was skipped',
    autoPicked: '◇As there was no answer.\n◇I have decided for you.',
    bland: ['The light was green.', 'The salmon meunière was delicious.', 'Nothing was any trouble.', 'It was a good night.'],
    rewrite: /Fukufuku|dumpling|[Cc]hive|burnt|Chinese place|We’re full|phone|\bcall (comes|ended)|…A wrong number|hung up|This is Natori|dog|old man|on the left|to the left|a road on the left|toward the hills|Aoi’s glass|My glass|\bcrowd\b|apologi|bump|out of the calculation|Just the one|good match|also called Natori|per cent\.”|Stay close/,
    night: (n) => `A Friday in July · night ${num(n)}`,
    nothingRefused: 'You refused nothing. Tonight, the following were taken into my keeping.',
    refused: (n) => `You refused ${num(n)} thing${n === 1 ? '' : 's'}. This is where the wrinkle went, and what came back to you.`,
    noWrinkle: 'There is no wrinkle.',
    again: 'I recommend that you read it once more, from the beginning.',
    readAgain: 'Read from the beginning', backHome: 'Back to the title', thatNight: 'Once more, to that night', closeBook: 'Close the book',
    predicted: 'Predicted satisfaction 97%',
    times: (n) => `×${n}`, notYet: 'not yet',
    speed: 'Text speed', size: 'Text size', vol: 'Volume', language: 'Language',
    saved: 'Your progress is saved in this browser.', erase: 'Erase all records', eraseSure: 'Press again to erase every ending and every night',
    pause: { long: '.!?', mid: ',;:', dots: '…—' }, pace: .5,
  };

  root.UI = { ja, en, num, cap };
})(typeof window !== 'undefined' ? window : globalThis);
