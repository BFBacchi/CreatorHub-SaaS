"use client";
import { Modal } from "@/components/ui/modal";
import { useState } from "react";

export function UploadModal() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("video");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!file) return alert("Selecciona un archivo");
    setLoading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("type", type);
    form.append("title", title);
    const res = await fetch("/api/posts/upload", { method: "POST", body: form });
    const json = await res.json();
    if (!res.ok) alert(json.error || "Error al subir");
    else alert("Subido");
    setLoading(false);
  };

  return (
    <Modal title="Subir contenido" trigger={<button className="rounded-xl border px-3 py-2">Subir</button>}>
      <div className="space-y-3">
        <input type="text" className="w-full border rounded-xl px-3 py-2" placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select className="w-full border rounded-xl px-3 py-2" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="video">Video</option>
          <option value="pdf">PDF</option>
          <option value="image">Imagen</option>
        </select>
        <input type="file" className="w-full" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button className="rounded-xl border px-3 py-2" onClick={onSubmit} disabled={loading}>{loading ? "Subiendo..." : "Subir"}</button>
      </div>
    </Modal>
  );
}
