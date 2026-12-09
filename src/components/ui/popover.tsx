"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "cn"

const PopoverContainerContext = React.createContext<{
  container: HTMLElement | null
  boundary: HTMLElement | null
  registerTrigger: (node: HTMLElement | null) => void
}>({
  container: null,
  boundary: null,
  registerTrigger: () => {},
})

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)
  const [boundary, setBoundary] = React.useState<HTMLElement | null>(null)
  const registerTrigger = React.useCallback((node: HTMLElement | null) => {
    const scope =
      (node?.closest(".cashier-ds, .cashier-paper, .dark") as HTMLElement | null) ??
      null
    const surface =
      (node?.closest('[role="dialog"], [data-cashier-surface]') as HTMLElement | null) ??
      scope
    setContainer((prev) => (prev === scope ? prev : scope))
    setBoundary((prev) => (prev === surface ? prev : surface))
  }, [])

  const contextValue = React.useMemo(
    () => ({ container, boundary, registerTrigger }),
    [container, boundary, registerTrigger]
  )

  return (
    <PopoverContainerContext.Provider value={contextValue}>
      <PopoverPrimitive.Root data-slot="popover" {...props} />
    </PopoverContainerContext.Provider>
  )
}

function PopoverTrigger({
  ref,
  ...props
}: PopoverPrimitive.Trigger.Props & React.RefAttributes<HTMLElement>) {
  const { registerTrigger } = React.useContext(PopoverContainerContext)
  const mergedRef = React.useCallback(
    (node: HTMLElement | null) => {
      registerTrigger(node)
      if (typeof ref === "function") {
        ref(node as HTMLButtonElement | null)
      } else if (ref && "current" in ref) {
        ;(ref as React.MutableRefObject<HTMLElement | null>).current = node
      }
    },
    [ref, registerTrigger]
  )
  return (
    <PopoverPrimitive.Trigger
      ref={mergedRef}
      data-slot="popover-trigger"
      {...props}
    />
  )
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  const { container, boundary } = React.useContext(PopoverContainerContext)
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        collisionBoundary={boundary ?? undefined}
        collisionPadding={16}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "z-50 flex w-72 origin-(--transform-origin) flex-col gap-0.5 rounded-card bg-popover p-3.5 text-popover-foreground shadow-[var(--shadow-popover,0_10px_28px_rgba(15,23,42,0.12))] outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("type-body-medium text-foreground", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("type-subtitle", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
