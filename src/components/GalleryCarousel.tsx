"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

type GalleryItem = {
  id: string;
  imageUrl: string;
  title: string | null;
  description: string | null;
  position: number;
};

export default function GalleryCarousel({ items }: { items: GalleryItem[] }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % items.length);
    }, 5000);
    return () => clearInterval(t);
  }, [items.length]);

  if (items.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center border-dashed border-2">
        <h3 className="text-xl font-bold">Gallery coming soon</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Photos from upcoming events will appear here.
        </p>
      </div>
    );
  }

  const goPrev = () => setIdx((i) => (i - 1 + items.length) % items.length);
  const goNext = () => setIdx((i) => (i + 1) % items.length);

  return (
    <div className="relative aspect-[16/7] rounded-3xl overflow-hidden border border-white/5 bg-black/30">
      {items.map((img, i) => (
        <div
          key={img.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === idx ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={img.imageUrl}
            alt={img.title || "Gallery"}
            fill
            className="object-cover"
            sizes="100vw"
            unoptimized
            priority={i === 0}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            {img.title && (
              <h3 className="text-2xl font-outfit font-bold text-white">
                {img.title}
              </h3>
            )}
            {img.description && (
              <p className="text-sm text-white/70 mt-1 max-w-2xl">
                {img.description}
              </p>
            )}
          </div>
        </div>
      ))}

      {items.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute top-1/2 left-4 -translate-y-1/2 p-2 rounded-full bg-black/40 border border-white/10 hover:bg-black/60 backdrop-blur"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goNext}
            className="absolute top-1/2 right-4 -translate-y-1/2 p-2 rounded-full bg-black/40 border border-white/10 hover:bg-black/60 backdrop-blur"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`h-2 rounded-full transition-all ${
                  i === idx
                    ? "bg-sst-teal w-8"
                    : "bg-white/30 w-2 hover:bg-white/50"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
