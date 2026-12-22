import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Accessible styled select with smooth, consistent option rendering. */
export function Select({ className, options = [], placeholder, invalid, value, onChange, disabled, ...props }) {
  return (
    <SelectPrimitive.Root
      value={value == null ? '' : String(value)}
      disabled={disabled}
      onValueChange={(nextValue) => onChange?.({ target: { value: nextValue } })}
    >
      <SelectPrimitive.Trigger
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={cn(
          'group flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-gradient-to-b from-white to-slate-50/70 px-3.5 text-left text-sm text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md focus-visible:border-blue-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/10 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:shadow-none data-[placeholder]:text-muted-foreground',
          className,
          invalid && 'border-destructive hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive/10',
        )}
        {...props}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-500 transition-transform duration-200 group-data-[state=open]:rotate-180">
            <ChevronDown className="size-3.5" />
          </span>
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 text-slate-700 shadow-xl shadow-slate-900/10 data-[state=open]:animate-[select-enter_160ms_ease-out] data-[state=closed]:animate-[select-exit_120ms_ease-in]"
        >
          <SelectPrimitive.Viewport className="scroll-thin p-0.5">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={String(option.value)}
                disabled={option.disabled}
                className="relative flex min-h-9 cursor-pointer select-none items-center rounded-lg py-2 pl-3 pr-9 text-sm outline-none transition-colors duration-150 data-[highlighted]:bg-blue-50 data-[highlighted]:text-blue-800 data-[state=checked]:font-semibold data-[disabled]:pointer-events-none data-[disabled]:opacity-40"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5 inline-flex items-center text-blue-600">
                  <Check className="size-4" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
