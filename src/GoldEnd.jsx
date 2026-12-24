import React from 'react'

export function GoldEnd({ children }) {
  const [, words, mark] = children.match(/^(.*?)([.!?…]*)$/su)
  return <>{words}{mark && <span>{mark}</span>}</>
}
