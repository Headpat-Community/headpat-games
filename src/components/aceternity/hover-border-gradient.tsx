"use client"

import React from "react"
import { motion } from "framer-motion"

export const HoverBorderGradient = ({
  children,
  containerClassName,
  className,
  borderRadius = "8px",
  duration = 1,
  clockwise = true,
  ...otherProps
}: {
  children: React.ReactNode
  containerClassName?: string
  className?: string
  borderRadius?: string
  duration?: number
  clockwise?: boolean
  [key: string]: any
}) => {
  const [isHovering, setIsHovering] = React.useState(false)

  return (
    <div className={containerClassName}>
      <motion.button
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        {...otherProps}
        className={`relative inline-flex h-auto w-full ${className}`}
        style={{
          borderRadius,
        }}
      >
        {isHovering && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              borderRadius,
              background: `conic-gradient(from 0deg, #a855f7, #ec4899, #a855f7)`,
            }}
            animate={{
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
            }}
            transition={{
              duration,
              repeat: Number.POSITIVE_INFINITY,
            }}
          />
        )}
        <motion.div
          className="absolute inset-[2px] rounded-[calc(8px-2px)] bg-black"
          style={{
            borderRadius: `calc(${borderRadius} - 2px)`,
          }}
        />
        <div className="relative z-10">{children}</div>
      </motion.button>
    </div>
  )
}
