"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as Sentry from "@sentry/nextjs";

interface User {
  id: number;
  username: string;
  name: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string>("");
  const router = useRouter();
  useEffect(() => {
    // Kiểm tra xem user đã đăng nhập chưa
    const currentUser = localStorage.getItem("currentUser");

    if (currentUser) {
      const userData = JSON.parse(currentUser);
      setUser(userData);

      // Set lại user context cho Sentry
      Sentry.setUser({
        id: userData.username,
        username: userData.username,
        name: userData.name,
      });

      // Lấy session ID hiện tại
      const currentSession = Sentry.getCurrentScope().getSession();
      if (currentSession) {
        setSessionId("Session Active");
      }
    } else {
      // Nếu chưa đăng nhập, chuyển hướng về trang login
      router.push("/login");
    }

    setIsLoading(false);
  }, [router]);

  const handleLogout = async () => {
    // Ghi log sự kiện đăng xuất
    Sentry.addBreadcrumb({
      message: "User logout",
      category: "auth",
      level: "info",
      data: {
        username: user?.username,
        userId: user?.id,
      },
    });

    // Force tạo session mới bằng cách:
    // 1. Lấy client và replay integration
    const client = Sentry.getClient();
    if (client) {
      const replayIntegration = client.getIntegrationByName("Replay") as any;
      if (replayIntegration && typeof replayIntegration.stop === "function") {
        await replayIntegration.stop();
      }
    }

    // 2. Xóa user context
    Sentry.setUser(null);

    // 3. Xóa thông tin user khỏi localStorage
    localStorage.removeItem("currentUser");

    // 4. Reload trang để tạo session mới hoàn toàn
    // Điều này sẽ trigger Sentry khởi tạo lại và tạo session mới
    window.location.href = "/login";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Đang tải...</div>
      </div>
    );
  }

  if (!user) {
    return null; // Sẽ redirect về login
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Chào mừng, {user.name}!</p>
            </div>
            <div className="flex gap-3">
              <a
                href="/sentry-test"
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                🧪 Test Sentry
              </a>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* User Info Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {user.name.charAt(0)}
                      </span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Thông tin người dùng
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {user.name}
                      </dd>
                      <dd className="text-sm text-gray-500">
                        @{user.username}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Card 1 */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">📊</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Tổng số dự án
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">12</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Card 2 */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">✅</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Nhiệm vụ hoàn thành
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        8/10
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Session Info */}
          <div className="mt-8">
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Thông tin Session & Sentry
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Session Replay đang hoạt động
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      User: {user.username} ({user.name})
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Session ID: {sessionId || "Đang tải..."}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Đăng nhập lúc: {new Date().toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Session sẽ được tạo mới khi đăng xuất
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="mt-8">
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Hoạt động gần đây
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Đăng nhập thành công lúc{" "}
                      {new Date().toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Truy cập dashboard
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Xem thông tin cá nhân
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
