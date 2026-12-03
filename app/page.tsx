"use client";

import { useRef, useState } from "react";

type Photo = { url: string; name: string };

export default function Home() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function loadPhotos(files: File[]) {
    if (!files.length) return;
    if (files.length > 50) {
      setStatus("Нэг A4 цаасанд 50 хүртэл зураг сонгоно уу.");
      return;
    }
    setLoading(true);
    setStatus("");
    const results = await Promise.all(files.map(async (file) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
        return { url, name: file.name };
      } catch {
        URL.revokeObjectURL(url);
        return null;
      }
    }));
    const loaded = results.filter((photo) => photo !== null);
    if (loaded.length) {
      photos.forEach(({ url }) => URL.revokeObjectURL(url));
      setPhotos(loaded);
    }
    const failed = files.length - loaded.length;
    if (failed) setStatus(`${failed} зураг нээгдсэнгүй. JPG, PNG эсвэл WebP хувилбараар оруулна уу.`);
    setLoading(false);
  }

  const sides = [photos.slice(0, 25), photos.slice(25)];

  return (
    <main>
      <header>
        <div>
          <h1>Зураг хэвлэх</h1>
          <p>Нэг A4 цаасны нүүр, ар талд тус бүр 25 хүртэл зураг.</p>
        </div>
        <div className="actions">
          <input ref={input} type="file" accept="image/*" multiple hidden
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              event.currentTarget.value = "";
              void loadPhotos(files);
            }} />
          <button disabled={loading} onClick={() => input.current?.click()}>Зураг сонгох</button>
        </div>
      </header>
      <div className="info" aria-live="polite">
        {loading ? "Зургуудыг уншиж байна…" : `${photos.length} зураг · A4 · ${photos.length > 25 ? "2 тал" : "1 тал"}`}
        {status && <p role="alert">{status}</p>}
      </div>
      {sides.slice(0, photos.length > 25 ? 2 : 1).map((side, index) => (
        <section className="side" key={index} aria-label={index === 0 ? "Нүүр тал" : "Ар тал"}>
          <h2>{index === 0 ? "Нүүр тал" : "Ар тал"}</h2>
          <div className="sheet">
            {side.length ? side.map(({ url, name }) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={url} src={url} alt={name} />
            )) : <p className="empty">Хэвлэх зургуудаа сонгоно уу.</p>}
          </div>
        </section>
      ))}
      <footer>
        <button className="primary" disabled={loading || !photos.length}
          onClick={() => window.print()}>Хэвлэх</button>
      </footer>
    </main>
  );
}
