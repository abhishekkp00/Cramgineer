"use client";

import { AdminSubmitButton } from "@/components/admin-submit-button";

type DeleteNoteFormProps = {
  noteId: string;
  action: (formData: FormData) => void | Promise<void>;
};

export function DeleteNoteForm({ noteId, action }: DeleteNoteFormProps) {
  function confirmDelete(event: React.FormEvent<HTMLFormElement>) {
    if (!window.confirm("Delete this note from Cramgineer? Its PDF link will be detached. This cannot be undone.")) {
      event.preventDefault();
    }
  }

  return (
    <form action={action} onSubmit={confirmDelete}>
      <input type="hidden" name="id" value={noteId} />
      <AdminSubmitButton
        pendingLabel="Deleting..."
        className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
      >
        Delete content
      </AdminSubmitButton>
    </form>
  );
}
