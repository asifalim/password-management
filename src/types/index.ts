// Auth types
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Password types
export interface Password {
  id: string;
  userId: string;
  website: string;
  username: string;
  encryptedPassword: string;
  notes: string;
  websiteUrl: string;
  websiteIcon: string;
  folderId: string | null;
  isFavorite: boolean;
  lastUsedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePasswordData {
  website: string;
  username: string;
  password: string;
  notes?: string;
  websiteUrl?: string;
  folderId?: string | null;
}

export interface UpdatePasswordData extends Partial<CreatePasswordData> {
  id: string;
}

export interface PasswordFolder {
  id: string;
  userId: string;
  name: string;
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}