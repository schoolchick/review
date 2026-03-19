import React from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Star, MapPin, DollarSign, Phone, Globe, ArrowLeft, Plus, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SchoolDetail() {
  const { id } = useParams<{ id: string }>();
  const schoolId = parseInt(id || "0");
  const { isAuthenticated } = useAuth();
  const [sortBy, setSortBy] = React.useState<"newest" | "highest" | "helpful">("newest");

  const { data: school, isLoading: schoolLoading } = trpc.schools.getById.useQuery(schoolId);
  const { data: reviews = [], isLoading: reviewsLoading } = trpc.reviews.getBySchoolId.useQuery(schoolId);

  // Sort reviews based on selected option
  const sortedReviews = React.useMemo(() => {
    const sorted = [...reviews];
    if (sortBy === "newest") {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "highest") {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "helpful") {
      sorted.sort((a, b) => (b.helpfulCount || 0) - (a.helpfulCount || 0));
    }
    return sorted;
  }, [reviews, sortBy]);

  if (schoolLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin">
          <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full"></div>
        </div>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-12 text-center">
          <h1 className="serif-heading text-2xl mb-4">找不到學校</h1>
          <Link href="/schools" className="text-primary hover:text-accent">返回學校列表</Link>
        </div>
      </div>
    );
  }

  const IDENTITY_LABELS: Record<string, string> = {
    current_student_parent: "就讀家長",
    open_day_visitor: "曾參加開放日",
    interview_visitor: "曾參加面試",
    other: "其他",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container px-4 md:px-6 py-4 md:py-6">
          <Link href="/schools" className="inline-flex items-center gap-2 text-primary hover:text-accent mb-4">
            <ArrowLeft size={18} />
            返回列表
          </Link>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-4 md:py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
          {/* Main Content */}
          <div className="md:col-span-2">
            {/* School Header */}
            <div className="elegant-card p-4 md:p-8 mb-6 md:mb-8">
              <div className="flex flex-col sm:flex-row gap-4 md:gap-6 mb-6">
                {school.imageUrl && (
                  <img
                    src={school.imageUrl}
                    alt={school.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h1 className="serif-heading text-2xl sm:text-3xl md:text-4xl mb-2 break-words">{school.name}</h1>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      <Star size={20} className="text-accent fill-accent" />
                      <span className="text-2xl font-bold">{parseFloat(school.averageRating || "0").toFixed(1)}</span>
                      <span className="text-muted">({school.reviewCount} 評語)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* School Info */}
              <div className="grid md:grid-cols-2 gap-6 border-t border-border pt-6">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin size={18} className="text-primary" />
                    <span className="text-muted">地區</span>
                  </div>
                  <p className="font-medium">{school.district}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-muted">學校類型</span>
                  </div>
                  <span className="elegant-badge">
                    {school.type === "direct_subsidy" ? "直資" : "私立"}
                  </span>
                </div>

                {school.tuitionMin && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <DollarSign size={18} className="text-primary" />
                      <span className="text-muted">年費</span>
                    </div>
                    <p className="font-medium">
                      ${parseInt(school.tuitionMin).toLocaleString()} - ${parseInt(school.tuitionMax || "0").toLocaleString()}
                    </p>
                  </div>
                )}

                {school.phone && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Phone size={18} className="text-primary" />
                      <span className="text-muted">電話</span>
                    </div>
                    <a href={`tel:${school.phone}`} className="font-medium text-primary hover:text-accent">
                      {school.phone}
                    </a>
                  </div>
                )}

                {school.website && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Globe size={18} className="text-primary" />
                      <span className="text-muted">網站</span>
                    </div>
                    <a href={school.website} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:text-accent">
                      訪問網站
                    </a>
                  </div>
                )}

                {school.address && (
                  <div className="md:col-span-2">
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin size={18} className="text-primary" />
                      <span className="text-muted">地址</span>
                    </div>
                    <p className="font-medium">{school.address}</p>
                  </div>
                )}
              </div>

              {school.description && (
                <div className="border-t border-border pt-6 mt-6">
                  <h3 className="serif-heading text-lg mb-3">學校簡介</h3>
                  <p className="text-muted leading-relaxed">{school.description}</p>
                </div>
              )}
            </div>

            {/* Reviews Section */}
            <div>
              <div className="flex items-center justify-between mb-6 flex-col sm:flex-row gap-4">
                <h2 className="serif-heading text-2xl">家長評語</h2>
                <div className="flex items-center gap-3">
                  <label className="text-sm text-muted">排序：</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as "newest" | "highest" | "helpful")}
                    className="px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm"
                  >
                    <option value="newest">最新</option>
                    <option value="highest">評分最高</option>
                    <option value="helpful">最有幫助</option>
                  </select>
                </div>
                {isAuthenticated && (
                  <Link href={`/schools/${schoolId}/review`} className="elegant-button-primary inline-flex items-center gap-2">
                    <Plus size={18} />
                    撰寫評語
                  </Link>
                )}
              </div>

              {reviewsLoading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin">
                    <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
                  </div>
                </div>
              ) : reviews.length === 0 ? (
                <div className="elegant-card p-8 text-center">
                  <p className="text-muted mb-4">還沒有評語，成為第一位分享的家長！</p>
                  {isAuthenticated && (
                    <Link href={`/schools/${schoolId}/review`} className="elegant-button-primary inline-flex items-center gap-2">
                      <Plus size={18} />
                      撰寫第一篇評語
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedReviews.map(review => (
                    <div key={review.id} className="elegant-card p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={16}
                                  className={i < review.rating ? "text-accent fill-accent" : "text-border"}
                                />
                              ))}
                            </div>
                            <span className="font-medium">{review.rating}/5</span>
                          </div>
                          <span className="elegant-badge text-xs">
                            {IDENTITY_LABELS[review.parentIdentity as keyof typeof IDENTITY_LABELS]}
                          </span>
                        </div>
                        <span className="text-xs text-muted">
                          {new Date(review.createdAt).toLocaleDateString("zh-HK")}
                        </span>
                      </div>

                      {review.title && (
                        <h4 className="font-semibold mb-2">{review.title}</h4>
                      )}

                      <p className="text-muted leading-relaxed mb-4">{review.content}</p>

                      {review.imageUrls && (
                        <div className="flex gap-2 flex-wrap mb-4">
                          {JSON.parse(review.imageUrls || "[]").map((url: string, idx: number) => (
                            <img
                              key={idx}
                              src={url}
                              alt={`Review image ${idx + 1}`}
                              className="w-24 h-24 rounded object-cover hover:scale-105 transition-transform cursor-pointer"
                            />
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div className="flex items-center gap-2">
                          <ThumbsUp size={16} className="text-primary" />
                          <span className="text-sm text-muted">有用數：</span>
                          <span className="font-semibold text-accent">{review.helpfulCount || 0}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="md:col-span-1">
            {isAuthenticated ? (
              <Link href={`/schools/${schoolId}/review`} className="block elegant-card p-6 text-center hover:shadow-lg transition-shadow mb-6 elegant-button-primary">
                <Plus size={32} className="mx-auto mb-3" />
                <h3 className="serif-heading text-lg mb-2">分享您的評語</h3>
                <p className="text-sm mb-4">撰寫評語獲得 10 積分</p>
              </Link>
            ) : (
              <div className="elegant-card p-6 text-center mb-6">
                <Plus size={32} className="mx-auto text-muted mb-3" />
                <h3 className="serif-heading text-lg mb-2">分享您的評語</h3>
                <p className="text-sm text-muted mb-4">登入後可撰寫評語並獲得 10 積分</p>
              </div>
            )}

            {/* Stats */}
            <div className="elegant-card p-6">
              <h3 className="serif-heading text-lg mb-4">統計資訊</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted">總評語數</span>
                  <span className="font-medium">{school.reviewCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">平均評分</span>
                  <span className="font-medium">{parseFloat(school.averageRating || "0").toFixed(1)}/5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
