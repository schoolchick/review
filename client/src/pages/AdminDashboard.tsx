import { useAuth } from "@/_core/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { BookOpen, Gift, Bell, ArrowRight, Megaphone } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="elegant-card p-8 text-center max-w-sm">
          <h1 className="serif-heading text-2xl mb-4">無權訪問</h1>
          <p className="text-muted mb-6">您沒有權限訪問後台管理介面</p>
          <Link href="/" className="text-primary hover:text-accent">
            返回首頁
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container px-4 md:px-6 py-4 md:py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-0.5 hover:opacity-80 transition">
            <img src="https://d2xsxph8kpxj0f.cloudfront.net/310519663411108369/3VANCfcnbzSJ2vup6FaR6P/image_46562c49.png" alt="小學雞 Logo" className="h-4 w-auto" style={{height: '1cm'}} />
            <div className="hidden sm:block text-xs font-bold serif-heading text-blue-900">後台管理</div>
          </Link>
          <div className="text-right">
            <p className="text-sm text-muted">管理學校、禮物、最新消息和兼換紀錄</p>
          </div>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-6 md:py-8">
        <div className="elegant-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
          {/* Schools Management */}
          <Link href="/admin/schools" className="elegant-card p-4 md:p-8 hover:shadow-lg transition-shadow group">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <BookOpen className="text-primary" size={24} />
            </div>
            <h2 className="serif-heading text-xl mb-2 group-hover:text-primary transition-colors">
              學校管理
            </h2>
            <p className="text-muted text-sm mb-4">
              新增、編輯、刪除學校資料
            </p>
            <div className="flex items-center gap-2 text-primary font-medium text-sm">
              管理 <ArrowRight size={16} />
            </div>
          </Link>

          {/* Gifts Management */}
          <Link href="/admin/gifts" className="elegant-card p-4 md:p-8 hover:shadow-lg transition-shadow group">
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
              <Gift className="text-accent" size={24} />
            </div>
            <h2 className="serif-heading text-xl mb-2 group-hover:text-accent transition-colors">
              禮物管理
            </h2>
            <p className="text-muted text-sm mb-4">
              新增、編輯、刪除禮物項目
            </p>
            <div className="flex items-center gap-2 text-accent font-medium text-sm">
              管理 <ArrowRight size={16} />
            </div>
          </Link>

          {/* Announcements Management */}
          <Link href="/admin/announcements" className="elegant-card p-4 md:p-8 hover:shadow-lg transition-shadow group">
            <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center mb-4 group-hover:bg-amber-200 transition-colors">
              <Megaphone className="text-amber-700" size={24} />
            </div>
            <h2 className="serif-heading text-xl mb-2 group-hover:text-amber-700 transition-colors">
              最新消息
            </h2>
            <p className="text-muted text-sm mb-4">
              新增、編輯、刪除最新消息
            </p>
            <div className="flex items-center gap-2 text-amber-700 font-medium text-sm">
              管理 <ArrowRight size={16} />
            </div>
          </Link>

          {/* Redemptions Management */}
          <Link href="/admin/redemptions" className="elegant-card p-4 md:p-8 hover:shadow-lg transition-shadow group">
            <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4 group-hover:bg-secondary/20 transition-colors">
              <Bell className="text-secondary" size={24} />
            </div>
            <h2 className="serif-heading text-xl mb-2 group-hover:text-secondary transition-colors">
              兌換通知
            </h2>
            <p className="text-muted text-sm mb-4">
              查看待處理的兌換申請
            </p>
            <div className="flex items-center gap-2 text-secondary font-medium text-sm">
              管理 <ArrowRight size={16} />
            </div>
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="elegant-card p-4 md:p-8">
          <h2 className="serif-heading text-xl md:text-2xl mb-4 md:mb-6">平台統計</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary mb-1">0</p>
              <p className="text-sm text-muted">總學校數</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-accent mb-1">0</p>
              <p className="text-sm text-muted">總評語數</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-secondary mb-1">0</p>
              <p className="text-sm text-muted">待處理兌換</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-muted mb-1">0</p>
              <p className="text-sm text-muted">活躍用戶</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
