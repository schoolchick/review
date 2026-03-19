import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Search, MapPin, DollarSign, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const DISTRICTS = [
  "中西區", "東區", "南區", "灣仔區",
  "九龍城區", "觀塘區", "深水埗區", "黃大仙區", "油尖旺區",
  "沙田區", "大埔區", "北區", "元朗區", "屯門區", "荃灣區", "葵青區", "西貢區", "離島區"
];

const RELIGIONS = [
  "天主教", "基督教", "佛教", "道教", "伊斯蘭教", "無宗教背景"
];

const GENDER_TYPES = [
  { value: "coed", label: "男女校" },
  { value: "boys", label: "男校" },
  { value: "girls", label: "女校" }
];

export default function SchoolList() {
  const [filters, setFilters] = useState({
    search: "",
    district: "",
    type: "" as "direct_subsidy" | "private" | "",
    religion: "",
    genderType: "" as "coed" | "boys" | "girls" | "",
    tuitionMin: "",
    tuitionMax: "",
  });

  const { data: schools = [], isLoading } = trpc.schools.list.useQuery(
    filters.search || filters.district || filters.type || filters.religion || filters.genderType || filters.tuitionMin || filters.tuitionMax
      ? {
          search: filters.search || undefined,
          district: filters.district || undefined,
          type: filters.type || undefined,
          religion: filters.religion || undefined,
          genderType: (filters.genderType as 'coed' | 'boys' | 'girls' | undefined) || undefined,
          tuitionMin: filters.tuitionMin ? parseInt(filters.tuitionMin) : undefined,
          tuitionMax: filters.tuitionMax ? parseInt(filters.tuitionMax) : undefined,
        }
      : undefined
  );

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container px-4 md:px-6 py-6 md:py-8">
          <h1 className="serif-heading text-2xl sm:text-3xl md:text-4xl mb-2">探索學校</h1>
          <p className="text-sm md:text-base text-muted">搜尋香港直資及私立小學，查看家長評語</p>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-6 md:py-8">
        <div className="grid md:grid-cols-4 gap-6 md:gap-8">
          {/* Filters Sidebar */}
          <div className="md:col-span-1">
            <div className="elegant-card p-4 md:p-6 sticky top-20 md:top-24">
              <h2 className="serif-heading text-base md:text-lg mb-4">篩選條件</h2>

              {/* Search */}
              <div className="mb-4 md:mb-6">
                <label className="block text-xs md:text-sm font-medium mb-2">學校名稱</label>
                <input
                  type="text"
                  placeholder="搜尋學校..."
                  className="elegant-input text-sm"
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                />
              </div>

              {/* District */}
              <div className="mb-4 md:mb-6">
                <label className="block text-xs md:text-sm font-medium mb-2">地區</label>
                <select
                  className="elegant-input text-sm"
                  value={filters.district}
                  onChange={(e) => handleFilterChange("district", e.target.value)}
                >
                  <option value="">所有地區</option>
                  {DISTRICTS.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>

              {/* Type */}
              <div className="mb-4 md:mb-6">
                <label className="block text-xs md:text-sm font-medium mb-2">學校類型</label>
                <select
                  className="elegant-input text-sm"
                  value={filters.type}
                  onChange={(e) => handleFilterChange("type", e.target.value)}
                >
                  <option value="">所有類型</option>
                  <option value="direct_subsidy">直資</option>
                  <option value="private">私立</option>
                </select>
              </div>

              {/* Religion */}
              <div className="mb-4 md:mb-6">
                <label className="block text-xs md:text-sm font-medium mb-2">宗教背景</label>
                <select
                  className="elegant-input text-sm"
                  value={filters.religion}
                  onChange={(e) => handleFilterChange("religion", e.target.value)}
                >
                  <option value="">所有背景</option>
                  {RELIGIONS.map(religion => (
                    <option key={religion} value={religion}>{religion}</option>
                  ))}
                </select>
              </div>

              {/* Gender Type */}
              <div className="mb-4 md:mb-6">
                <label className="block text-xs md:text-sm font-medium mb-2">學校性別</label>
                <select
                  className="elegant-input text-sm"
                  value={filters.genderType}
                  onChange={(e) => handleFilterChange("genderType", e.target.value)}
                >
                  <option value="">所有類型</option>
                  {GENDER_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {/* Tuition Range */}
              <div className="mb-4 md:mb-6">
                <label className="block text-xs md:text-sm font-medium mb-2">學費範圍（年費）</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    placeholder="最低"
                    className="elegant-input text-xs md:text-sm"
                    value={filters.tuitionMin}
                    onChange={(e) => handleFilterChange("tuitionMin", e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="最高"
                    className="elegant-input text-xs md:text-sm"
                    value={filters.tuitionMax}
                    onChange={(e) => handleFilterChange("tuitionMax", e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={() => setFilters({ search: "", district: "", type: "", religion: "", genderType: "", tuitionMin: "", tuitionMax: "" })}
                className="w-full"
                variant="outline"
              >
                清除篩選
              </Button>
            </div>
          </div>

          {/* Schools Grid */}
          <div className="md:col-span-3">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin">
                  <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
                </div>
              </div>
            ) : schools.length === 0 ? (
              <div className="text-center py-12">
                <Search size={48} className="mx-auto text-muted mb-4" />
                <p className="text-muted">未找到符合條件的學校</p>
              </div>
            ) : (
              <div className="elegant-grid grid-cols-1 md:grid-cols-2">
                {schools.map(school => (
                  <Link key={school.id} href={`/schools/${school.id}`} className="elegant-card overflow-hidden hover:shadow-lg transition-shadow group block">
                      {school.imageUrl && (
                        <img
                          src={school.imageUrl}
                          alt={school.name}
                          className="w-full h-40 object-cover group-hover:scale-105 transition-transform"
                        />
                      )}
                      <div className="p-6">
                        <h3 className="serif-heading text-lg mb-2 group-hover:text-primary transition-colors">
                          {school.name}
                        </h3>

                        <div className="space-y-2 mb-4 text-sm text-muted">
                          <div className="flex items-center gap-2">
                            <MapPin size={16} />
                            {school.district}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="elegant-badge">
                              {school.type === "direct_subsidy" ? "直資" : "私立"}
                            </span>
                          </div>
                          {school.religion && (
                            <div className="flex items-center gap-2">
                              <span className="elegant-badge bg-blue-100 text-blue-700">
                                {school.religion}
                              </span>
                            </div>
                          )}
                          {school.genderType && (
                            <div className="flex items-center gap-2">
                              <span className="elegant-badge bg-pink-100 text-pink-700">
                                {school.genderType === "coed" ? "男女校" : school.genderType === "boys" ? "男校" : "女校"}
                              </span>
                            </div>
                          )}
                          {school.tuitionMin && (
                            <div className="flex items-center gap-2">
                              <DollarSign size={16} />
                              {parseInt(school.tuitionMin).toLocaleString()} - {parseInt(school.tuitionMax || "0").toLocaleString()}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star size={16} className="text-accent fill-accent" />
                            <span className="font-medium">{parseFloat(school.averageRating || "0").toFixed(1)}</span>
                            <span className="text-xs text-muted">({school.reviewCount} 評語)</span>
                          </div>
                          <span className="text-primary text-sm font-medium">查看詳情 →</span>
                        </div>
                      </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
