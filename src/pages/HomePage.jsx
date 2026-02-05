
import { useState } from "react";
import {
  createTweet,
  getAllTweets,
  deleteTweet,
  updateTweet,
} from "../api/tweetService";
import { createComment, getCommentsByTweetId } from "../api/commentService";
import { likeTweet, dislikeTweet } from "../api/likeService";
import { retweet, deleteRetweet, getRetweetByUserAndTweet } from "../api/RetweetService";

import TweetForm from "../components/TweetForm";
import TweetList from "../components/TweetList";
import Header from "../components/Header";

function HomePage() {
  const [result, setResult] = useState(null);
  const [tweets, setTweets] = useState([]);
  const [content, setContent] = useState("");
  const [commentingTweetId, setCommentingTweetId] = useState(null);

  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingContent, setEditingContent] = useState("");

  const getCurrentUserId = () => {
    const raw = localStorage.getItem("userId");
    const id = Number(raw);
    if (!Number.isFinite(id) || id <= 0) return 1;
    return id;
  };

  const loadTweets = async () => {
    try {
      setError("");
       const data = await getAllTweets();
      


     

      
      const tweetsWithComments = await Promise.all(
        data.map(async (t) => {
          try {
            const comments = await getCommentsByTweetId(t.id);
            return {
              ...t,
              liked: Boolean(t.liked),
              retweeted: Boolean(t.retweeted),
              retweetId: t.retweetId || null,
              comments: comments || [],
            };
          } catch {
            return {
              ...t,
              liked: Boolean(t.liked),
              retweeted: Boolean(t.retweeted),
              retweetId: t.retweetId || null,
              comments: [],
            };
          }
        })
      );

      setTweets(tweetsWithComments);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Tweetler getirilemedi.";
      setError(msg);
    }
  };

  const sendTweet = async () => {
    try {
      setError("");
      const currentUserId = getCurrentUserId();

      const data = await createTweet({
        userId: currentUserId,
        content,
      });

      setResult(data);
      setContent("");
      loadTweets();
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Tweet gönderilemedi.";
      setError(msg);
    }
  };

  const toggleLike = async (tweet) => {
    setError("");
    const currentUserId = getCurrentUserId();

    if (!tweet.liked) {
      try {
        await likeTweet({ userId: currentUserId, tweetId: tweet.id });

        setTweets((prev) =>
          prev.map((t) => (t.id === tweet.id ? { ...t, liked: true } : t))
        );
      } catch (err) {
        const alreadyLiked =
          err?.response?.status === 409 ||
          (err?.response?.data?.message || "")
            .toLowerCase()
            .includes("zaten like");

        if (alreadyLiked) {
          setTweets((prev) =>
            prev.map((t) => (t.id === tweet.id ? { ...t, liked: true } : t))
          );
          return;
        }

        setError(err?.response?.data?.message || "Like atılamadı");
      }
      return;
    }

    try {
      await dislikeTweet({ userId: currentUserId, tweetId: tweet.id });

      setTweets((prev) =>
        prev.map((t) => (t.id === tweet.id ? { ...t, liked: false } : t))
      );
    } catch (err) {
      const notLikedYet =
        err?.response?.status === 400 ||
        (err?.response?.data?.message || "")
          .toLowerCase()
          .includes("önce like");

      if (notLikedYet) {
        setTweets((prev) =>
          prev.map((t) => (t.id === tweet.id ? { ...t, liked: false } : t))
        );
        return;
      }

      setError(err?.response?.data?.message || "Dislike yapılamadı");
    }
  };

  const handleRetweet = async (tweet) => {
    try {
      setError("");
      const currentUserId = getCurrentUserId();

     
      if (tweet.retweeted) {
        
        const r = await getRetweetByUserAndTweet(currentUserId, tweet.id);
        

        
        await deleteRetweet({ retweetId: r.id, currentUserId });

       
        setTweets((prev) =>
          prev.map((t) =>
            t.id === tweet.id ? { ...t, retweeted: false, retweetId: null } : t
          )
        );

        return;
      }

      // ✅ RETWEET AT
      const created = await retweet({
        userId: currentUserId,
        tweetId: tweet.id,
      });

      setTweets((prev) =>
        prev.map((t) =>
          t.id === tweet.id
            ? { ...t, retweeted: true, retweetId: created.id }
            : t
        )
      );
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Retweet işlemi başarısız.";
      setError(msg);
    }
  };

  const startEdit = (tweet) => {
    setError("");
    setEditingId(tweet.id);
    setEditingContent(tweet.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingContent("");
  };

  const saveEdit = async () => {
    try {
      setError("");
      const currentUserId = getCurrentUserId();

      const updated = await updateTweet(editingId, currentUserId, {
        content: editingContent,
      });

      setResult(updated);
      cancelEdit();
      loadTweets();
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Tweet güncellenemedi.";
      setError(msg);
    }
  };

  const handleDelete = async (tweetId) => {
    try {
      setError("");
      const currentUserId = getCurrentUserId();

      await deleteTweet(tweetId, currentUserId);
      loadTweets();
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Tweet silinemedi.";
      setError(msg);
    }
  };

  const createCommentHandler = async (tweetId, text) => {
    try {
      setError("");
      const currentUserId = getCurrentUserId();

      await createComment({ userId: currentUserId, tweetId, content: text });

      setCommentingTweetId(null);
      
      
      const comments = await getCommentsByTweetId(tweetId);
      setTweets((prev) =>
        prev.map((t) =>
          t.id === tweetId ? { ...t, comments: comments || [] } : t
        )
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Yorum gönderilemedi.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto flex max-w-6xl gap-6 px-4">
        <div className="hidden lg:block lg:w-72" />

        <div className="w-full max-w-2xl border-x border-white/10">
          <Header />

          <div className="px-4 py-4">
            {error && (
              <p className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {error}
              </p>
            )}

            <TweetForm
              content={content}
              setContent={setContent}
              onSubmit={sendTweet}
            />

            <div className="mt-3">
              <button
                onClick={loadTweets}
                className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/15 transition-colors duration-200"
              >
                Tweetleri getir
              </button>
            </div>

            
            <pre className="mt-2 overflow-auto rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/80">
              {result ? JSON.stringify(result, null, 2) : "Henüz sonuç yok"}
            </pre>

            <h3 className="mt-6 text-sm font-semibold text-white/80">Tweets</h3>

            <TweetList
              tweets={tweets}
              commentingTweetId={commentingTweetId}
              setCommentingTweetId={setCommentingTweetId}
              onCreateComment={createCommentHandler}
              onToggleLike={toggleLike}
              onRetweet={handleRetweet}
              editingId={editingId}
              editingContent={editingContent}
              setEditingContent={setEditingContent}
              startEdit={startEdit}
              saveEdit={saveEdit}
              cancelEdit={cancelEdit}
              handleDelete={handleDelete}
            />
          </div>
        </div>

        <div className="hidden lg:block lg:w-80" />
      </div>
    </div>
  );
}

export default HomePage;
