"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as Sentry from "@sentry/nextjs";

// Dữ liệu 3 user để test
const users = [
  { id: 1, username: "admin", password: "admin123", name: "Administrator" },
  { id: 2, username: "user1", password: "password1", name: "User One" },
  { id: 3, username: "user2", password: "password2", name: "User Two" },
];

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Tìm user trong danh sách
    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (user) {
      // Force tạo session mới bằng cách:
      // 1. Lấy client và replay integration
      const client = Sentry.getClient();
      if (client) {
        const replayIntegration = client.getIntegrationByName("Replay") as any;
        if (replayIntegration && typeof replayIntegration.stop === "function") {
          await replayIntegration.stop();
        }
      }

      // 2. Thiết lập user context cho Sentry (sẽ trigger tạo session mới)
      Sentry.setUser({
        id: user.username, // Sử dụng username làm id
        username: user.username,
        name: user.name,
      });

      // 3. Tạo session mới cho user đã đăng nhập
      Sentry.startSession();

      // Ghi log sự kiện đăng nhập thành công
      Sentry.addBreadcrumb({
        message: "User login successful",
        category: "auth",
        level: "info",
        data: {
          username: user.username,
          userId: user.id,
        },
      });

      // Lưu thông tin user vào localStorage
      localStorage.setItem("currentUser", JSON.stringify(user));

      // Reload trang để tạo session mới hoàn toàn
      window.location.href = "/dashboard";
    } else {
      // Ghi log sự kiện đăng nhập thất bại
      Sentry.addBreadcrumb({
        message: "User login failed",
        category: "auth",
        level: "warning",
        data: {
          username: username,
        },
      });

      setError("Tên đăng nhập hoặc mật khẩu không đúng");
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Đăng nhập
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Vui lòng đăng nhập để tiếp tục
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="username" className="sr-only">
                Tên đăng nhập
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Tên đăng nhập"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Mật khẩu
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </div>
        </form>

        {/* Hiển thị thông tin user để test */}
        <div className="mt-8 p-4 bg-blue-50 rounded-md">
          <h3 className="text-sm font-medium text-blue-800 mb-2">
            Thông tin đăng nhập để test:
          </h3>
          <div className="text-xs text-blue-700 space-y-1">
            {users.map((user) => (
              <div key={user.id}>
                <strong>{user.name}:</strong> {user.username} / {user.password}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
