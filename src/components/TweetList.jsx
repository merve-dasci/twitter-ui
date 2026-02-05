
import {
  User,
  Heart,
  Repeat2,
  MessageCircle,
  Trash2,
  Pencil,
  X,
  Save,
} from "lucide-react";
import CommentForm from "./CommentForm";

function formatTime(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TweetList({
  tweets,
  commentingTweetId,
  setCommentingTweetId,
  onCreateComment,

  onToggleLike,
  onRetweet,

  editingId,
  editingContent,
  setEditingContent,
  startEdit,
  saveEdit,
  cancelEdit,

  handleDelete,
}) {
  if (!tweets || tweets.length === 0) {
    return <p className="mt-4 text-sm text-white/60">Henüz tweet yok.</p>;
  }

  return (
    <div className="mt-4 space-y-3">
      {tweets.map((tweet) => (
        <div
          key={tweet.id}
          className="rounded-2xl border border-white/10 bg-black p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5">
                <User size={18} className="text-white/80" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-white">
                    {tweet.username}
                  </p>
                  <p className="text-xs text-white/50">@{tweet.userId}</p>

                  {tweet.createdAt && (
                    <p className="text-xs text-white/40">
                      • {formatTime(tweet.createdAt)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleDelete(tweet.id)}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs hover:bg-white/10"
              >
                <Trash2 size={14} />
                Sil
              </button>

              {editingId !== tweet.id ? (
                <button
                  onClick={() => startEdit(tweet)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs hover:bg-white/10"
                >
                  <Pencil size={14} />
                  Düzenle
                </button>
              ) : null}
            </div>
          </div>

          {editingId === tweet.id ? (
            <div className="mt-3">
              <input
                value={editingContent}
                onChange={(e) => setEditingContent(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-white/20"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  onClick={cancelEdit}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
                >
                  <X size={16} />
                  İptal
                </button>
                <button
                  onClick={saveEdit}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold hover:bg-blue-400"
                >
                  <Save size={16} />
                  Kaydet
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-white/90">{tweet.content}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => onToggleLike(tweet)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs hover:bg-white/10"
            >
              <Heart
                size={16}
                className={tweet.liked ? "text-rose-400" : "text-white/80"}
              />
              {tweet.liked ? "Dislike" : "Like"}
            </button>

            <button
              onClick={() => onRetweet(tweet)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs hover:bg-white/10"
            >
              <Repeat2
                size={16}
                className={
                  tweet.retweeted ? "text-green-400" : "text-white/80"
                }
              />
              {tweet.retweeted ? "Geri Al" : "Retweet"}
            </button>

            <button
              onClick={() =>
                setCommentingTweetId(
                  commentingTweetId === tweet.id ? null : tweet.id
                )
              }
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs hover:bg-white/10"
            >
              <MessageCircle size={16} className="text-white/80" />
              Yorum Yap
            </button>
          </div>

          {commentingTweetId === tweet.id && (
            <CommentForm
              onCancel={() => setCommentingTweetId(null)}
              onSubmit={(text) => onCreateComment(tweet.id, text)}
            />
          )}

          
          {tweet.comments && tweet.comments.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <p className="text-xs font-semibold text-white/60">
                Yorumlar ({tweet.comments.length})
              </p>
              {tweet.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="flex gap-2 rounded-lg bg-white/5 p-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5">
                    <User size={14} className="text-white/60" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">
                        @{comment.username || comment.userId}
                      </span>
                      {comment.createdAt && (
                        <span className="text-xs text-white/40">
                          {formatTime(comment.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-white/80">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default TweetList;
