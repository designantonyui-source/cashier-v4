import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function StoryPage({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-background px-5 py-10 text-foreground">
      <div className="mx-auto grid w-full max-w-5xl gap-12">{children}</div>
    </div>
  )
}

export function StorySection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-5">
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">{title}</h1>
        {description ? (
          <p className="mt-1 text-[15px] leading-6 text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

export function StorySpecimen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-card border border-hairline bg-surface-1 p-5", className)}>
      {children}
    </div>
  )
}
