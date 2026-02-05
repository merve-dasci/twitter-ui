import api from "./apiClient";

export const createTweet = async (tweet) => {
  const res = await api.post("/tweet", tweet);
  return res.data;
};

export const getTweetsByUserId = async (userId) => {
  const res = await api.get("/tweet/findByUserId", { params: { userId } });
  return res.data;
};

export const getAllTweets = async () => {
  const res = await api.get("/tweet");
  return res.data;
};

export const updateTweet = async (id, currentUserId, patch) => {
  const res = await api.put(`/tweet/${id}`, patch, {
    params: { currentUserId },
  });
  return res.data;
};

export const deleteTweet = async (id, currentUserId) => {
  const res = await api.delete(`/tweet/${id}`, { params: { currentUserId } });
  return res.data;
};
