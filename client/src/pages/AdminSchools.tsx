import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { Plus, Edit2, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function AdminSchools() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    district: "",
    type: "direct_subsidy" as "direct_subsidy" | "private",
    tuitionMin: "",
    tuitionMax: "",
    address: "",
    phone: "",
    website: "",
    description: "",
  });

  const { data: schools = [], isLoading } = trpc.schools.list.useQuery();
  const createMutation = trpc.schools.create.useMutation();
  const updateMutation = trpc.schools.update.useMutation();
  const deleteMutation = trpc.schools.delete.useMutation();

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
          tuitionMin: formData.tuitionMin ? parseInt(formData.tuitionMin) : undefined,
          tuitionMax: formData.tuitionMax ? parseInt(formData.tuitionMax) : undefined,
        });
        toast.success("學校已更新");
      } else {
        await createMutation.mutateAsync({
          ...formData,
          tuitionMin: formData.tuitionMin ? parseInt(formData.tuitionMin) : undefined,
          tuitionMax: formData.tuitionMax ? parseInt(formData.tuitionMax) : undefined,
        });
        toast.success("學校已新增");
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: "",
        district: "",
        type: "direct_subsidy",
        tuitionMin: "",
        tuitionMax: "",
        address: "",
        phone: "",
        website: "",
        description: "",
      });
    } catch (error: any) {
      toast.error(error.message || "操作失敗");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("確定要刪除此學校嗎？")) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success("學校已刪除");
      } catch (error: any) {
        toast.error(error.message || "刪除失敗");
      }
    }
  };

  const handleEdit = (school: any) => {
    setEditingId(school.id);
    setFormData({
      name: school.name,
      district: school.district,
      type: school.type,
      tuitionMin: school.tuitionMin?.toString() || "",
      tuitionMax: school.tuitionMax?.toString() || "",
      address: school.address || "",
      phone: school.phone || "",
      website: school.website || "",
      description: school.description || "",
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
          <h1 className="serif-heading text-4xl">學校管理</h1>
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
                district: "",
                type: "direct_subsidy",
                tuitionMin: "",
                tuitionMax: "",
                address: "",
                phone: "",
                website: "",
                description: "",
              });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity font-medium"
          >
            <Plus size={18} />
            新增學校
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="elegant-card p-8 mb-8">
            <h2 className="serif-heading text-2xl mb-6">
              {editingId ? "編輯學校" : "新增學校"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="學校名稱"
                  className="elegant-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <select
                  className="elegant-input"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  required
                >
                  <option value="">選擇地區</option>
                  <option value="中西區">中西區</option>
                  <option value="東區">東區</option>
                  <option value="南區">南區</option>
                  <option value="灣仔區">灣仔區</option>
                </select>

                <select
                  className="elegant-input"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                >
                  <option value="direct_subsidy">直資</option>
                  <option value="private">私立</option>
                </select>

                <input
                  type="number"
                  placeholder="最低學費"
                  className="elegant-input"
                  value={formData.tuitionMin}
                  onChange={(e) => setFormData({ ...formData, tuitionMin: e.target.value })}
                />

                <input
                  type="number"
                  placeholder="最高學費"
                  className="elegant-input"
                  value={formData.tuitionMax}
                  onChange={(e) => setFormData({ ...formData, tuitionMax: e.target.value })}
                />

                <input
                  type="tel"
                  placeholder="電話"
                  className="elegant-input"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />

                <input
                  type="url"
                  placeholder="網站"
                  className="elegant-input"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                />
              </div>

              <input
                type="text"
                placeholder="地址"
                className="elegant-input"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />

              <textarea
                placeholder="學校簡介"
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

        {/* Schools Table */}
        <div className="elegant-card overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin">
                <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
              </div>
            </div>
          ) : schools.length === 0 ? (
            <div className="p-8 text-center text-muted">
              <p>還沒有學校</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-card border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">學校名稱</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">地區</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">類型</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">評語數</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {schools.map(school => (
                    <tr key={school.id} className="border-b border-border hover:bg-card/50 transition-colors">
                      <td className="px-6 py-3">{school.name}</td>
                      <td className="px-6 py-3 text-muted">{school.district}</td>
                      <td className="px-6 py-3">
                        <span className="elegant-badge text-xs">
                          {school.type === "direct_subsidy" ? "直資" : "私立"}
                        </span>
                      </td>
                      <td className="px-6 py-3">{school.reviewCount}</td>
                      <td className="px-6 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(school)}
                            className="p-2 rounded hover:bg-primary/10 transition-colors text-primary"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(school.id)}
                            className="p-2 rounded hover:bg-destructive/10 transition-colors text-destructive"
                          >
                            <Trash2 size={16} />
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
