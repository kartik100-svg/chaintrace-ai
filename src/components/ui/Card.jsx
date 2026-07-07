import { forwardRef } from 'react'

const Card = forwardRef(function Card({ children, className = '', ...props }, ref) {
  return (
    <div
      ref={ref}
      className={`bg-panel border border-line rounded-md p-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
})

export default Card
