import api from "@/lib/api";
import { User } from "@/interfaces/IUserStore";

const authService = {
  login: async (email: string, password: string): Promise<User> => {
    try {
      const response = await api.post("/auth/login", { email, password });
      return response.data.data.user;
    } catch (error: Error | any) {
      throw new Error(
        error?.response?.data?.message || "Failed to login. Please try again."
      );
    }
  },

  logout: async (): Promise<void> => {
    try {
      await api.post("/auth/logout");
    } catch (error: Error | any) {
      console.error(
        "Logout API Error:",
        error?.response?.data?.message ||
          "An error occurred during logout. Please try again.",
      );
      throw new Error(
        error?.response?.data?.message ||
        "An error occurred during logout. Please try again."
      );
    }
  },

  register: async (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    role: User["role"];
    vendorInfo?: {
      storeName: string;
      commercialRegister?: string;
    };
  }): Promise<User> => {
    try {
      const response = await api.post("/auth/register", userData);
      return response.data.data.user;
    } catch (error: Error | any) {
      console.error(
        "Registration API Error:",
        error?.response?.data?.message ||
          "An error occurred during registration. Please try again.",
      );
      throw new Error(
        error?.response?.data?.message ||
        "An error occurred during registration. Please try again."
      );
    }
  },

  getMe: async (silent = false): Promise<User | null> => {
    try {
      const response = await api.get("/auth/me");
      return response.data.data.user;
    } catch (error: Error | any) {
      const message =
        error?.response?.data?.message ||
        "An error occurred while fetching user data. Please try again.";

      if (error?.response?.status === 401) {
        return null;
      }

      if (!silent) {
        console.error("Fetch User Data API Error:", message);
      }

      throw new Error(message);
    }
  },

  updateMe: async (userData: { name?: string; phone?: string }): Promise<User> => {
    try {
      const response = await api.patch("/auth/update-me", userData);
      return response.data.data.user;
    } catch (error: any) {
      throw new Error(
        error?.response?.data?.message || "فشل في تحديث بيانات الملف الشخصي"
      );
    }
  },

  updatePassword: async (passwords: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    try {
      await api.patch("/auth/update-password", passwords);
    } catch (error: any) {
      throw new Error(
        error?.response?.data?.message || "فشل في تغيير كلمة المرور"
      );
    }
  },
};

export default authService;
