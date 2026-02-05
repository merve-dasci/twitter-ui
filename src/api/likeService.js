import api from "./apiClient";

export const likeTweet = async (payload) => {
  const res = await api.post("/like", payload);
  return res.data; 
};

export const dislikeTweet = async (payload) => {
  const res = await api.post("/dislike", payload);
  return res.data;
};
