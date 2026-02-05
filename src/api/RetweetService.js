import api from "./apiClient";

export const retweet = async (payload) => {
  const res = await api.post("/retweet", payload);
  return res.data;
};

export const deleteRetweet = async ({ retweetId, currentUserId }) => {
  const res = await api.delete(`/retweet/${retweetId}`, {
    params: { currentUserId },
  });
  return res.data;
};

export const getRetweetByUserAndTweet = async (userId, tweetId) => {
  const res = await api.get("/retweet/find", { params: { userId, tweetId } });
  return res.data;
};
