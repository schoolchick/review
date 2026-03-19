import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";

export default function AdminRedemptions() {
  const { user } = useAuth();
  const { data: redemptions = [], isLoading } = trpc.redemptions.getPending.useQuery();
  const updateStatusMutation = trpc.redemptions.updateStatus.useMutation();

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="elegant-card p-8 text-center">
          <p className="text-muted">無權訪問</p>
        </div>
      </div>
    );
  }

  const handleUpdateStatus = async (redemptionId: number, status: "pending" | "approved" | "sent" | "cancelled") => {
    try {
      await updateStatusMutation.mutateAsync({ id: redemptionId, status });
      toast.success("狀態已更新");
    } catch (error: any) {
      toast.error(error.message || "更新失敗");
    }
  };

  const STATUSES = [
    { value: "pending", label: "待處理", color: "bg-yellow-100 text-yellow-800" },
    { value: "approved", label: "已批准", color: "bg-blue-100 text-blue-800" },
    { value: "sent", label: "已發放", color: "bg-green-100 text-green-800" },
    { value: "cancelled", label: "已取消", color: "bg-red-100 text-red-800" },
  ];

  const pendingCount = redemptions.filter((r: any) => r.status === "pending").length;
  const sentCount = redemptions.filter((r: any) => r.status === "sent").length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container px-4 md:px-6 py-4 md:py-6">
          <Link href="/admin" className="inline-flex items-center gap-2 text-primary hover:text-accent mb-4">
            <ArrowLeft size={18} />
            返回後台
          </Link>
          <h1 className="serif-heading text-4xl">兌換管理</h1>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-6 md:py-8">
        {/* Stats */}
        <div className="elegant-grid grid-cols-1 md:grid-cols-4 mb-8">
          <div className="elegant-card p-6 text-center">
            <p className="text-3xl font-bold text-primary mb-1">{redemptions.length}</p>
            <p className="text-sm text-muted">總兌換數</p>
          </div>
          <div className="elegant-card p-6 text-center">
            <p className="text-3xl font-bold text-yellow-600 mb-1">{pendingCount}</p>
            <p className="text-sm text-muted">待處理</p>
          </div>
          <div className="elegant-card p-6 text-center">
            <p className="text-3xl font-bold text-green-600 mb-1">{sentCount}</p>
            <p className="text-sm text-muted">已發放</p>
          </div>
          <div className="elegant-card p-6 text-center">
            <p className="text-3xl font-bold text-accent mb-1">
              {redemptions.reduce((sum: number, r: any) => sum + (r.pointsUsed || 0), 0)}
            </p>
            <p className="text-sm text-muted">總積分使用</p>
          </div>
        </div>

        {/* Redemptions Table */}
        <div className="elegant-card overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin">
                <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
              </div>
            </div>
          ) : redemptions.length === 0 ? (
            <div className="p-8 text-center text-muted">
              <p>還沒有兌換申請</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-card border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">用戶</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">禮物 ID</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">積分</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">日期</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">狀態</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {redemptions.map((redemption: any) => {
                    const statusObj = STATUSES.find(s => s.value === redemption.status);
                    return (
                      <tr key={redemption.id} className="border-b border-border hover:bg-card/50 transition-colors">
                        <td className="px-6 py-3">
                          <div>
                            <p className="font-medium">{redemption.userId}</p>
                            <p className="text-xs text-muted">{redemption.userEmail}</p>
                          </div>
                        </td>
                        <td className="px-6 py-3">{redemption.giftId}</td>
                        <td className="px-6 py-3 font-semibold text-accent">{redemption.pointsUsed}</td>
                        <td className="px-6 py-3 text-muted">
                          {new Date(redemption.createdAt).toLocaleDateString("zh-HK")}
                        </td>
                        <td className="px-6 py-3">
                          <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusObj?.color || ""}`}>
                            {statusObj?.label}
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          <div className="flex gap-2">
                            {redemption.status === "pending" && (
                              <>
                                <button
                                  onClick={() => handleUpdateStatus(redemption.id, "approved")}
                                  className="px-3 py-1 rounded text-sm bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors"
                                >
                                  批准
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(redemption.id, "cancelled")}
                                  className="px-3 py-1 rounded text-sm bg-red-100 text-red-800 hover:bg-red-200 transition-colors"
                                >
                                  拒絕
                                </button>
                              </>
                            )}
                            {redemption.status === "approved" && (
                              <button
                                onClick={() => handleUpdateStatus(redemption.id, "sent")}
                                className="px-3 py-1 rounded text-sm bg-green-100 text-green-800 hover:bg-green-200 transition-colors inline-flex items-center gap-1"
                              >
                                <Check size={14} />
                                標記已發放
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
