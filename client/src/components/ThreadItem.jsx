import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateThread, deleteThread } from "../services/threads.service";

export default function ThreadItem({ thread }) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(thread.title);
  const [body, setBody] = useState(thread.body);

  // Edit mutation: PUT /api/threads/:id
  // Invalidate both ["threads"] (the list) and ["thread", id] (the detail)
  const editMutation = useMutation({
    mutationFn: ({ id, data }) => updateThread(id, data),
    onSuccess: (updatedThread) => {
      // Invalidate the list query
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      // Invalidate the detail query
      queryClient.invalidateQueries({ queryKey: ["thread", thread.id] });
      setIsEditing(false);
    },
  });

  // Delete mutation: DELETE /api/threads/:id
  // Invalidate only ["threads"] (the list; the detail query is gone)
  const deleteMutation = useMutation({
    mutationFn: deleteThread,
    onSuccess: () => {
      // Invalidate the list query
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
  });

  const handleSave = () => {
    editMutation.mutate({ id: thread.id, data: { title, body } });
  };

  const handleDelete = () => {
    deleteMutation.mutate(thread.id);
  };

  const handleCancel = () => {
    setTitle(thread.title);
    setBody(thread.body);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="card edit-form">
        <div className="form-group">
          <label htmlFor={`title-${thread.id}`}>Title:</label>
          <input
            id={`title-${thread.id}`}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={editMutation.isPending}
          />
        </div>
        <div className="form-group">
          <label htmlFor={`body-${thread.id}`}>Body:</label>
          <textarea
            id={`body-${thread.id}`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={editMutation.isPending}
          />
        </div>
        <div className="button-group">
          <button onClick={handleSave} disabled={editMutation.isPending}>
            {editMutation.isPending ? "Saving…" : "Save"}
          </button>
          <button onClick={handleCancel} disabled={editMutation.isPending}>
            Cancel
          </button>
        </div>
        {editMutation.isError && (
          <p className="err">Error saving: {editMutation.error.message}</p>
        )}
      </div>
    );
  }

  return (
    <div className="card">
      <h3>{thread.title}</h3>
      <p>{thread.body}</p>
      <div className="button-group">
        <button onClick={() => setIsEditing(true)} disabled={deleteMutation.isPending}>
          Edit
        </button>
        <button onClick={handleDelete} disabled={deleteMutation.isPending}>
          {deleteMutation.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>
      {deleteMutation.isError && (
        <p className="err">Error deleting: {deleteMutation.error.message}</p>
      )}
    </div>
  );
}
