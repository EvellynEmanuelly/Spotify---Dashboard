import * as React from "react"

interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onCheckedChange?: (checked: boolean) => void
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className = "", onCheckedChange, checked, ...props }, ref) => {
    return (
      <input
        type="checkbox"
        ref={ref}
        checked={checked}
        onChange={(e) => onCheckedChange?.(e.target.checked)}
        className={`relative h-6 w-11 cursor-pointer appearance-none rounded-full bg-gray-200 transition-colors 
          checked:bg-green-500 
          before:absolute before:left-[2px] before:top-[2px] 
          before:h-5 before:w-5 before:rounded-full before:bg-white before:transition-all before:content-['']
          checked:before:translate-x-full ${className}`}
        {...props}
      />
    )
  }
)
Switch.displayName = "Switch"

export { Switch } 