import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { Plus, Edit2, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function AdminGifts() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    requiredPoints: "",
    category: "",
    quantity: "-1",
  });

  const { data: gifts = [], isLoading } = trpc.gifts.list.useQuery();
  const createMutation = trpc.gifts.create.useMutation();
  const updateMutation = trpc.gifts.update.useMutation();
  const deleteMutation = trpc.gifts.delete.useMutation();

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
          name: formData.name,
          description: formData.description || undefined,
          requiredPoints: parseInt(formData.requiredPoints),
          category: formData.category || undefined,
        });
        toast.success("禮物已更新");
      } else {
        await createMutation.mutateAsync({
          name: formData.name,
          description: formData.description,
          requiredPoints: parseInt(formData.requiredPoints),
          category: formData.category,
        });
        toast.success("禮物已新增");
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: "",
        description: "",
        requiredPoints: "",
        category: "",
        quantity: "-1",
      });
    } catch (error: any) {
      toast.error(error.message || "操作失敗");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("確定要刪除此禮物嗎？")) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success("禮物已刪除");
      } catch (error: any) {
        toast.error(error.message || "刪除失敗");
      }
    }
  };

  const handleEdit = (gift: any) => {
    setEditingId(gift.id);
    setFormData({
      name: gift.name,
      description: gift.description || "",
      requiredPoints: gift.requiredPoints.toString(),
      category: gift.category || "",
      quantity: gift.quantity.toString(),
    });
    setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container px-4 md:px-6 py-4 md:py-6">
          <Link href="/admin" className="inline-flex items-center gap-2 text-primary hover:text-accent mb-4">
            <ArrowLeft size={18} />
            返回後台
          </Link>
          <h1 className="serif-heading text-4xl">禮物管理</h1>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-6 md:py-8">
        {/* Add Button */}
        <div className="mb-6">
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({
                name: "",
                description: "",
                requiredPoints: "",
                category: "",
                quantity: "-1",
              });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity font-medium"
          >
            <Plus size={18} />
            新增禮物
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="elegant-card p-8 mb-8">
            <h2 className="serif-heading text-2xl mb-6">
              {editingId ? "編輯禮物" : "新增禮物"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="禮物名稱"
                  className="elegant-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="所需積分"
                  className="elegant-input"
                  value={formData.requiredPoints}
                  onChange={(e) => setFormData({ ...formData, requiredPoints: e.target.value })}
                  required
                />

                <input
                  type="text"
                  placeholder="分類"
                  className="elegant-input"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />

                <input
                  type="number"
                  placeholder="庫存（-1 為無限）"
                  className="elegant-input"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>

              <textarea
                placeholder="禮物描述"
                className="elegant-input min-h-24 resize-none"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity font-medium"
                >
                  {editingId ? "更新" : "新增"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all font-medium"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Gifts Grid */}
        <div className="elegant-grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full text-center py-12">
              <div className="inline-block animate-spin">
                <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
              </div>
            </div>
          ) : gifts.length === 0 ? (
            <div className="col-span-full elegant-card p-8 text-center text-muted">
              <p>還沒有禮物</p>
            </div>
          ) : (
            gifts.map(gift => (
              <div key={gift.id} className="elegant-card p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="serif-heading text-lg">{gift.name}</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(gift)}
                      className="p-2 rounded hover:bg-primary/10 transition-colors text-primary"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(gift.id)}
                      className="p-2 rounded hover:bg-destructive/10 transition-colors text-destructive"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {gift.description && (
                  <p className="text-sm text-muted mb-3 line-clamp-2">{gift.description}</p>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">所需積分</span>
                    <span className="font-semibold text-accent">{gift.requiredPoints}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">庫存</span>
                    <span className="font-semibold">
                      {gift.quantity === -1 ? "無限" : gift.quantity}
                    </span>
                  </div>
                  {gift.category && (
                    <div className="flex justify-between">
                      <span className="text-muted">分類</span>
                      <span className="font-semibold">{gift.category}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
