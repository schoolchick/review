import { Bell } from "lucide-react";

interface Announcement {
  id: number;
  title: string;
  content: string;
  category?: string | null;
  imageUrl?: string | null;
  isPinned?: boolean | null;
  publishedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
  isActive?: boolean | null;
}

interface AnnouncementsBoardProps {
  announcements: Announcement[];
}

export default function AnnouncementsBoard({ announcements }: AnnouncementsBoardProps) {
  if (announcements.length === 0) {
    return null;
  }

  return (
    <section className="bg-gradient-to-b from-yellow-50 to-orange-50 py-12 border-b-4 border-amber-800">
      <div className="container">
        <div className="flex items-center gap-3 mb-8">
          <Bell className="text-amber-700" size={32} />
          <h2 className="serif-heading text-4xl text-amber-900">最新消息</h2>
        </div>

        {/* Blackboard style announcements */}
        <div className="blackboard">
          <div className="blackboard-title">📢 校園最新資訊</div>

          <div className="space-y-4">
            {announcements.slice(0, 5).map((announcement, index) => (
              <div key={announcement.id} className="blackboard-item">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">
                    {index === 0 ? "⭐" : index === 1 ? "✨" : index === 2 ? "🌟" : "💫"}
                  </span>
                  <div className="flex-1">
                    <div className="blackboard-item-title">{announcement.title}</div>
                    {announcement.category && (
                      <div className="text-xs text-yellow-300/70 mt-1">[{announcement.category}]</div>
                    )}
                    <div className="blackboard-item-content">{announcement.content}</div>
                    <div className="text-xs text-white/50 mt-2">
                      {new Date(announcement.publishedAt).toLocaleDateString("zh-HK")}
                    </div>
                  </div>
                  {announcement.isPinned && (
                    <span className="text-2xl">📌</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card-based view for more announcements */}
        {announcements.length > 5 && (
          <div className="mt-8">
            <h3 className="serif-heading text-2xl mb-4 text-center">更多消息</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {announcements.slice(5).map((announcement) => (
                <div key={announcement.id} className="elegant-card">
                  {announcement.imageUrl && (
                    <div className="mb-4 rounded-lg overflow-hidden h-40 bg-muted">
                      <img
                        src={announcement.imageUrl}
                        alt={announcement.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="serif-heading text-lg flex-1">{announcement.title}</h3>
                    {announcement.isPinned && (
                      <span className="text-xl">📌</span>
                    )}
                  </div>
                  {announcement.category && (
                    <p className="text-xs text-muted mb-2">{announcement.category}</p>
                  )}
                  <p className="text-sm text-muted line-clamp-2 mb-3">{announcement.content}</p>
                  <p className="text-xs text-muted">
                    {new Date(announcement.publishedAt).toLocaleDateString("zh-HK")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
