import axios from 'axios';
import {
  ApiResponse,
  AuthTokens,
  Bot,
  Indicator,
  IndicatorCategory,
  Signal,
  SignalCategory,
  SignalRisk,
  License,
  Order,
  ProductType,
  User,
  ContactInquiry,
  InquiryStatus,
  Review,
  ProductPost,
  ProductPostType,
  CommunityLinkItem,
  CommunityPlatform,
} from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { getApiBaseUrl } from '@/lib/api-url';

const BASE_URL = getApiBaseUrl();

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  (config) => {
    let token = useAuthStore.getState().accessToken;
    if (!token && typeof window !== 'undefined') {
      token = localStorage.getItem('oceanea_access_token');
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Handle Token Refresh on 401
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken =
        useAuthStore.getState().refreshToken ||
        (typeof window !== 'undefined' ? localStorage.getItem('oceanea_refresh_token') : null);

      if (!refreshToken) {
        useAuthStore.getState().logout();
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post<ApiResponse<AuthTokens>>(
          `${BASE_URL}/auth/refresh`,
          { refreshToken },
        );

        if (data.success && data.data.accessToken) {
          useAuthStore.getState().setTokens(data.data.accessToken, data.data.refreshToken);
          apiClient.defaults.headers.common.Authorization = `Bearer ${data.data.accessToken}`;
          originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
          processQueue(null, data.data.accessToken);
          return apiClient(originalRequest);
        } else {
          useAuthStore.getState().logout();
          processQueue(error, null);
          return Promise.reject(error);
        }
      } catch (refreshErr) {
        useAuthStore.getState().logout();
        processQueue(refreshErr, null);
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export const authApi = {
  register: (body: { email: string; password: string; fullName: string; phone?: string }) =>
    apiClient.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>('/auth/register', body),

  login: (body: { email: string; password: string }) =>
    apiClient.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>('/auth/login', body),

  refresh: (refreshToken: string) =>
    apiClient.post<ApiResponse<AuthTokens>>('/auth/refresh', { refreshToken }),

  getMe: () =>
    apiClient.get<ApiResponse<User>>('/auth/me'),
};

export const botsApi = {
  getBots: (params?: {
    search?: string;
    platform?: string;
    minWinRate?: number;
    maxDrawdown?: number;
    sort?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get<ApiResponse<Bot[]>>('/bots', { params }),

  getBotBySlug: (slug: string) =>
    apiClient.get<ApiResponse<Bot>>(`/bots/${slug}`),

  createBot: (data: Partial<Bot>) =>
    apiClient.post<ApiResponse<Bot>>('/bots', data),

  requestUploadUrl: (id: string, body: { fileName: string; fileSize: number; kind: 'main' | 'demo' }) =>
    apiClient.post<ApiResponse<{ uploadUrl: string; fileKey: string; expiresIn: number }>>(`/bots/${id}/upload`, body),

  confirmUpload: (id: string, body: { fileKey: string; kind: 'main' | 'demo' }) =>
    apiClient.post<ApiResponse<Bot>>(`/bots/${id}/upload/confirm`, body),

  getDemoDownloadUrl: (id: string) =>
    apiClient.get<ApiResponse<{ downloadUrl: string }>>(`/bots/${id}/demo-download`),

  updateStatus: (id: string, status: 'APPROVED' | 'REJECTED') =>
    apiClient.patch<ApiResponse<Bot>>(`/bots/${id}/status`, { status }),

  updateBot: (id: string, data: Partial<Bot>) =>
    apiClient.patch<ApiResponse<Bot>>(`/bots/${id}`, data),

  deleteBot: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string; message: string }>>(`/bots/${id}`),
};

export const indicatorsApi = {
  getIndicators: (params?: {
    search?: string;
    platform?: string;
    category?: IndicatorCategory | string;
    minAccuracy?: number;
    nonRepaint?: string;
    sort?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get<ApiResponse<Indicator[]>>('/indicators', { params }),

  getIndicatorBySlug: (slug: string) =>
    apiClient.get<ApiResponse<Indicator>>(`/indicators/${slug}`),

  createIndicator: (data: Partial<Indicator>) =>
    apiClient.post<ApiResponse<Indicator>>('/indicators', data),

  requestUploadUrl: (id: string, body: { fileName: string; fileSize: number; kind: 'main' | 'demo' }) =>
    apiClient.post<ApiResponse<{ uploadUrl: string; fileKey: string; expiresIn: number }>>(`/indicators/${id}/upload`, body),

  confirmUpload: (id: string, body: { fileKey: string; kind: 'main' | 'demo' }) =>
    apiClient.post<ApiResponse<Indicator>>(`/indicators/${id}/upload/confirm`, body),

  getDemoDownloadUrl: (id: string) =>
    apiClient.get<ApiResponse<{ downloadUrl: string }>>(`/indicators/${id}/demo-download`),

  updateStatus: (id: string, status: 'APPROVED' | 'REJECTED') =>
    apiClient.patch<ApiResponse<Indicator>>(`/indicators/${id}/status`, { status }),

  updateIndicator: (id: string, data: Partial<Indicator>) =>
    apiClient.patch<ApiResponse<Indicator>>(`/indicators/${id}`, data),

  deleteIndicator: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string; message: string }>>(`/indicators/${id}`),
};

export const signalsApi = {
  getSignals: (params?: {
    search?: string;
    platform?: string;
    category?: SignalCategory | string;
    riskLevel?: SignalRisk | string;
    minGrowth?: number;
    sort?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get<ApiResponse<Signal[]>>('/signals', { params }),

  getSignalBySlug: (slug: string) =>
    apiClient.get<ApiResponse<Signal>>(`/signals/${slug}`),

  createSignal: (data: Partial<Signal>) =>
    apiClient.post<ApiResponse<Signal>>('/signals', data),

  requestUploadUrl: (id: string, body: { fileName: string; fileSize: number; kind: 'main' | 'demo' }) =>
    apiClient.post<ApiResponse<{ uploadUrl: string; fileKey: string; expiresIn: number }>>(`/signals/${id}/upload`, body),

  confirmUpload: (id: string, body: { fileKey: string; kind: 'main' | 'demo' }) =>
    apiClient.post<ApiResponse<Signal>>(`/signals/${id}/upload/confirm`, body),

  getDemoDownloadUrl: (id: string) =>
    apiClient.get<ApiResponse<{ downloadUrl: string }>>(`/signals/${id}/demo-download`),

  updateStatus: (id: string, status: 'APPROVED' | 'REJECTED') =>
    apiClient.patch<ApiResponse<Signal>>(`/signals/${id}/status`, { status }),

  updateSignal: (id: string, data: Partial<Signal>) =>
    apiClient.patch<ApiResponse<Signal>>(`/signals/${id}`, data),

  deleteSignal: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string; message: string }>>(`/signals/${id}`),
};

export const ordersApi = {
  getAll: () =>
    apiClient.get<ApiResponse<Order[]>>('/orders'),

  createManualOrder: (body: {
    email: string;
    productType: ProductType;
    productId: string;
    plan: 'MONTHLY_1' | 'MONTHLY_3' | 'YEARLY_1' | 'LIFETIME';
    amount: number;
    paymentMethod?: string;
  }) => apiClient.post<ApiResponse<Order>>('/orders/manual', body),

  updateStatus: (id: string, status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED') =>
    apiClient.patch<ApiResponse<Order>>(`/orders/${id}/status`, { status }),

  delete: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string; message: string }>>(`/orders/${id}`),

  checkout: (body: {
    productType?: ProductType;
    botId?: string;
    indicatorId?: string;
    signalId?: string;
    paymentMethod: 'STRIPE' | 'VIETQR' | 'BANK_TRANSFER';
  }) => apiClient.post<ApiResponse<{ order: Order; license?: License | null }>>('/orders/checkout', body),

  getMyPurchases: () =>
    apiClient.get<ApiResponse<Order[]>>('/orders/my-purchases'),

  getDownloadUrl: (productId: string) =>
    apiClient.get<ApiResponse<{ downloadUrl: string }>>(`/orders/${productId}/download`),
};

export const licensesApi = {
  getMyLicenses: () =>
    apiClient.get<ApiResponse<License[]>>('/licenses/my-licenses'),

  resetAccount: (id: string) =>
    apiClient.patch<ApiResponse<License>>(`/licenses/${id}/reset-account`),

  verify: (body: {
    licenseKey: string;
    accountNumber: string;
    botId?: string;
    indicatorId?: string;
    signalId?: string;
  }) => apiClient.post<ApiResponse<{ valid: boolean }>>('/licenses/verify', body),
};

export const inquiriesApi = {
  create: (body: {
    fullName: string;
    phone: string;
    email?: string;
    telegram?: string;
    productType: ProductType;
    productId?: string;
    productTitle: string;
    rentalPlan?: string;
    capitalRange?: string;
    note?: string;
  }) => apiClient.post<ApiResponse<ContactInquiry>>('/inquiries', body),

  getAll: () =>
    apiClient.get<ApiResponse<ContactInquiry[]>>('/inquiries'),

  updateStatus: (id: string, status: InquiryStatus) =>
    apiClient.patch<ApiResponse<ContactInquiry>>(`/inquiries/${id}/status`, { status }),

  delete: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string; message: string }>>(`/inquiries/${id}`),
};

export const usersApi = {
  getAll: () =>
    apiClient.get<ApiResponse<User[]>>('/users'),

  getProfile: () =>
    apiClient.get<ApiResponse<User>>('/users/profile'),

  updateProfile: (body: { fullName?: string }) =>
    apiClient.patch<ApiResponse<User>>('/users/profile', body),

  delete: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string; message: string }>>(`/users/${id}`),
};

export const reviewsApi = {
  getByProduct: (productType: ProductType, productId: string) =>
    apiClient.get<
      ApiResponse<{
        reviews: Review[];
        averageRating: number | null;
        totalCount: number;
      }>
    >(`/reviews/${productType}/${productId}`),

  getMyEligibility: (productType: ProductType, productId: string) =>
    apiClient.get<
      ApiResponse<{
        canReview: boolean;
        reason: 'OK' | 'NO_LICENSE';
        myReview: Review | null;
      }>
    >(`/reviews/${productType}/${productId}/me`),

  upsert: (
    productType: ProductType,
    productId: string,
    body: { rating: number; comment: string },
  ) =>
    apiClient.put<ApiResponse<Review>>(
      `/reviews/${productType}/${productId}`,
      body,
    ),
};

export const contentApi = {
  getPosts: (
    productType: ProductType,
    productId: string,
    postType?: ProductPostType,
  ) =>
    apiClient.get<ApiResponse<ProductPost[]>>(
      `/content/posts/${productType}/${productId}`,
      { params: postType ? { postType } : undefined },
    ),

  createPost: (body: {
    productType: ProductType;
    productId: string;
    postType: ProductPostType;
    title: string;
    content: string;
    version?: string;
  }) => apiClient.post<ApiResponse<ProductPost>>('/content/posts', body),

  deletePost: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string }>>(`/content/posts/${id}`),

  getCommunityLinks: () =>
    apiClient.get<ApiResponse<CommunityLinkItem[]>>('/content/community'),

  getAllCommunityLinksAdmin: () =>
    apiClient.get<ApiResponse<CommunityLinkItem[]>>('/content/community/admin'),

  createCommunityLink: (body: {
    platform: CommunityPlatform;
    title: string;
    subtitle: string;
    url: string;
    badge?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) => apiClient.post<ApiResponse<CommunityLinkItem>>('/content/community', body),

  updateCommunityLink: (
    id: string,
    body: Partial<{
      platform: CommunityPlatform;
      title: string;
      subtitle: string;
      url: string;
      badge?: string;
      isActive: boolean;
      sortOrder: number;
    }>,
  ) =>
    apiClient.patch<ApiResponse<CommunityLinkItem>>(
      `/content/community/${id}`,
      body,
    ),

  deleteCommunityLink: (id: string) =>
    apiClient.delete<ApiResponse<{ id: string }>>(`/content/community/${id}`),
};
