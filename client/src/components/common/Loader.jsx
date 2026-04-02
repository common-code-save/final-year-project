import React from 'react'
import { clsx } from 'clsx'

const Loader = ({ size = 'md', className, ...props }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  }

  const classes = clsx(
    'animate-spin rounded-full border-2 border-gray-300 border-t-blue-600',
    sizes[size],
    className
  )

  return (
    <div className="flex items-center justify-center" {...props}>
      <div className={classes}></div>
    </div>
  )
}

export default Loader
