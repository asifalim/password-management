import type { LoginCredentials, RegisterData, AuthResponse, User } from '../types';

const USERS_KEY = 'pm_users';
const TOKEN_KEY = 'authToken';
const CURRENT_USER_KEY = 'pm_current_user';

function getUsers(): (User & { password: string })[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users: (User & { password: string })[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateToken(): string {
  return crypto.randomUUID();
}

function createUser(data: RegisterData): User {
  return {
    id: crypto.randomUUID(),
    email: data.email,
    name: data.name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const authAPI = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const users = getUsers();
    const user = users.find((u) => u.email === credentials.email);

    if (!user || user.password !== credentials.password) {
      throw new Error('Invalid email or password');
    }

    const token = generateToken();
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

    return {
      token,
      user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt, updatedAt: user.updatedAt },
    };
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const users = getUsers();

    if (users.find((u) => u.email === data.email)) {
      throw new Error('Email already registered');
    }

    const newUser = createUser(data);
    users.push({ ...newUser, password: data.password });
    saveUsers(users);

    const token = generateToken();
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));

    return { token, user: newUser };
  },

  async getCurrentUser(): Promise<User> {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (!stored) throw new Error('Not authenticated');
    return JSON.parse(stored);
  },

  async logout(): Promise<void> {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  async requestPasswordReset(email: string): Promise<void> {
    const users = getUsers();
    if (!users.find((u) => u.email === email)) {
      throw new Error('Email not found');
    }
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    if (!token) throw new Error('Invalid token');
  },
};
