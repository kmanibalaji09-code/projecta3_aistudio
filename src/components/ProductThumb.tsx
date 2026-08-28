import { useState } from "react";
import { Headphones, Watch, BatteryCharging, Cable, Laptop, Smartphone, Speaker, Wind, Package } from "lucide-react";

const productImages: Record<string, string> = {
  // Product IDs
  "PROD-1001": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  "prod-1": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  "PROD-1002": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  "prod-2": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  "PROD-1003": "https://images.unsplash.com/photo-1609592424364-d6a0a0ba6190?auto=format&fit=crop&w=800&q=80",
  "prod-3": "https://images.unsplash.com/photo-1609592424364-d6a0a0ba6190?auto=format&fit=crop&w=800&q=80",
  "PROD-1004": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
  "prod-4": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
  "PROD-1005": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
  "prod-5": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
  "PROD-1006": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
  "prod-6": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
  "PROD-1007": "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80",
  "prod-7": "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80",
  "PROD-1008": "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80",
  "prod-8": "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80",

  // Keywords & Categories
  headphones: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  audio: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  watch: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  wearables: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  powerbank: "https://images.unsplash.com/photo-1609592424364-d6a0a0ba6190?auto=format&fit=crop&w=800&q=80",
  battery: "https://images.unsplash.com/photo-1609592424364-d6a0a0ba6190?auto=format&fit=crop&w=800&q=80",
  earbuds: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
  stand: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
  office: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
  phonecase: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
  accessories: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
  speaker: "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80",
  "smart home": "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80",
  airpurifier: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80",
  home: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80",
  product: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
};

const iconMap: Record<string, typeof Headphones> = {
  headphones: Headphones,
  watch: Watch,
  powerbank: BatteryCharging,
  earbuds: Cable,
  stand: Laptop,
  phonecase: Smartphone,
  speaker: Speaker,
  airpurifier: Wind,
};

export function ProductThumb({
  image,
  alt = "Product visual",
  className = "",
}: {
  image?: string;
  alt?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  // Normalize image string
  const rawKey = (image || "").trim();
  const lowerKey = rawKey.toLowerCase();

  // Find suitable image URL
  const isDirectImage = 
    rawKey.startsWith("http://") || 
    rawKey.startsWith("https://") || 
    rawKey.startsWith("data:image/") || 
    rawKey.startsWith("blob:");

  const resolvedUrl = isDirectImage
    ? rawKey
    : productImages[rawKey] || productImages[lowerKey] || (rawKey ? undefined : productImages["PROD-1001"]);

  const Icon = iconMap[lowerKey] ?? Package;

  if (resolvedUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-ink-100 flex items-center justify-center ${className}`}>
        <img
          src={resolvedUrl}
          alt={alt}
          loading="lazy"
          crossOrigin="anonymous"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-lg bg-gradient-to-br from-accent-50 to-ink-100 text-accent-600 ${className}`}
    >
      <Icon size={28} strokeWidth={1.5} />
    </div>
  );
}
