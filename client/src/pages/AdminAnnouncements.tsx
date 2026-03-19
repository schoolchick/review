import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { Plus, Edit2, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function AdminAnnouncements() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "",
    imageUrl: "",
    isPinned: false,
  });

  const { data: announcements = [], isLoading } = trpc.announcements.getAll.useQuery();
  const createMutation = trpc.announcements.create.useMutation();
  const updateMutation = trpc.announcements.update.useMutation();
  const deleteMutation = trpc.announcements.delete.useMutation();

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="elegant-card p-8 text-center">
          <p className="text-muted">無權訪問</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
        toast.success("最新消息已更新");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("最新消息已新增");
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({
        title: "",
        content: "",
        category: "",
        imageUrl: "",
        isPinned: false,
      });
    } catch (error: any) {
      toast.error(error.message || "操作失敗");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("確定要刪除此最新消息嗎？")) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success("最新消息已刪除");
      } catch (error: any) {
        toast.error(error.message || "刪除失敗");
      }
    }
  };

  const handleEdit = (announcement: any) => {
    setEditingId(announcement.id);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      category: announcement.category || "",
      imageUrl: announcement.imageUrl || "",
      isPinned: announcement.isPinned || false,
    });
    setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container py-6">
          <Link href="/admin" className="inline-flex items-center gap-2 text-primary hover:text-accent mb-4">
            <ArrowLeft size={18} />
            返回後台
          </Link>
          <h1 className="serif-heading text-4xl">最新消息管理</h1>
        </div>
      </div>

      <div className="container py-8">
        {/* Add Button */}
        <div className="mb-6">
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({
                title: "",
                content: "",
                category: "",
                imageUrl: "",
                isPinned: false,
              });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity font-medium"
          >
            <Plus size={18} />
            新增最新消息
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="elegant-card p-8 mb-8">
            <h2 className="serif-heading text-2xl mb-6">
              {editingId ? "編輯最新消息" : "新增最新消息"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="標題"
                  className="elegant-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="分類（如：開放日、面試、新聞）"
                  className="elegant-input"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
              </div>
              <textarea
                placeholder="內容"
                className="elegant-input min-h-32"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
              />
              <input
                type="url"
                placeholder="圖片 URL（可選）"
                className="elegant-input"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isPinned}
                  onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm">置頂此消息</span>
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity font-medium"
                >
                  {editingId ? "更新" : "新增"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 rounded-lg bg-muted text-muted-foreground hover:opacity-90 transition-opacity font-medium"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        )}

        {/* List */}
        <div className="elegant-card overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin">
                <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
              </div>
            </div>
          ) : announcements.length === 0 ? (
            <div className="p-8 text-center text-muted">
              <p>還沒有最新消息</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-card border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">標題</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">分類</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">狀態</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">發佈日期</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.map((announcement: any) => (
                    <tr key={announcement.id} className="border-b border-border hover:bg-card/50 transition-colors">
                      <td className="px-6 py-3">
                        <div>
                          <p className="font-medium">{announcement.title}</p>
                          <p className="text-xs text-muted line-clamp-1">{announcement.content}</p>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm">{announcement.category || "-"}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          {announcement.isPinned && (
                            <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full font-medium">
                              置頂
                            </span>
                          )}
                          <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                            announcement.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}>
                            {announcement.isActive ? "活躍" : "已隱藏"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-muted">
                        {new Date(announcement.publishedAt).toLocaleDateString("zh-HK")}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(announcement)}
                            className="p-2 hover:bg-muted rounded transition-colors"
                          >
                            <Edit2 size={16} className="text-primary" />
                          </button>
                          <button
                            onClick={() => handleDelete(announcement.id)}
                            className="p-2 hover:bg-muted rounded transition-colors"
                          >
                            <Trash2 size={16} className="text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
