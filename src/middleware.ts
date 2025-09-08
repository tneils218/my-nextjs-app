import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Lấy thông tin user từ cookie hoặc header (trong trường hợp này chúng ta dùng localStorage ở client)
  // Vì localStorage chỉ có thể truy cập ở client-side, middleware này sẽ chỉ redirect các route bảo vệ

  // Các route cần bảo vệ
  const protectedRoutes = ["/dashboard"];

  // Kiểm tra nếu đang truy cập route được bảo vệ
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    // Trong thực tế, bạn sẽ kiểm tra JWT token hoặc session
    // Ở đây chúng ta sẽ để client-side xử lý việc redirect
    // vì localStorage không thể truy cập từ server-side
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
