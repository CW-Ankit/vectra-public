"use client"

import * as React from "react"
import { FlaskConical, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

export function BrandToggle() {
  const [brand, setBrand] = React.useState<"og" | "experimental">("og")

  React.useEffect(() => {
    const savedBrand = localStorage.getItem("vectra-brand") as "og" | "experimental"
    if (savedBrand) {
      setBrand(savedBrand)
      document.documentElement.setAttribute("data-brand", savedBrand)
    }
  }, [])

  const toggleBrand = () => {
    const newBrand = brand === "og" ? "experimental" : "og"
    setBrand(newBrand)
    localStorage.setItem("vectra-brand", newBrand)
    if (newBrand === "experimental") {
      document.documentElement.setAttribute("data-brand", "experimental")
    } else {
      document.documentElement.removeAttribute("data-brand")
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleBrand}
      className="rounded-full gap-2 border-primary/20 hover:border-primary transition-all"
    >
      {brand === "og" ? (
        <>
          <Sparkles className="h-4 w-4 text-primary" />
          <span>OG Theme</span>
        </>
      ) : (
        <>
          <FlaskConical className="h-4 w-4 text-primary" />
          <span>Experimental</span>
        </>
      )}
    </Button>
  )
}
