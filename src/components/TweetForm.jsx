function TweetForm({ content, setContent, onSubmit }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black p-4">
      <input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Tweet yaz..."
        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-white/20"
      />

      <button
        type="button"
        onClick={onSubmit}
        className="self-end rounded-full bg-blue-500 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-400"
      >
        Tweetle
      </button>
    </div>
  );
}

export default TweetForm;
