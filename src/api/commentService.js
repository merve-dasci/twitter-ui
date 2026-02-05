import api from "./apiClient";

export const createComment = async (comment) => {
  const res = await api.post("/comment", comment);
  return res.data;
};

export const getCommentsByTweetId = async (tweetId) => {
  const res = await api.get("/comment/findByTweetId", { params: { tweetId } });
  return res.data;
};

export const updateComment = async (id, currentUserId, patch) => {
  const res = await api.put(`/comment/${id}`, patch, {
    params: { currentUserId },
  });
  return res.data;
};

export const deleteComment = async (id, currentUserId) => {
  const res = await api.delete(`/comment/${id}`, { params: { currentUserId } });
  return res.data; 
};
