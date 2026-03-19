import { useState } from "react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Search, MapPin, Star } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedReligion, setSelectedReligion] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedType, setSelectedType] = useState("");

  // 獲取用戶積分
  const { data: userPoints } = trpc.userPoints.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // 搜尋學校
  const { data: schools = [], isLoading } = trpc.schools.list.useQuery({
    search: searchQuery || undefined,
    district: selectedDistrict || undefined,
    religion: selectedReligion || undefined,
    genderType: (selectedGender as any) || undefined,
    type: (selectedType as any) || undefined,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const DISTRICTS = [
    "中西區", "東區", "南區", "灣仔區",
    "油尖旺區", "深水埗區", "九龍城區", "黃大仙區", "觀塘區",
    "荃灣區", "屯門區", "元朗區", "北區", "大埔區", "沙田區", "西貢區", "離島區"
  ];

  const RELIGIONS = [
    "天主教", "基督教", "佛教", "道教", "無宗教背景"
  ];

  const GENDERS = [
    { value: "coed", label: "男女校" },
    { value: "boys", label: "男校" },
    { value: "girls", label: "女校" }
  ];

  const TYPES = [
    { value: "direct_subsidy", label: "直資" },
    { value: "private", label: "私立" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* 導航欄 */}
      <div className="bg-white border-b border-pink-200 sticky top-0 z-40 shadow-sm">
        <div className="container px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-0.5 hover:opacity-80 transition">
            <img src="https://d2xsxph8kpxj0f.cloudfront.net/310519663411108369/3VANCfcnbzSJ2vup6FaR6P/image_46562c49.png" alt="小學雞 Logo" className="h-4 w-auto" style={{height: '1cm'}} />
            <div className="hidden sm:block text-xs font-bold serif-heading text-blue-900">小學雞</div>
          </Link>
          <div className="flex gap-2 md:gap-3 items-center text-sm md:text-base">
            {isAuthenticated ? (
              <>
                <span className="text-gray-600 hidden sm:inline">{user?.name}</span>
                {userPoints && (
                  <div className="font-medium text-pink-600 px-2 md:px-3 py-1 bg-pink-50 rounded-full whitespace-nowrap">
                    💫 {userPoints.totalPoints}
                  </div>
                )}
                <Link href="/gifts" className="text-gray-600 hover:text-gray-800 transition font-medium">
                  禮品
                </Link>
                {user?.role === 'admin' && (
                  <Link href="/admin" className="text-gray-600 hover:text-gray-800 transition">
                    後台
                  </Link>
                )}
                <a href="/api/auth/logout" className="text-gray-600 hover:text-gray-800 transition">
                  登出
                </a>
              </>
            ) : (
              <>
                <a href={getLoginUrl()} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition text-sm">
                  登入
                </a>
                <a href={getLoginUrl()} className="px-4 py-2 elegant-button-primary text-sm">
                  註冊
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 主要搜尋區域 */}
      <div className="container px-4 md:px-6 py-8 md:py-12">
        <div className="mb-8 text-center">
          <h1 className="serif-heading text-3xl md:text-5xl mb-4 text-blue-900">發現最適合的香港小學</h1>
          <p className="text-lg md:text-xl text-gray-600">搜尋學校、閱讀家長評語、分享您的經歷</p>
        </div>

        {/* 搜尋表單 */}
        <form onSubmit={handleSearch} className="elegant-card mb-8 p-6 md:p-8">
          {/* 搜尋欄 */}
          <div className="mb-6">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="搜尋學校名稱..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="elegant-input pl-10"
                />
              </div>
            </div>
          </div>

          {/* 篩選條件 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            {/* 地區 */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">地區</label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="elegant-input"
              >
                <option value="">所有地區</option>
                {DISTRICTS.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>

            {/* 宗教 */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">宗教</label>
              <select
                value={selectedReligion}
                onChange={(e) => setSelectedReligion(e.target.value)}
                className="elegant-input"
              >
                <option value="">所有宗教</option>
                {RELIGIONS.map(religion => (
                  <option key={religion} value={religion}>{religion}</option>
                ))}
              </select>
            </div>

            {/* 性別 */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">性別</label>
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value)}
                className="elegant-input"
              >
                <option value="">所有性別</option>
                {GENDERS.map(g => (
                  <option key={g.value} value={g.value}>{g.label}</option>
                ))}
              </select>
            </div>

            {/* 類型 */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">學校類型</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="elegant-input"
              >
                <option value="">所有類型</option>
                {TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* 清除篩選 */}
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedDistrict("");
                  setSelectedReligion("");
                  setSelectedGender("");
                  setSelectedType("");
                }}
                className="w-full px-4 py-2 text-gray-600 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                清除篩選
              </button>
            </div>
          </div>
        </form>

        {/* 搜尋結果 */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">
              <div className="w-12 h-12 border-4 border-border border-t-pink-400 rounded-full"></div>
            </div>
          </div>
        ) : schools.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">未找到符合條件的學校</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schools.map(school => (
              <Link
                key={school.id}
                href={`/schools/${school.id}`}
                className="block elegant-card p-6 cursor-pointer hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="serif-heading text-lg font-bold mb-1 text-pink-600">{school.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                      <MapPin size={16} />
                      {school.district}
                    </div>
                  </div>
                </div>

                {/* 評分 */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={i < Math.round(parseFloat(school.averageRating || "0")) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                      />
                    ))}
                  </div>
                  <span className="font-medium text-pink-600">{parseFloat(school.averageRating || "0").toFixed(1)}</span>
                  <span className="text-xs text-gray-500">({school.reviewCount} 評語)</span>
                </div>

                {/* 標籤 */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded font-medium">
                    {school.type === "direct_subsidy" ? "直資" : "私立"}
                  </span>
                  {school.religion && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
                      {school.religion}
                    </span>
                  )}
                  {school.genderType && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-medium">
                      {school.genderType === "coed" ? "男女校" : school.genderType === "boys" ? "男校" : "女校"}
                    </span>
                  )}
                </div>

                {/* 按鈕 */}
                <button className="w-full elegant-button-primary">
                  查看詳情
                </button>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* 頁腳提示 */}
      {schools.length > 0 && !isAuthenticated && (
        <div className="bg-pink-50 border-t-2 border-pink-200 py-6 mt-12">
          <div className="container px-4 md:px-6 text-center">
            <p className="text-gray-700 mb-3 font-medium">登入後可以撰寫評語並獲得積分</p>
            <a href={getLoginUrl()} className="inline-block elegant-button-primary">
              登入撰寫評語
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
