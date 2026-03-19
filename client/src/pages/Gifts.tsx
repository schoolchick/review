import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Gift as GiftIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Gifts() {
  const { isAuthenticated } = useAuth();
  const [selectedGift, setSelectedGift] = useState<number | null>(null);

  const { data: gifts = [], isLoading: giftsLoading } = trpc.gifts.list.useQuery();
  const { data: userPoints } = trpc.userPoints.getBalance.useQuery();
  const { data: myRedemptions = [] } = trpc.redemptions.getUserRedemptions.useQuery();
  const redeemMutation = trpc.redemptions.create.useMutation();

  const handleRedeem = async (giftId: number) => {
    if (!userPoints) {
      toast.error("無法獲取積分信息");
      return;
    }

    const gift = gifts.find(g => g.id === giftId);
    if (!gift) return;

    const availablePoints = userPoints.availablePoints ?? 0;
    if (availablePoints < gift.requiredPoints) {
      toast.error(`積分不足。您需要 ${gift.requiredPoints} 積分，但您只有 ${availablePoints} 積分`);
      return;
    }

    try {
      await redeemMutation.mutateAsync({ giftId });
      toast.success("兌換成功！我們會透過電郵發放禮物");
      setSelectedGift(null);
    } catch (error: any) {
      toast.error(error.message || "兌換失敗，請重試");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-12 text-center">
          <h1 className="serif-heading text-4xl mb-4">禮物兌換</h1>
          <p className="text-muted mb-8">請登入後查看可用的禮物</p>
          <Link href="/" className="text-primary hover:text-accent">返回首頁</Link>
        </div>
      </div>
    );
  }

  const REDEMPTION_STATUS_LABELS: Record<string, string> = {
    pending: "待處理",
    approved: "已批准",
    sent: "已發放",
    cancelled: "已取消",
  };

  const REDEMPTION_STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-blue-100 text-blue-800",
    sent: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container py-8">
          <h1 className="serif-heading text-4xl mb-2">禮物兌換</h1>
          <p className="text-muted">用您的積分兌換精選禮物</p>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-4 md:py-8">
        {/* Points Summary */}
        <div className="elegant-card p-4 md:p-6 mb-6 md:mb-8 bg-gradient-to-r from-primary/5 to-accent/5 border-primary">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div>
              <p className="text-sm text-muted mb-1">總積分</p>
              <p className="serif-heading text-3xl text-primary">{(userPoints?.totalPoints || 0)}</p>
            </div>
            <div>
              <p className="text-sm text-muted mb-1">可用積分</p>
              <p className="serif-heading text-3xl text-accent">{userPoints?.availablePoints || 0}</p>
            </div>
            <div>
              <p className="text-sm text-muted mb-1">已使用積分</p>
              <p className="serif-heading text-3xl text-secondary">{(userPoints?.usedPoints || 0)}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
          {/* Gifts Grid */}
          <div className="lg:col-span-2">
            <h2 className="serif-heading text-xl md:text-2xl mb-4 md:mb-6">可用禮物</h2>

            {giftsLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin">
                  <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
                </div>
              </div>
            ) : gifts.length === 0 ? (
              <div className="elegant-card p-8 text-center">
                <GiftIcon size={48} className="mx-auto text-muted mb-4" />
                <p className="text-muted">暫無可用禮物</p>
              </div>
            ) : (
              <div className="elegant-grid grid-cols-1 md:grid-cols-2">
                {gifts.map(gift => (
                  <div
                    key={gift.id}
                    className="elegant-card overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer"
                    onClick={() => setSelectedGift(gift.id)}
                  >
                    {gift.imageUrl && (
                      <img
                        src={gift.imageUrl}
                        alt={gift.name}
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform"
                      />
                    )}
                    <div className="p-6">
                      <h3 className="serif-heading text-lg mb-2 group-hover:text-primary transition-colors">
                        {gift.name}
                      </h3>

                      {gift.description && (
                        <p className="text-sm text-muted mb-4 line-clamp-2">{gift.description}</p>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <span className="text-2xl font-bold text-accent">{gift.requiredPoints}</span>
                          <span className="text-xs text-muted">積分</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedGift(gift.id);
                          }}
                          disabled={!userPoints || (userPoints.availablePoints ?? 0) < gift.requiredPoints}
                          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity text-sm font-medium"
                        >
                          {userPoints && (userPoints.availablePoints ?? 0) >= gift.requiredPoints ? "兌換" : "積分不足"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar - My Redemptions */}
          <div className="lg:col-span-1">
            <h2 className="serif-heading text-lg mb-4">我的兌換紀錄</h2>

            {myRedemptions.length === 0 ? (
              <div className="elegant-card p-6 text-center">
                <p className="text-muted text-sm">還沒有兌換任何禮物</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myRedemptions.map(redemption => (
                  <div key={redemption.id} className="elegant-card p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-sm">禮物 #{redemption.giftId}</p>
                        <p className="text-xs text-muted">{redemption.pointsUsed} 積分</p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          REDEMPTION_STATUS_COLORS[redemption.status as keyof typeof REDEMPTION_STATUS_COLORS]
                        }`}
                      >
                        {REDEMPTION_STATUS_LABELS[redemption.status as keyof typeof REDEMPTION_STATUS_LABELS]}
                      </span>
                    </div>
                    <p className="text-xs text-muted">
                      {new Date(redemption.createdAt).toLocaleDateString("zh-HK")}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* How to Earn Points */}
            <div className="elegant-card p-6 mt-6 bg-secondary/5 border-secondary">
              <h3 className="font-semibold text-sm mb-3">如何獲得積分？</h3>
              <ul className="text-xs text-muted space-y-2">
                <li>✓ 撰寫評語：10 積分</li>
                <li>✓ 上載相片：額外 5 積分</li>
              </ul>
              <Link href="/schools" className="block mt-4 text-center text-primary hover:text-accent text-sm font-medium">
                前往撰寫評語 →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {selectedGift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="elegant-card p-8 max-w-sm mx-4">
            <h2 className="serif-heading text-2xl mb-4">確認兌換</h2>
            <p className="text-muted mb-6">
              您確定要用 {gifts.find(g => g.id === selectedGift)?.requiredPoints} 積分兌換此禮物嗎？
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => handleRedeem(selectedGift)}
                disabled={redeemMutation.isPending}
                className="flex-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity font-medium flex items-center justify-center gap-2"
              >
                {redeemMutation.isPending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    處理中...
                  </>
                ) : (
                  "確認兌換"
                )}
              </button>
              <button
                onClick={() => setSelectedGift(null)}
                className="flex-1 px-4 py-2 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all font-medium"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
