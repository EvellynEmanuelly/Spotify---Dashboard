import * as React from "react"

const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    onValueChange?: (value: string) => void
  }
>(({ className = "", onValueChange, children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      onChange={(e) => onValueChange?.(e.target.value)}
      className={`w-full rounded-md border bg-white px-3 py-2 text-sm ${className}`}
      {...props}
    >
      {children}
    </select>
  </div>
))
Select.displayName = "Select"

const SelectTrigger = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      className={`flex h-10 items-center justify-between rounded-md border px-3 py-2 ${className}`}
      {...props}
    />
  )
)
SelectTrigger.displayName = "SelectTrigger"

const SelectValue = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className = "", ...props }, ref) => (
    <span
      ref={ref}
      className={`block truncate ${className}`}
      {...props}
    />
  )
)
SelectValue.displayName = "SelectValue"

const SelectContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      className={`absolute z-50 w-full min-w-[8rem] overflow-hidden rounded-md border bg-white shadow-md mt-1 ${className}`}
      {...props}
    />
  )
)
SelectContent.displayName = "SelectContent"

const SelectItem = React.forwardRef<HTMLOptionElement, React.OptionHTMLAttributes<HTMLOptionElement>>(
  ({ className = "", ...props }, ref) => (
    <option
      ref={ref}
      className={`relative flex cursor-default select-none items-center py-1.5 px-2 text-sm outline-none hover:bg-gray-100 ${className}`}
      {...props}
    />
  )
)
SelectItem.displayName = "SelectItem"

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }