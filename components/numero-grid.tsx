"use client"

import type { Numero } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface NumeroGridProps {
  numeros: Numero[]
  selectedNumeros: Numero[] // Novo: array de números selecionados
  onNumeroToggle: (numero: Numero) => void // Novo: função para alternar seleção
}

export default function NumeroGrid({ numeros, selectedNumeros, onNumeroToggle }: NumeroGridProps) {
  const formatNumero = (num: number) => {
    return num.toString().padStart(3, "0")
  }

  const isSelected = (numero: Numero) => selectedNumeros.some((n) => n.id === numero.id)

  return (
    <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2 p-4 bg-card rounded-lg shadow-md">
      {numeros
        .sort((a, b) => a.numero - b.numero)
        .map((numero) => (
          <Button
            key={numero.id}
            variant="outline"
            className={cn(
              "w-full h-12 text-lg font-semibold",
              {
                "bg-green-500 text-white hover:bg-green-600": numero.status === "disponivel" && !isSelected(numero),
                "bg-yellow-500 text-white hover:bg-yellow-600": numero.status === "reservado",
                "bg-red-500 text-white hover:bg-red-600": numero.status === "vendido",
                "bg-blue-500 text-white hover:bg-blue-600 border-2 border-blue-700": isSelected(numero), // Estilo para selecionado
              },
              "transition-colors duration-200",
            )}
            onClick={() => onNumeroToggle(numero)} // Chama a nova função
            disabled={numero.status !== "disponivel" && !isSelected(numero)} // Desabilita se não disponível e não selecionado
          >
            {formatNumero(numero.numero)}
          </Button>
        ))}
    </div>
  )
}
