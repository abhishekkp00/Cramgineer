"use client";

import { useFormStatus } from "react-dom";

type DeleteNoteButtonProps = {
  action: (formData: FormData) => void | Promise<void>;
};

export function DeleteNoteButton({ action }: DeleteNoteButtonProps) {
  const { pending } = useFormStatus();

  function confirmDelete(event: React.MouseEvent<HTMLButtonElement>) {
    if (!window.confirm("Delete this note from Cramgineer? Its PDF link will be detached. This cannot be undone.")) {
      event.preventDefault();
    }
  }

  return (
    <button
      type="submit"
      formAction={action}
      onClick={confirmDelete}
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? (
        <>
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
          Deleting...
        </>
      ) : "Delete content"}
    </button>
  );
}
