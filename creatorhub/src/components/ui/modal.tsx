"use client";
import { ReactNode, useState } from "react";

export function Modal({ trigger, children, title }: { trigger: ReactNode; children: ReactNode; title?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <span onClick={() => setOpen(true)} className="inline-block">{trigger}</span>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40">
          <div className="w-full max-w-lg rounded-2xl border bg-background p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{title}</h3>
              <button onClick={() => setOpen(false)} className="border rounded-xl px-2 py-1 text-sm">Cerrar</button>
            </div>
            {children}
          </div>
        </div>
      )}
    </>
  );
}
