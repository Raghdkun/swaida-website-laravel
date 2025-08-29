import { Toaster as Sonner } from "sonner"
import { useEffect, useState } from "react"

// Custom styles for toast elements using CSS variables
const toastStyles = `
  .toaster [data-sonner-toast] {
    background: rgb(var(--background)) !important;
    border: 1px solid rgb(var(--border)) !important;
    color: rgb(var(--foreground)) !important;
  }
  
  .toaster [data-sonner-toast] [data-description] {
    color: rgb(var(--muted-foreground)) !important;
  }
  
  .toaster [data-sonner-toast] [data-button] {
    background: rgb(var(--primary)) !important;
    color: rgb(var(--primary-foreground)) !important;
  }
  
  .toaster [data-sonner-toast] [data-cancel] {
    background: rgb(var(--muted)) !important;
    color: rgb(var(--muted-foreground)) !important;
  }
`

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const [theme, setTheme] = useState<"light" | "dark">("light")

  useEffect(() => {
    // Check initial theme
    const updateTheme = () => {
      const isDark = document.documentElement.classList.contains('dark')
      setTheme(isDark ? 'dark' : 'light')
    }

    // Set initial theme
    updateTheme()

    // Watch for theme changes
    const observer = new MutationObserver(updateTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })

    // Inject custom styles
    const styleElement = document.createElement('style')
    styleElement.textContent = toastStyles
    document.head.appendChild(styleElement)

    return () => {
      observer.disconnect()
      if (styleElement.parentNode) {
        styleElement.parentNode.removeChild(styleElement)
      }
    }
  }, [])

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast shadow-lg",
          description: "group-[.toast]:opacity-90",
          actionButton: "group-[.toast]:opacity-90",
          cancelButton: "group-[.toast]:opacity-75",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
