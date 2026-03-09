"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import Image from "next/image"
import { cn } from "@/lib/utils"

type RecentWinner = {
  id: string
  userName: string
  prizeTitle: string
  amount: number
  imageUrl?: string
  created_at: string
}

type WinnersTickerProps = {
  className?: string
  speed?: number // seconds per full loop
  useRandomNames?: boolean // force random names even when real prize data exists
}

function maskName(nameOrEmail: string): string {
  const base = (nameOrEmail || "").trim()
  if (!base) return "Usuário*****"
  const name = base.includes("@") ? base.split("@")[0] : base
  if (name.length <= 2) return name + "*****"
  const first = name.slice(0, Math.min(6, Math.max(2, Math.floor(name.length * 0.6))))
  return `${first}*****`
}

const FIRST_NAMES = [
  "Bruno",
  "Lucas",
  "Gustavo",
  "Felipe",
  "João",
  "Pedro",
  "Matheus",
  "Rafael",
  "Thiago",
  "Gabriel",
  "Ana",
  "Beatriz",
  "Carolina",
  "Fernanda",
  "Isabela",
  "Juliana",
  "Larissa",
  "Mariana",
  "Nayara",
  "Patrícia",
  "Jaqueline",
  "Rebeca",
  "Sofia",
  "Vitória",
]
const LAST_NAMES = [
  "Almeida",
  "Barbosa",
  "Cardoso",
  "Dias",
  "Esteves",
  "Ferreira",
  "Gomes",
  "Henrique",
  "Ibrahim",
  "Jesus",
  "Lima",
  "Machado",
  "Nogueira",
  "Oliveira",
  "Pereira",
  "Queiroz",
  "Rocha",
  "Silva",
  "Souza",
  "Teixeira",
  "Vasconcelos",
  "Xavier",
  "Zanetti",
]

const RANDOM_AMOUNTS = [
  1, 5, 7, 9, 10, 11, 12, 13, 15, 20, 25, 30, 50, 75, 100, 150, 200, 250, 500, 700, 1000, 1500, 2000,
]

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}
function randomName(): string {
  const first = randomItem(FIRST_NAMES)
  const last = randomItem(LAST_NAMES)
  // retorna nome curto para caber melhor
  return `${first} ${last.slice(0, 2)}`
}

function formatBRL(value: number): string {
  try {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
  } catch {
    return `R$ ${value.toFixed(2)}`
  }
}

function normalizeAmount(value: number | undefined | null): number {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return randomItem(RANDOM_AMOUNTS)
  return n
}

