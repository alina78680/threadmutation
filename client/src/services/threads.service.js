// Already wired for you. You do NOT need to edit this.
// getThreads reads the list; createThread performs the POST — use it as your mutationFn.
import apiClient from "./apiClient";

export async function getThreads() {
  const response = await apiClient.get("/api/threads");
  return response.data;
}

export async function createThread(newThread) {
  // newThread = { title, body }
  const response = await apiClient.post("/api/threads", newThread);
  return response.data;
}

export async function updateThread(id, data) {
  // data = { title, body } or partial
  const response = await apiClient.put(`/api/threads/${id}`, data);
  return response.data;
}

export async function deleteThread(id) {
  // DELETE returns 204 No Content — no body to read
  await apiClient.delete(`/api/threads/${id}`);
  return id;
}
