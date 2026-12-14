import type { UserProfileData } from "../schemas/user.js";

export const API_PREFIX = "/api/v1" as const;

export const API_ROUTES = {
  health: `${API_PREFIX}/health`,
  auth: {
    register: `${API_PREFIX}/auth/register`,
    login: `${API_PREFIX}/auth/login`,
    refresh: `${API_PREFIX}/auth/refresh`,
    logout: `${API_PREFIX}/auth/logout`,
    google: `${API_PREFIX}/auth/google`,
    verifyEmail: `${API_PREFIX}/auth/verify-email`,
    resendVerification: `${API_PREFIX}/auth/resend-verification`,
    forgotPassword: `${API_PREFIX}/auth/forgot-password`,
    resetPassword: `${API_PREFIX}/auth/reset-password`,
  },
  users: {
    me: `${API_PREFIX}/users/me`,
    checkName: `${API_PREFIX}/users/checkName`,
    name: `${API_PREFIX}/users/name`,
    email: `${API_PREFIX}/users/email`,
    password: `${API_PREFIX}/users/password`,
    profile: `${API_PREFIX}/users/profile`,
    tags: `${API_PREFIX}/users/tags`,
    resultFilterPresets: `${API_PREFIX}/users/resultFilterPresets`,
    inbox: `${API_PREFIX}/users/inbox`,
    block: `${API_PREFIX}/users/block`,
    report: `${API_PREFIX}/users/report`,
    leaderboardOptOut: `${API_PREFIX}/users/leaderboardOptOut`,
    streakHourOffset: `${API_PREFIX}/users/streakHourOffset`,
    personalBests: `${API_PREFIX}/users/personalBests`,
    stats: `${API_PREFIX}/users/stats`,
    reset: `${API_PREFIX}/users/reset`,
    favoriteQuotes: `${API_PREFIX}/users/favoriteQuotes`,
  },
  configs: `${API_PREFIX}/configs`,
  presets: `${API_PREFIX}/presets`,
  results: {
    base: `${API_PREFIX}/results`,
    last: `${API_PREFIX}/results/last`,
    tags: `${API_PREFIX}/results/tags`,
  },
  leaderboards: {
    base: `${API_PREFIX}/leaderboards`,
    rank: `${API_PREFIX}/leaderboards/rank`,
  },
  quotes: {
    base: `${API_PREFIX}/quotes`,
    rate: `${API_PREFIX}/quotes/rate`,
    report: `${API_PREFIX}/quotes/report`,
  },
  connections: `${API_PREFIX}/connections`,
  apeKeys: `${API_PREFIX}/ape-keys`,
  public: {
    stats: `${API_PREFIX}/public/stats`,
    speedHistogram: `${API_PREFIX}/public/speedHistogram`,
    typingStats: `${API_PREFIX}/public/typingStats`,
    psas: `${API_PREFIX}/psas`,
  },
  admin: {
    pendingQuotes: `${API_PREFIX}/admin/quotes/pending`,
    reports: `${API_PREFIX}/admin/reports`,
    users: `${API_PREFIX}/admin/users`,
  },
} as const;

export interface AuthSessionResponse {
  accessToken: string;
  user: UserProfileData;
}

export interface RefreshTokenResponse {
  accessToken: string;
}
