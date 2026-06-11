

export const USER_ENDPOINTS = {
  me: "/users/me",
  settings: "/users/me/settings",
  updateProfile: "/users/me",
  updatePassword: "/users/me/password",
  list: "/users",
  byId: (id: string) => `/users/${id}`
} as const;

export const HEALTH_ENDPOINTS = {
  status: "/health",
  ready: "/health/ready",
  live: "/health/live"
} as const;

export const AUTH = {
  ACCESS_TOKEN_TTL: "5m",
  REFRESH_TOKEN_TTL: "5d",

  ACCESS_TOKEN_TTL_SECONDS: 60,
  REFRESH_TOKEN_TTL_SECONDS: 24 * 60 * 60,
  SESSION_TOKEN_TTL_SECONDS: 24 * 60 * 60
} as const;

export const PANEL_FAQ_CATEGORIES = [
  {
    id: 1,
    title: "Getting Started",
    count: 5,
    color: "text-blue-600 dark:text-blue-500"
  },
  {
    id: 2,
    title: "Account & Billing",
    count: 8,
    color: "text-green-600 dark:text-green-500"
  },
  {
    id: 3,
    title: "API & Integration",
    count: 12,
    color: "text-purple-600 dark:text-purple-500"
  },
  {
    id: 4,
    title: "Security",
    count: 6,
    color: "text-red-600 dark:text-red-500"
  }
] as const;

export const PANEL_FAQS = [
  {
    id: 1,
    category: "Getting Started",
    question: "How do I create my first project?",
    answer:
      "To create your first project, navigate to the Projects section and click the 'New Project' button. Fill in the project details and click 'Create'."
  },
  {
    id: 2,
    category: "Account & Billing",
    question: "How do I update my payment method?",
    answer:
      "Go to Settings > Billing and click on 'Update Payment Method'. You can add a new card or update your existing one."
  },
  {
    id: 3,
    category: "API & Integration",
    question: "How do I generate an API key?",
    answer:
      "Navigate to Settings > API Keys and click 'Generate New Key'. Make sure to copy and store it securely as it won't be shown again."
  },
  {
    id: 4,
    category: "Security",
    question: "How do I enable two-factor authentication?",
    answer:
      "Go to Security settings and click 'Enable 2FA'. Follow the instructions to set up your authenticator app."
  }
] as const;

export const PANEL_QUICK_LINKS = [
  {
    title: "Documentation",
    description: "Comprehensive guides and API reference",
    href: "/docs"
  },
  {
    title: "Video Tutorials",
    description: "Step-by-step video guides",
    href: "#"
  },
  {
    title: "Community Forum",
    description: "Get help from the community",
    href: "#"
  },
  {
    title: "Contact Support",
    description: "Reach out to our support team",
    href: "#"
  }
] as const;
