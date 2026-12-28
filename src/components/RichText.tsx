import { Fragment } from 'react'
import { KEYWORD } from '../data/keywords'
import { splitKeywords } from '../game/cardStatus'

/** 数値だけを大きな太字にする */
const withNumbers = (text: string) =>
  text.split(/(\+?\d+(?:\.\d+)?)/).map((piece, i) =>
    i % 2 ? (
      <b key={i} className="card-number">
        {piece}
      </b>
    ) : (
      piece
    ),
  )

/** 効果の説明文。重要な言葉を、その色の太字にする。暗い板の上で使う */
export function RichText({ text }: { text: string }) {
  return splitKeywords(text).map((part, i) =>
    part.keyword ? (
      <b key={i} className="card-keyword" style={{ color: KEYWORD[part.keyword].color }}>
        {withNumbers(part.text)}
      </b>
    ) : (
      <Fragment key={i}>{withNumbers(part.text)}</Fragment>
    ),
  )
}
