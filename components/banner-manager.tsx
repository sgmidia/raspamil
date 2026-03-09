"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import type { Banner } from "@/lib/types"
import { getBanners } from "@/lib/data"
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react"

export default function BannerManagerPublic() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const all = getBanners().filter((b) => b.is_active)
    setBanners(all)
  }, [])

  useEffect(() => {
    if (banners.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [banners.length])

  const currentBanner = banners[currentIndex]

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length)
  }

  if (banners.length === 0) return null

  return (
    <section className="w-full">
      <div className="banner-wrapper">
        <div className="banner-carousel relative w-full h-48 sm:h-64 md:h-80 lg:h-96 overflow-hidden rounded-lg">
          {/* Banner image */}
          <img
            src={currentBanner.image_url || "/placeholder.svg?height=480&width=1280&query=banner-featured-home"}
            alt={currentBanner.title}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            onError={(e) => {
              e.currentTarget.src = "/banner-public-fallback.png"
            }}
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

          {/* Content */}
          <div className="absolute inset-0 p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col justify-end">
            <div className="max-w-5xl">
              <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold leading-tight text-white">
                {currentBanner.title}
              </h3>
              {currentBanner.description && (
                <p className="mt-2 sm:mt-3 text-sm sm:text-base md:text-lg lg:text-xl text-white/90 line-clamp-2">
                  {currentBanner.description}
                </p>
              )}
              {currentBanner.link_url && (
                <div className="mt-3 sm:mt-4">
                  <Button asChild size="sm" className="neon-button text-xs sm:text-sm md:text-base">
                    <a href={currentBanner.link_url} aria-label={`Ir para ${currentBanner.title}`}>
                      <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                      Saiba mais
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>

          {banners.length > 1 && (
            <>
              <button
                onClick={goToPrevious}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 sm:p-3 transition-all"
                aria-label="Banner anterior"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
              </button>
              <button
                onClick={goToNext}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 sm:p-3 transition-all"
                aria-label="Próximo banner"
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
              </button>
            </>
          )}

          {banners.length > 1 && (
            <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-all ${
                    index === currentIndex ? "bg-white w-6 sm:w-8" : "bg-white/50"
                  }`}
                  aria-label={`Ir para banner ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
