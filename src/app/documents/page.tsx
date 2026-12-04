"use client";

import React, { useState } from "react";
import { useDocuments, useToggleDocumentStatus } from "../../lib/api/documents/hooks";
import { UIDocumentItem } from "../../lib/api/documents/schema";
import { useToast } from "../../context/ToastContext";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  FileText,
  Upload,
  Database,
  Power,
  Search,
  Layers,
} from "lucide-react";

const CATEGORIES = ["all", "Legal", "Pricing", "Project Bylaws", "FAQs", "General"] as const;

export default function DocumentsPage() {
  const { showToast } = useToast();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Local demo additions
  const [localDocs, setLocalDocs] = useState<UIDocumentItem[]>([]);
  const [docTitle, setDocTitle] = useState("");
  const [docFilename, setDocFilename] = useState("");
  const [docCategory, setDocCategory] = useState<UIDocumentItem["category"]>("Project Bylaws");

  const { data: initialDocs = [], isLoading, isError, error, refetch } = useDocuments();
  const toggleMutation = useToggleDocumentStatus();

  const docs = [...localDocs, ...initialDocs];
  const filteredDocs = docs.filter((d) => {
    const matchesCat = categoryFilter === "all" || d.category === categoryFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q || d.title.toLowerCase().includes(q) || d.filename.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const totalChunks = docs.reduce((sum, d) => sum + (d.status === "active" ? d.chunk_count : 0), 0);

  const handleToggleStatus = async (doc: UIDocumentItem) => {
    const newStatus = doc.status === "active" ? "retired" : "active";
    try {
      await toggleMutation.mutateAsync({ docId: doc.id, newStatus });
      showToast({
        type: newStatus === "active" ? "success" : "info",
        title: `Document ${newStatus === "active" ? "Activated" : "Retired"}`,
        message: `${doc.title} is now ${newStatus}.`,
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Status Update Failed",
        message: err?.message || "Could not update document status.",
      });
    }
  };

  const handleUploadDemoDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    const item: UIDocumentItem = {
      id: `doc-${Date.now()}`,
      tenant_id: "11111111-1111-1111-1111-111111111111",
      title: docTitle.trim(),
      filename: docFilename.trim() || `${docTitle.trim().toLowerCase().replace(/\s+/g, "_")}.pdf`,
      file_size_kb: 1240,
      category: docCategory,
      chunk_count: 42,
      status: "active",
      uploaded_at: new Date().toISOString(),
      source: "Demo",
    };
    setLocalDocs((prev) => [item, ...prev]);
    setIsUploadModalOpen(false);
    setDocTitle("");
    setDocFilename("");
    showToast({
      type: "info",
      title: "Document Added (Demo Preview)",
      message: "Added to local knowledge base preview.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Vector RAG Knowledge Base
            </span>
            <SourceBadge status={initialDocs[0]?.source || "Demo"} size="sm" />
            <SourceBadge status="Not exposed by backend" size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            Knowledge Documents & Vector Chunks
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Manage legal documents, project bylaws, and FAQs indexed for semantic retrieval. Backend
            currently indexes property vectors automatically via Qdrant worker.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 shadow-sm self-start"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Document (Demo)</span>
        </button>
      </div>

      {/* Summary & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl border border-theme-border bg-theme-card shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize border transition ${
                categoryFilter === cat
                  ? "bg-theme-accent text-white border-theme-accent"
                  : "bg-theme-page text-text-secondary border-theme-border hover:text-text-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-mono text-text-secondary flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-theme-accent" />
            <span>{totalChunks} Active Chunks</span>
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search document title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={3} />
      ) : isError ? (
        <ErrorState
          title="Could Not Load Documents"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : (
        <div className="rounded-2xl border border-theme-border bg-theme-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-theme-secondary/20 border-b border-theme-border text-text-secondary uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-4 py-3">Document & Filename</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Vector Chunks</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border/60">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-text-secondary">
                      No matching knowledge documents found.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-theme-secondary/20 transition">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-text-primary flex items-center gap-2">
                          <FileText className="w-4 h-4 text-theme-accent shrink-0" />
                          <span>{doc.title}</span>
                        </div>
                        <div className="text-[11px] font-mono text-text-secondary mt-0.5">
                          {doc.filename} · {(doc.file_size_kb / 1024).toFixed(2)} MB
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded-md bg-theme-secondary text-text-primary border border-theme-border text-[11px] font-medium">
                          {doc.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-text-primary">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-theme-accent" />
                          {doc.chunk_count} chunks
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${
                            doc.status === "active"
                              ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                              : doc.status === "indexing"
                              ? "bg-theme-warning/15 text-theme-warning border-theme-warning/30"
                              : "bg-theme-secondary text-text-secondary border-theme-border"
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(doc)}
                          disabled={toggleMutation.isPending}
                          className="px-3 py-1.5 rounded-lg border border-theme-border bg-theme-page hover:border-theme-accent text-xs font-semibold inline-flex items-center gap-1.5 transition"
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>{doc.status === "active" ? "Retire" : "Reactivate"}</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Add Knowledge Document (Demo Preview)"
        maxWidth="sm"
      >
        <form onSubmit={handleUploadDemoDoc} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Document Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bahria Town Phase 8 Fee Schedule"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="block font-semibold text-text-primary mb-1">Filename</label>
            <input
              type="text"
              placeholder="e.g. Bahria_Fees_2026.pdf"
              value={docFilename}
              onChange={(e) => setDocFilename(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="block font-semibold text-text-primary mb-1">Category</label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value as UIDocumentItem["category"])}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            >
              <option value="Project Bylaws">Project Bylaws</option>
              <option value="Pricing">Pricing</option>
              <option value="Legal">Legal</option>
              <option value="FAQs">FAQs</option>
              <option value="General">General</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-theme-accent text-white font-semibold hover:opacity-90"
            >
              Add to Preview
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
