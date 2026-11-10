'use client'

import * as React from 'react'
import { CustomSelect, type SelectOption } from './custom-select'

export interface SelectProps {
  id?: string
  name?: string
  value?: string
  defaultValue?: string
  onChange?: (e: any) => void
  disabled?: boolean
  className?: string
  children?: React.ReactNode
  size?: 'sm' | 'md'
}

export function Select({
  id,
  name,
  value: controlledValue,
  defaultValue,
  onChange,
  disabled,
  className,
  children,
  size = 'md',
}: SelectProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue || '')
  const value = controlledValue !== undefined ? controlledValue : internalValue

  const options: SelectOption[] = React.useMemo(() => {
    const opts: SelectOption[] = []
    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child)) {
        const val = (child.props as any).value ?? ''
        const label = (child.props as any).children ?? val
        opts.push({
          value: String(val),
          label: typeof label === 'string' ? label : String(val),
        })
      }
    })
    return opts
  }, [children])

  const handleChange = (newVal: string) => {
    if (controlledValue === undefined) {
      setInternalValue(newVal)
    }
    if (onChange) {
      const syntheticEvent = {
        target: { value: newVal, id, name },
        currentTarget: { value: newVal, id, name },
      }
      onChange(syntheticEvent as any)
    }
  }

  return (
    <CustomSelect
      id={id}
      name={name}
      value={value}
      onChange={handleChange}
      options={options}
      disabled={disabled}
      className={className}
      size={size}
    />
  )
}

Select.displayName = 'Select'
