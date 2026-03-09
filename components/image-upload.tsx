"use client"

import type React from "react"
import { memo, useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { ImageIcon, Upload, XCircle } from "lucide-react"

interface ImageUploadProps {
  onUploadSuccess?: (url: string) => void
  onImageUpload?: (url: string) => void
  initialImageUrl?: string
  currentImage?: string
  label?: string
  className?: string
  accept?: string
  uploadEndpoint?: string
  disableRemoteUpload?: boolean
}

function InnerImageUpload({
  onUploadSuccess,
  onImageUpload,
  initialImageUrl,
  currentImage,
  label = "Upload de Imagem",
  className = "",
  accept = "image/*",
  uploadEndpoint = "/api/upload",
  disableRemoteUpload = false,
}: ImageUploadProps) {
  const [imageUrl, setImageUrl] = useState<string>(currentImage || initialImageUrl || "")
  const [isUploading, setIsUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    setImageUrl(currentImage || initialImageUrl || "")
  }, [currentImage, initialImageUrl])

  const notifyParent = (url: string) => {
    onUploadSuccess?.(url)
    onImageUpload?.(url)
  }

  const isValidImage = useMemo(
    () => (file: File) => {
      const validTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"]
      const maxBytes = 5 * 1024 * 1024 // 5MB
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Tipo não suportado",
          description: "Envie PNG, JPG, WEBP ou GIF.",
          variant: "destructive",
        })
        return false
      }
      if (file.size > maxBytes) {
        toast({
          title: "Arquivo muito grande",
          description: "Tamanho máximo de 5MB.",
          variant: "destructive",
        })
        return false
      }
      return true
    },
    [toast],
  )

  const fileToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

  const uploadToBlob = async (file: File): Promise<string | null> => {
    try {
      setIsUploading(true)
      const form = new FormData()
      form.append("file", file)
      const res = await fetch(uploadEndpoint, {
        method: "POST",
        body: form,
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || "Falha no upload")
      }
      const data = (await res.json()) as { url: string }
      return data.url
    } catch (err) {
      console.error("Falha no upload remoto:", err)
      return null
    } finally {
      setIsUploading(false)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!isValidImage(file)) return

    let finalUrl: string | null = null
    if (!disableRemoteUpload) {
      finalUrl = await uploadToBlob(file)
    }
    if (!finalUrl) {
      try {
        finalUrl = await fileToDataUrl(file)
      } catch (err) {
        console.error("Falha ao gerar DataURL:", err)
        toast({
          title: "Erro no Upload",
          description: "Não foi possível processar a imagem. Tente novamente.",
          variant: "destructive",
        })
        return
      }
    }

    setImageUrl(finalUrl)
    notifyParent(finalUrl)
    toast({
      title: "Imagem pronta!",
      description: finalUrl.startsWith("http") ? "Upload concluído com sucesso." : "Imagem carregada localmente.",
      variant: "success",
    })
  }

  const handleRemoveImage = () => {
    setImageUrl("")
    notifyParent("")
    if (inputRef.current) inputRef.current.value = ""
    toast({
      title: "Imagem removida",
      description: "A imagem foi desvinculada.",
    })
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <Label className="flex items-center gap-2">
        <Upload className="h-4 w-4" />
        {label}
      </Label>

      <div className="flex items-center gap-2">
        <Input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="flex-1"
          disabled={isUploading}
        />
        {isUploading && <span className="text-xs text-muted-foreground animate-pulse">{"Enviando..."}</span>}
      </div>

      {imageUrl ? (
        <div className="relative w-48 h-32 rounded-md overflow-hidden border border-gray-200 bg-black/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl || "/placeholder.svg"} alt="Preview" className="w-full h-full object-cover" />
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6 rounded-full"
            onClick={handleRemoveImage}
            type="button"
            aria-label="Remover imagem"
          >
            <XCircle className="h-4 w-4" />
            <span className="sr-only">{"Remover imagem"}</span>
          </Button>
        </div>
      ) : (
        <div className="w-48 h-32 flex items-center justify-center bg-gray-100 rounded-md text-muted-foreground">
          <ImageIcon className="h-8 w-8" />
        </div>
      )}
    </div>
  )
}

export default memo(InnerImageUpload)
