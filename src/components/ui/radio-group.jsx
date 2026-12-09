import { cn } from '@/utils/cn'

/** options: [{ value, label }] */
export function RadioGroup({ name, value, onValueChange, options, className }) {
  return (
    <div role="radiogroup" className={cn('flex flex-wrap items-center gap-4', className)}>
      {options.map((o) => (
        <label key={o.value} className="flex cursor-pointer items-center gap-1.5 text-sm text-slate-700">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onValueChange(o.value)}
            className="size-4 cursor-pointer accent-blue-700"
          />
          {o.label}
        </label>
      ))}
    </div>
  )
}
