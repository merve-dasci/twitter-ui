import { useState } from "react";

export default function CommentForm({ onSubmit, onCancel }) {
  const [text, setText] = useState("");

  return (
    <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Yorum yaz..."
        className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none"
      />
      <div className="mt-2 flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm"
        >
          İptal
        </button>
        <button
          onClick={() => {
            const v = text.trim();
            if (!v) return;
            onSubmit(v);
            setText("");
          }}
          className="rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold hover:bg-blue-400"
        >
          Gönder
        </button>
      </div>
    </div>
  );
}
