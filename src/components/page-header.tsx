import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
  } from "@/components/ui/breadcrumb"
  
  type PageHeaderProps = {
    title: string;
    breadcrumbs: { label: string; href: string }[];
  }
  
  export function PageHeader({ title, breadcrumbs }: PageHeaderProps) {
    return (
      <section className="bg-muted/40 py-8 border-b">
        <div className="container mx-auto px-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.href}>
                  <BreadcrumbItem>
                    {index === breadcrumbs.length - 1 ? (
                      <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="text-4xl font-headline font-bold mt-4">{title}</h1>
        </div>
      </section>
    )
  }
  
  // Need to add breadcrumb component from shadcn
  import * as React from "react"
  import { Slot } from "@radix-ui/react-slot"
  import { ChevronRight, MoreHorizontal } from "lucide-react"
  
  import { cn } from "@/lib/utils"
  
  const BreadcrumbOld = React.forwardRef<
    HTMLElement,
    React.ComponentPropsWithoutRef<"nav"> & {
      separator?: React.ReactNode
    }
  >(({ ...props }, ref) => <nav ref={ref} aria-label="breadcrumb" {...props} />)
  BreadcrumbOld.displayName = "Breadcrumb"
  
  const BreadcrumbListOld = React.forwardRef<
    HTMLOListElement,
    React.ComponentPropsWithoutRef<"ol">
  >(({ className, ...props }, ref) => (
    <ol
      ref={ref}
      className={cn(
        "flex flex-wrap items-center gap-1.5 break-words text-sm text-muted-foreground sm:gap-2.5",
        className
      )}
      {...props}
    />
  ))
  BreadcrumbListOld.displayName = "BreadcrumbList"
  
  const BreadcrumbItemOld = React.forwardRef<
    HTMLLIElement,
    React.ComponentPropsWithoutRef<"li">
  >(({ className, ...props }, ref) => (
    <li
      ref={ref}
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  ))
  BreadcrumbItemOld.displayName = "BreadcrumbItem"
  
  const BreadcrumbLinkOld = React.forwardRef<
    HTMLAnchorElement,
    React.ComponentPropsWithoutRef<"a"> & {
      asChild?: boolean
    }
  >(({ asChild, className, ...props }, ref) => {
    const Comp = asChild ? Slot : "a"
  
    return (
      <Comp
        ref={ref}
        className={cn("transition-colors hover:text-foreground", className)}
        {...props}
      />
    )
  })
  BreadcrumbLinkOld.displayName = "BreadcrumbLink"
  
  const BreadcrumbPageOld = React.forwardRef<
    HTMLSpanElement,
    React.ComponentPropsWithoutRef<"span">
  >(({ className, ...props }, ref) => (
    <span
      ref={ref}
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("font-normal text-foreground", className)}
      {...props}
    />
  ))
  BreadcrumbPageOld.displayName = "BreadcrumbPage"
  
  const BreadcrumbSeparatorOld = ({
    children,
    className,
    ...props
  }: React.ComponentProps<"li">) => (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  )
  BreadcrumbSeparatorOld.displayName = "BreadcrumbSeparator"
  
  const BreadcrumbEllipsisOld = ({
    className,
    ...props
  }: React.ComponentProps<"span">) => (
    <span
      role="presentation"
      aria-hidden="true"
      className={cn("flex h-9 w-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="h-4 w-4" />
      <span className="sr-only">More</span>
    </span>
  )
  BreadcrumbEllipsisOld.displayName = "BreadcrumbElipssis"
  
  export {
    BreadcrumbOld as Breadcrumb,
    BreadcrumbListOld as BreadcrumbList,
    BreadcrumbItemOld as BreadcrumbItem,
    BreadcrumbLinkOld as BreadcrumbLink,
    BreadcrumbPageOld as BreadcrumbPage,
    BreadcrumbSeparatorOld as BreadcrumbSeparator,
    BreadcrumbEllipsisOld as BreadcrumbEllipsis,
  }
  