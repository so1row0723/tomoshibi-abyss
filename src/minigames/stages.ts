/** ミニゲーム「絶対押すなボタン」の、ステージの並びとせりふ。動きは components/ForbiddenStages.tsx に id ごとにある */

export type StageId =
  | 'notice' | 'runaway' | 'words' | 'impostors' | 'mash' | 'flip' | 'countdown' | 'interrupt' | 'lock' | 'colors'
  | 'feint' | 'shutter' | 'blackout' | 'hold' | 'sonar' | 'dialogs' | 'daruma' | 'cursors' | 'stamina' | 'finale'
  | 'quiz' | 'barrage'

export interface StageDef {
  id: StageId
  name: string
  /** 怒ったUIのせりふ */
  taunt: string
}

export const STAGES: StageDef[] = [
  { id: 'notice', name: '注意書き', taunt: 'このボタンは、絶対に押さないでください。……絶対ですよ？' },
  { id: 'runaway', name: '逃げるボタン', taunt: '押しましたね！？ なら、逃げるまでです！' },
  { id: 'words', name: '言葉の罠', taunt: '押していいのは「押すな」だけ。「押せ」を押したら最初からです！' },
  { id: 'impostors', name: '偽ボタン大量増殖', taunt: '本物の「押すな」は、この中に1つだけ。見分けられますか？' },
  { id: 'mash', name: '連打ストップ', taunt: '10回連打しろ！ ……ぴったり10回で止まれるならね！' },
  { id: 'flip', name: '逆さまの世界', taunt: '世界ごと、ひっくり返してやります！ 「押せ」も混ぜておきました！' },
  { id: 'countdown', name: '「押せ！」詐欺', taunt: '「押せ！」の合図で、押してくださいね。……信じるんですか？' },
  { id: 'interrupt', name: '割り込み確認', taunt: 'どうぞ押してください。ちょっと確認が出るかもしれませんけど。' },
  { id: 'lock', name: 'ロック解除パズル', taunt: '鍵をかけました！ 大きい数字から順に押さないと、爆発しますよ！' },
  { id: 'colors', name: '色と文字の罠', taunt: '「色」と「文字」、どちらの話をしているか、よ〜く読むことです！' },
  { id: 'feint', name: '長押しフェイント', taunt: '長押ししろ！ ただし、離せと言われたらすぐ離せ！' },
  { id: 'shutter', name: '鉄のシャッター', taunt: 'シャッター完備です！ 閉まっているときに触ったら、アウト！' },
  { id: 'blackout', name: '停電', taunt: '明かりを消しました。暗闇には「押せ」も潜んでいますよ。' },
  { id: 'quiz', name: '5問連続クイズ', taunt: '厳重にロックしました！ このゲームのクイズに5問連続で正解しないと、開きません！' },
  { id: 'hold', name: '最後まで離すな', taunt: '今度は最後まで離すな！ ボタンが何を言っても、です！' },
  { id: 'sonar', name: '透明ボタン探知', taunt: 'ボタンを透明にしました！ 近いほど速い「ピッ」が頼りです。何もない所を押したらアウト！' },
  { id: 'dialogs', name: '確認ダイアログ地獄', taunt: '念のため、念のため、念のため確認します。1つでも間違えたら最初から！' },
  { id: 'daruma', name: 'だるまさんがころんだ', taunt: '後ろを向いている間だけ、押せるかもしれませんね。見ているときは、許しません！' },
  { id: 'cursors', name: '偽カーソル大量発生', taunt: 'あなたのカーソルは、どれでしょう？ 「押せ」を押したら最初からです！' },
  { id: 'barrage', name: '弾幕サバイバル', taunt: 'バリア展開！ 8秒間、カーソルに1発でも当たったら終わりです！！' },
  { id: 'stamina', name: '体力ゲージ', taunt: 'もう怒りました！！ 体力20！ 休むと回復しますからね！！' },
  { id: 'finale', name: '最終決戦', taunt: '逃走、分身、反転、割り込み！ 全部まとめて、これで最後です！！' },
]
