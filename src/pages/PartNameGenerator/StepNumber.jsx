import { Check } from 'lucide-react'
import { cn } from '@/utils/cn'

export function StepNumber({ n, done }) {
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        done ? 'bg-emerald-600 text-white' : 'bg-blue-100 text-blue-800',
      )}
    >
      {done ? <Check className="size-3.5" /> : n}
    </span>
  )
}
