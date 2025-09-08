"use client";

import { useState } from "react";
import * as Sentry from "@sentry/nextjs";

export default function SentryTestPage() {
  const [sessionInfo, setSessionInfo] = useState<any>(null);

  const testError = () => {
    // Tạo một lỗi test để gửi lên Sentry
    throw new Error("Test error từ Sentry Test Page");
  };

  const testMessage = () => {
    // Gửi một message test lên Sentry
    Sentry.captureMessage("Test message từ Sentry Test Page", "info");
    alert("Message đã được gửi lên Sentry!");
  };

  const getSessionInfo = () => {
    // Lấy thông tin session hiện tại
    const currentSession = Sentry.getCurrentScope().getSession();
    const currentUser = Sentry.getCurrentScope().getUser();

    setSessionInfo({
      session: currentSession,
      user: currentUser,
      timestamp: new Date().toISOString(),
    });
  };

  const startNewSession = () => {
    // Thiết lập user context mới
    Sentry.setUser({
      id: "session-user-" + Date.now(),
      username: "session-user-" + Date.now(),
      name: "Session User",
    });

    Sentry.startSession();
    alert("Session mới đã được tạo!");
    getSessionInfo();
  };

  const forceNewSession = () => {
    // Xóa hoàn toàn session cũ và reload trang
    Sentry.endSession();
    localStorage.clear();
    alert("Đang tạo session mới hoàn toàn...");
    window.location.reload();
  };

  const createNewReplaySession = async () => {
    // Lấy client Sentry và tạo session replay mới
    const client = Sentry.getClient();
    if (client) {
      // Dừng replay integration hiện tại
      const replayIntegration = client.getIntegrationByName("Replay") as any;
      if (replayIntegration && typeof replayIntegration.stop === "function") {
        await replayIntegration.stop();
      }

      // Thiết lập user context mới
      Sentry.setUser({
        id: "new-session-user",
        username: "new-session-user",
        name: "New Session User",
      });

      // Tạo session mới
      Sentry.startSession();

      alert("Session Replay mới đã được tạo!");
      getSessionInfo();
    }
  };

  const testUserChange = () => {
    // Test thay đổi user để trigger session mới
    Sentry.setUser({
      id: "testuser", // Sử dụng username làm id
      username: "testuser",
      name: "Test User",
    });

    alert("User context đã được thay đổi - Session mới sẽ được tạo!");
    getSessionInfo();
  };

  const setCurrentUser = () => {
    // Set user hiện tại từ localStorage
    const currentUser = localStorage.getItem("currentUser");
    if (currentUser) {
      const userData = JSON.parse(currentUser);
      Sentry.setUser({
        id: userData.username,
        username: userData.username,
        name: userData.name,
      });
      alert(`Đã set user: ${userData.username}`);
    } else {
      alert("Không có user trong localStorage");
    }
    getSessionInfo();
  };

  const forceNewSessionWithReload = async () => {
    // Cách chắc chắn nhất để tạo session mới
    Sentry.setUser(null);
    localStorage.clear();

    alert("Đang tạo session mới hoàn toàn...");
    // Reload trang để tạo session mới
    window.location.reload();
  };

  const addBreadcrumb = () => {
    // Thêm breadcrumb
    Sentry.addBreadcrumb({
      message: "User clicked test button",
      category: "user-action",
      level: "info",
      data: {
        timestamp: new Date().toISOString(),
        page: "sentry-test",
      },
    });
    alert("Breadcrumb đã được thêm!");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">
              Sentry Test Page
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Test Buttons */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  Test Functions
                </h2>

                <button
                  onClick={testError}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  🚨 Tạo Test Error
                </button>

                <button
                  onClick={testMessage}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  📝 Gửi Test Message
                </button>

                <button
                  onClick={addBreadcrumb}
                  className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  🍞 Thêm Breadcrumb
                </button>
              </div>

              {/* Session Management */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  Session Management
                </h2>

                <button
                  onClick={getSessionInfo}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  📊 Lấy Thông Tin Session
                </button>

                <button
                  onClick={startNewSession}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  🆕 Tạo Session Mới
                </button>

                <button
                  onClick={forceNewSession}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  🔄 Force New Session (Reload)
                </button>

                <button
                  onClick={createNewReplaySession}
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  🎬 Create New Replay Session
                </button>

                <button
                  onClick={testUserChange}
                  className="w-full bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  👤 Test User Change
                </button>

                <button
                  onClick={setCurrentUser}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  🔧 Set Current User
                </button>

                <button
                  onClick={forceNewSessionWithReload}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  🔄 Force New Session (Reload)
                </button>
              </div>
            </div>

            {/* Session Info Display */}
            {sessionInfo && (
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Thông tin Session hiện tại:
                </h3>
                <pre className="text-sm text-gray-600 overflow-auto">
                  {JSON.stringify(sessionInfo, null, 2)}
                </pre>
              </div>
            )}

            {/* Instructions */}
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">
                Hướng dẫn sử dụng:
              </h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>
                  • <strong>Tạo Test Error:</strong> Tạo một lỗi để test Sentry
                  error tracking
                </li>
                <li>
                  • <strong>Gửi Test Message:</strong> Gửi message thông thường
                  lên Sentry
                </li>
                <li>
                  • <strong>Thêm Breadcrumb:</strong> Thêm breadcrumb để theo
                  dõi user actions
                </li>
                <li>
                  • <strong>Lấy Thông Tin Session:</strong> Xem thông tin
                  session hiện tại
                </li>
                <li>
                  • <strong>Tạo Session Mới:</strong> Tạo session mới (tương tự
                  như đăng xuất)
                </li>
              </ul>
            </div>

            {/* Navigation */}
            <div className="mt-8 flex gap-4">
              <a
                href="/dashboard"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                ← Quay lại Dashboard
              </a>
              <a
                href="/login"
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                🔐 Trang Login
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
