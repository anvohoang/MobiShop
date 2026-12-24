
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ApiError, apiRequest } from "@/lib/api";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "staff";
  isActive: boolean;
  lastLoginAt?: string | null;
};

type AuthResponse = {
  success: boolean;
  message: string;
  accessToken: string;
  data: AuthUser;
};

type AuthContextType = {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string | null>;
  apiRequestWithAuth: <T>(
    path: string,
    options?: RequestInit,
  ) => Promise<T>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Ngăn nhiều yêu cầu refresh token chạy đồng thời
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null);

  // Khôi phục phiên đăng nhập và làm mới token
  const refreshSession = useCallback((): Promise<string | null> => {
    // Nếu đang có yêu cầu refresh, dùng lại kết quả đó
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const refreshPromise = (async (): Promise<string | null> => {
      try {
        const response = await apiRequest<AuthResponse>(
          "/auth/refresh",
          {
            method: "POST",
          },
        );

        setAccessToken(response.accessToken);
        setUser(response.data);

        return response.accessToken;
      } catch (error) {
        // Chỉ xóa phiên khi Backend xác nhận Refresh Token không hợp lệ
        // Không xóa trạng thái đăng nhập chỉ vì lỗi mạng hoặc lỗi máy chủ
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        ) {
          setAccessToken(null);
          setUser(null);
        }

        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = refreshPromise;

    return refreshPromise;
  }, []);

  // Khôi phục phiên khi mở hoặc tải lại website
  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      await refreshSession();

      if (mounted) {
        setIsLoading(false);
      }
    };

    void restoreSession();

    return () => {
      mounted = false;
    };
  }, [refreshSession]);

  // Đăng nhập
  const login = useCallback(
    async (email: string, password: string) => {
      // Chờ yêu cầu khôi phục phiên cũ hoàn tất
      if (refreshPromiseRef.current) {
        await refreshPromiseRef.current;
      }

      const response = await apiRequest<AuthResponse>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        },
      );

      setAccessToken(response.accessToken);
      setUser(response.data);
    },
    [],
  );

  // Đăng xuất
  const logout = useCallback(async () => {
    // Chờ refresh hoàn tất để tránh xung đột cookie
    if (refreshPromiseRef.current) {
      await refreshPromiseRef.current;
    }

    try {
      await apiRequest("/auth/logout", {
        method: "POST",
      });
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  // Gọi API có xác thực và tự động làm mới token khi nhận 401
  const apiRequestWithAuth = useCallback(
    async <T,>(
      path: string,
      options: RequestInit = {},
    ): Promise<T> => {
      let token = accessToken;

      if (!token) {
        token = await refreshSession();
      }

      if (!token) {
        throw new ApiError(
          "Phiên đăng nhập đã hết hạn hoặc không thể khôi phục. Vui lòng đăng nhập lại.",
          401,
          null,
        );
      }

      try {
        return await apiRequest<T>(path, {
          ...options,
          accessToken: token,
        });
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) {
          throw error;
        }

        // Làm mới token; các yêu cầu đồng thời dùng chung một lần refresh
        const newToken = await refreshSession();

        if (!newToken) {
          throw new ApiError(
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
            401,
            error.payload,
          );
        }

        return apiRequest<T>(path, {
          ...options,
          accessToken: newToken,
        });
      }
    },
    [accessToken, refreshSession],
  );

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isLoading,
      isAuthenticated: Boolean(user && accessToken),
      login,
      logout,
      refreshSession,
      apiRequestWithAuth,
    }),
    [
      user,
      accessToken,
      isLoading,
      login,
      logout,
      refreshSession,
      apiRequestWithAuth,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