export default function WinnersTicker({ className, speed = 35, useRandomNames = true }: WinnersTickerProps) {
  const [winners, setWinners] = useState<RecentWinner[]>([])
  const [isPaused, setIsPaused] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const [demoData, setDemoData] = useState<RecentWinner[]>([])

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const mod = await import("@/lib/data")
        const list: RecentWinner[] = (mod.getRecentWinnersLocal?.(30) as RecentWinner[]) || []
        if (!mounted) return
        if (list.length > 0) {
          // Substitui por nomes aleatórios se solicitado
          setWinners(
            list.map((w) => ({
              ...w,
              userName: useRandomNames ? maskName(randomName()) : maskName(w.userName),
              amount: normalizeAmount(w.amount),
            })),
          )
        } else {
          if (demoData.length === 0) {
            // Gerar dados demo apenas uma vez
            const demoPool: Omit<RecentWinner, "id" | "userName" | "created_at">[] = [
              { prizeTitle: "iPhone 15 Pro", amount: 11000, imageUrl: "/iphone-15-pro.png" },
              { prizeTitle: "Air Jordan 1 Low", amount: 1100, imageUrl: "/classic-basketball-sneaker.png" },
              { prizeTitle: "PowerBank", amount: 60, imageUrl: "/portable-charger.png" },
              { prizeTitle: "Moto CG 160 Start", amount: 16500, imageUrl: "/classic-red-motorcycle.png" },
              { prizeTitle: "Churrasqueira", amount: 20000, imageUrl: "/outdoor-barbecue-grill.png" },
              { prizeTitle: "1 Real", amount: 1, imageUrl: "/one-real-coin.png" },
              { prizeTitle: "700 Reais", amount: 700, imageUrl: "/images/money-bills.png" },
              { prizeTitle: "Smartphone Samsung", amount: 2500, imageUrl: "/smartphone.png" },
              { prizeTitle: "Notebook Gamer", amount: 4500, imageUrl: "/gaming-laptop.png" },
              { prizeTitle: "TV 55 Polegadas", amount: 3200, imageUrl: "/smart-tv.png" },
              { prizeTitle: "Console PlayStation", amount: 2800, imageUrl: "/gaming-console.png" },
              { prizeTitle: "Fone Bluetooth", amount: 350, imageUrl: "/wireless-headphones.png" },
              { prizeTitle: "Tablet Android", amount: 800, imageUrl: "/tablet.png" },
              { prizeTitle: "Smartwatch", amount: 450, imageUrl: "/smartwatch.png" },
              { prizeTitle: "Câmera Digital", amount: 1200, imageUrl: "/camera.png" },
              { prizeTitle: "Bicicleta Elétrica", amount: 3500, imageUrl: "/electric-bike.png" },
              { prizeTitle: "Kit Ferramentas", amount: 280, imageUrl: "/tool-kit.png" },
              { prizeTitle: "Micro-ondas", amount: 650, imageUrl: "/microwave.png" },
            ]
            const now = Date.now()
            const demo: RecentWinner[] = Array.from({ length: 50 }).map((_, i) => {
              const base = randomItem(demoPool)
              return {
                id: `demo-${i}`,
                userName: maskName(randomName()),
                prizeTitle: base.prizeTitle,
                amount: normalizeAmount(base.amount),
                imageUrl: base.imageUrl,
                created_at: new Date(now - i * 60_000).toISOString(), // 1 minuto entre cada
              }
            })
            setDemoData(demo)
            setWinners(demo)
          } else {
            setDemoData((prev) => {
              const rotated = prev.map((item, index) => ({
                ...item,
                userName: maskName(randomName()), // Novo nome a cada rotação
                id: `demo-${Date.now()}-${index}`, // Novo ID para evitar duplicatas
              }))
              // Rotacionar array para variar a ordem
              const shifted = [...rotated.slice(3), ...rotated.slice(0, 3)]
              setWinners(shifted)
              return shifted
            })
          }
        }
      } catch {
        // ignore
      }
    }
    load()
    const interval = setInterval(load, 8000) // Reduzir para 8 segundos para mais dinamismo
    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [useRandomNames, demoData.length])

  const multiplied = useMemo(() => [...winners, ...winners, ...winners], [winners])

  return (
    <section
      className={cn(
        "w-full overflow-hidden rounded-xl border border-neutral-800/70 bg-neutral-950/80 backdrop-blur supports-[backdrop-filter]:bg-neutral-950/60",
        className,
      )}
      aria-label="Últimos vencedores"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="relative inline-flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          <span className="text-xs font-semibold tracking-wide text-emerald-400 uppercase">Ao Vivo</span>
        </div>
      </div>
      <div
        className="group relative select-none overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          ref={trackRef}
          className="ticker-track flex gap-2 sm:gap-3 pr-2 sm:pr-3"
          style={{
            animationDuration: `${Math.max(20, speed)}s`,
            animationPlayState: isPaused ? "paused" : "running",
          }}
        >
          {multiplied.map((w, idx) => (
            <Card
              key={w.id + "-" + idx}
              className="flex min-w-[200px] sm:min-w-[280px] max-w-[280px] sm:max-w-[340px] flex-1 items-center gap-2 sm:gap-3 rounded-lg border-neutral-800/70 bg-neutral-900/80 px-2 sm:px-3 py-2 sm:py-3 shrink-0"
            >
              <div className="relative h-8 w-8 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-md border border-neutral-800 bg-neutral-800/50">
                <Image
                  src={w.imageUrl || "/prize-icon.png"}
                  alt={"Imagem do prêmio"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 32px, 40px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs sm:text-[13px] font-semibold text-amber-300">{w.userName}</div>
                <div className="truncate text-[10px] sm:text-xs text-neutral-300">{w.prizeTitle || "Prêmio"}</div>
                <div className="text-xs sm:text-sm font-bold text-emerald-400">{formatBRL(w.amount)}</div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <style jsx>{`
        .ticker-track {
          animation: ticker-scroll linear infinite;
          will-change: transform;
          display: flex;
        }
        @keyframes ticker-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .ticker-track {
            animation: none;
          }
        }
      `}</style>
    </section>
  )
}

// function TickerTrack({ items }: { items: RecentWinner[] }) {
//   return (
//     <>
//       {items.map((w, idx) => (
//         <Card
//           key={w.id + "-" + idx}
//           className="flex min-w-[200px] sm:min-w-[280px] max-w-[280px] sm:max-w-[340px] flex-1 items-center gap-2 sm:gap-3 rounded-lg border-neutral-800/70 bg-neutral-900/80 px-2 sm:px-3 py-2 sm:py-3 shrink-0"
//         >
//           <div className="relative h-8 w-8 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-md border border-neutral-800 bg-neutral-800/50">
//             <Image
//               src={w.imageUrl || "/prize-icon.png"}
//               alt={"Imagem do prêmio"}
//               fill
//               className="object-cover"
//               sizes="(max-width: 640px) 32px, 40px"
//             />
//           </div>
//           <div className="min-w-0 flex-1">
//             <div className="truncate text-xs sm:text-[13px] font-semibold text-amber-300">{w.userName}</div>
//             <div className="truncate text-[10px] sm:text-xs text-neutral-300">{w.prizeTitle || "Prêmio"}</div>
//             <div className="text-xs sm:text-sm font-bold text-emerald-400">{formatBRL(w.amount)}</div>
//           </div>
//         </Card>
//       ))}
//     </>
//   )
// }
