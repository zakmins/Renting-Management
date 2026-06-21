import { forwardRef } from 'react'

const VARIANTS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
}
const SIZES = { sm: 'btn-sm', md: 'btn-md', lg: 'btn-lg' }

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', as: Comp = 'button', className = '', children, ...props },
  ref
) {
  const cls = `${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`
  return (
    <Comp ref={ref} className={cls} {...props}>
      {children}
    </Comp>
  )
})

export default Button
