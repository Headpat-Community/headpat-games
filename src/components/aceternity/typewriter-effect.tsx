"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"

export const TypewriterEffect = ({
  words,
  className = "",
  cursorClassName = "",
}: {
  words: Array<{
    text: string
    className?: string
  }>
  className?: string
  cursorClassName?: string
}) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [currentCharIndex, setCurrentCharIndex] = useState(0)

  useEffect(() => {
    if (currentWordIndex >= words.length) return

    const word = words[currentWordIndex]
    const timer = setTimeout(() => {
      if (currentCharIndex < word.text.length) {
        setCurrentCharIndex(currentCharIndex + 1)
      } else {
        setCurrentWordIndex(currentWordIndex + 1)
        setCurrentCharIndex(0)
      }
    }, 50)

    return () => clearTimeout(timer)
  }, [currentCharIndex, currentWordIndex, words])

  return (
    <div className={`text-4xl sm:text-5xl font-black leading-tight ${className}`}>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className={word.className}>
          {wordIndex < currentWordIndex && word.text + " "}
          {wordIndex === currentWordIndex && word.text.substring(0, currentCharIndex)}
        </span>
      ))}
      {currentWordIndex < words.length && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY }}
          className={cursorClassName || "text-purple-400"}
        >
          |
        </motion.span>
      )}
    </div>
  )
}
