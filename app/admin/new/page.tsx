import ImageUploadForm from "../../../components/admin/ImageUploadForm";

export default function NewImagePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8 dark:bg-zinc-950 transition-colors">
      <ImageUploadForm />
    </main>
  );
}