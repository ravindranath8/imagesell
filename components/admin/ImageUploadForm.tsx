"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { IMAGE_CATEGORIES, ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from "@/constants";

type ImageUploadResult = {
  success: boolean;
  imageUrl?: string;
  error?: string;
};

export default function ImageUploadForm() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const { addToast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Other");
  const [tagsInput, setTagsInput] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validateForm = () => {
    if (!title.trim()) {
      return "Please provide an image title.";
    }

    if (!price.trim()) {
      return "Please provide a price.";
    }

    if (Number.isNaN(Number(price)) || Number(price) <= 0) {
      return "Price must be a valid positive number.";
    }

    if (!file) {
      return "Please choose an image to upload.";
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type as any)) {
      return "Only JPG, PNG, and WEBP image types are allowed.";
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return "The image must be 5 MB or smaller.";
    }

    return null;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage("");

    const selectedFile = event.target.files?.[0] ?? null;
    if (!selectedFile) {
      setFile(null);
      setPreviewUrl("");
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(selectedFile.type as any)) {
      setFile(null);
      setPreviewUrl("");
      event.target.value = "";
      addToast("Only JPG, PNG, and WEBP image types are allowed.", "error");
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE_BYTES) {
      setFile(null);
      setPreviewUrl("");
      event.target.value = "";
      addToast("The image must be 5 MB or smaller.", "error");
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      addToast(validationError, "error");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", file as File);
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("price", price.trim());
      formData.append("category", category);
      formData.append("tags", tagsInput.trim());

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = (await response.json()) as ImageUploadResult;
      if (!response.ok || !result.success || !result.imageUrl) {
        throw new Error(result.error || "Upload failed. Please try again.");
      }

      addToast("Image uploaded successfully!", "success");
      router.replace("/admin");
      router.refresh();
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unable to upload image.";
      setErrorMessage(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl border border-gray-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 dark:text-white">
              Upload New Image
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
              Provide visual metadata and publish immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 transition"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">Title</span>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-blue-500"
                placeholder="Image title"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">Price (INR)</span>
              <input
                type="number"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-blue-500"
                placeholder="e.g. 499"
                min="0"
                step="0.01"
                required
              />
            </label>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-blue-500"
              >
                {IMAGE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">Tags (comma-separated)</span>
              <input
                type="text"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-blue-500"
                placeholder="e.g. sunset, landscape, creative"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">Description</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-blue-500"
              placeholder="Provide a detailed description of the photo context"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">Image file</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700 dark:file:bg-blue-500"
              required
            />
          </label>

          {errorMessage ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {loading ? "Uploading..." : "Upload Image"}
          </button>
        </form>
      </div>

      {previewUrl && (
        <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Image Preview</h2>
          <div className="mt-6 overflow-hidden rounded-3xl border border-gray-200 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-950">
            <img
              src={previewUrl}
              alt="Image preview"
              className="max-h-[400px] w-full object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
}
