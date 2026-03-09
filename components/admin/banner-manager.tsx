"use client"

import type React from "react"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Trash2, Edit3, Check, XCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import ImageUpload from "@/components/image-upload"
import { getBanners, createBanner, updateBanner, deleteBanner } from "@/lib/data"
import type { Banner } from "@/lib/types"

type BannerForm = Omit<Banner, "id" | "created_at" | "updated_at"> & { id?: string }

export default function AdminBannerManager() {
  const { toast } = useToast()
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<BannerForm>({
    id: undefined,
    title: "",
    description: "",
    image_url: "",
    link_url: "",
    is_active: true,
  })

  useEffect(() => {
    try {
      setBanners(getBanners())
    } finally {
      setLoading(false)
    }
  }, [])

  const isEditing = useMemo(() => Boolean(editingId), [editingId])

  const resetForm = () => {
    setEditingId(null)
    setForm({
      id: undefined,
      title: "",
      description: "",
      image_url: "",
      link_url: "",
      is_active: true,
    })
  }

  const handleEdit = (banner: Banner) => {
    setEditingId(banner.id)
    setForm({
      id: banner.id,
      title: banner.title,
      description: banner.description || "",
      image_url: banner.image_url,
      link_url: banner.link_url,
      is_active: banner.is_active,
    })
  }

  const handleDelete = (id: string) => {
    deleteBanner(id)
    setBanners(getBanners())
    if (editingId === id) resetForm()
    toast({ title: "Banner removido", description: "O banner foi excluído com sucesso." })
  }

  const handleToggleActive = (banner: Banner) => {
    const updated: Banner = { ...banner, is_active: !banner.is_active, updated_at: new Date().toISOString() }
    updateBanner(banner.id, updated)
    setBanners(getBanners())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (!form.title.trim()) {
        toast({ title: "Título obrigatório", description: "Informe um título para o banner.", variant: "destructive" })
        return
      }
      if (!form.image_url) {
        toast({ title: "Imagem obrigatória", description: "Envie uma imagem para o banner.", variant: "destructive" })
        return
      }

      if (isEditing && form.id) {
        const original = banners.find((b) => b.id === form.id)
        if (!original) return
        const updated: Banner = {
          ...original,
          title: form.title,
          description: form.description,
          image_url: form.image_url,
          link_url: form.link_url,
          is_active: form.is_active,
          updated_at: new Date().toISOString(),
        }
        updateBanner(original.id, updated)
        toast({ title: "Banner atualizado", description: "Alterações salvas com sucesso." })
      } else {
        createBanner({
          title: form.title,
          description: form.description,
          image_url: form.image_url,
          link_url: form.link_url,
          is_active: form.is_active,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as any)
        toast({ title: "Banner criado", description: "O banner foi adicionado." })
      }

      setBanners(getBanners())
      resetForm()
    } catch (err) {
      console.error(err)
      toast({ title: "Erro ao salvar", description: "Tente novamente.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Lista de banners (prévia normal, sem full-bleed) */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="neon-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Banners</span>
              <Badge variant="secondary">{banners.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-40 bg-muted animate-pulse rounded-md" />
            ) : banners.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum banner cadastrado ainda.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => (
                  <Card key={b.id} className="overflow-hidden">
                    <div className="relative h-40 sm:h-48 md:h-56 lg:h-64 xl:h-72 bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.image_url || "/placeholder.svg?height=160&width=600&query=banner-admin-preview"}
                        alt={b.title}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/banner-admin-fallback.png"
                        }}
                      />
                      <div className="absolute top-2 left-2">
                        <Badge variant={b.is_active ? "default" : "secondary"}>
                          {b.is_active ? "Ativo" : "Inativo"}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold truncate">{b.title}</h3>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="icon" onClick={() => handleEdit(b)} aria-label="Editar">
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => handleDelete(b.id)}
                            aria-label="Excluir"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {b.description && <p className="text-xs text-muted-foreground line-clamp-2">{b.description}</p>}
                      <div className="flex items-center justify-between pt-2">
                        <div className="text-xs text-muted-foreground truncate max-w-[70%]">
                          {b.link_url || "Sem link"}
                        </div>
                        <Button
                          variant={b.is_active ? "secondary" : "outline"}
                          size="sm"
                          onClick={() => handleToggleActive(b)}
                        >
                          {b.is_active ? <XCircle className="h-4 w-4 mr-1" /> : <Check className="h-4 w-4 mr-1" />}
                          {b.is_active ? "Desativar" : "Ativar"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Formulário */}
      <div>
        <Card className="neon-card">
          <CardHeader>
            <CardTitle>{isEditing ? "Editar Banner" : "Novo Banner"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Ex.: Campanha Pix Relâmpago"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Texto breve do banner (opcional)"
                />
              </div>

              <div className="space-y-2">
                <Label>Imagem</Label>
                <ImageUpload
                  label="Upload de Imagem do Banner"
                  initialImageUrl={form.image_url}
                  currentImage={form.image_url}
                  onImageUpload={(url) => setForm((f) => ({ ...f, image_url: url }))}
                  onUploadSuccess={(url) => setForm((f) => ({ ...f, image_url: url }))}
                  uploadEndpoint="/api/upload"
                  disableRemoteUpload={false}
                />
                <p className="text-xs text-muted-foreground">
                  Dica: a imagem será enviada e armazenada com URL pública. Depois de salvar, ela aparece na Home.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="link_url">Link</Label>
                <Input
                  id="link_url"
                  value={form.link_url}
                  onChange={(e) => setForm((f) => ({ ...f, link_url: e.target.value }))}
                  placeholder="/rifas ou https://..."
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    id="is_active"
                    checked={form.is_active}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, is_active: v }))}
                  />
                  <Label htmlFor="is_active" className="cursor-pointer">
                    Ativo
                  </Label>
                </div>
                <div className="flex gap-2">
                  {isEditing && (
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancelar edição
                    </Button>
                  )}
                  <Button type="submit" disabled={saving}>
                    {saving ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar banner"}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
