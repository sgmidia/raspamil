import { put } from "@vercel/blob"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file")

    if (!(file instanceof File)) {
      return new Response(JSON.stringify({ error: "Arquivo não encontrado no formulário." }), {
        status: 400,
        headers: { "content-type": "application/json" },
      })
    }

    const original = file.name || "upload.bin"
    const ext = original.includes(".") ? "." + original.split(".").pop() : ""
    const key = `banners/${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`

    const blob = await put(key, file, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: false,
    })

    return new Response(JSON.stringify({ url: blob.url }), {
      status: 200,
      headers: { "content-type": "application/json" },
    })
  } catch (err: any) {
    console.error("Erro no upload:", err)
    return new Response(JSON.stringify({ error: "Falha ao enviar imagem." }), {
      status: 500,
      headers: { "content-type": "application/json" },
    })
  }
}
