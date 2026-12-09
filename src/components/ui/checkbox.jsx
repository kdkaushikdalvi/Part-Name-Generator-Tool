import { cn } from '@/utils/cn'

export function Checkbox({ className, onCheckedChange, onChange, ...props }) {
  return (
    <input
      type="checkbox"
      className={cn('size-4 cursor-pointer rounded border-input accent-blue-700 align-middle', className)}
      onChange={(e) => {
        onChange?.(e)
        onCheckedChange?.(e.target.checked)
      }}
      {...props}
    />
  )
}
