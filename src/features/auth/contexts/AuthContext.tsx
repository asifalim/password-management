import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AuthState, User, LoginCredentials, RegisterData } from '../../../types';
import { authAPI } from '../../../api/auth';
import { useToast } from '../../../shared/components/Toast';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

function authReducer(state: AuthState, action: any): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    case 'AUTH_LOGOUT':
      return initialState;
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const { showToast } = useToast();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          const user = await authAPI.getCurrentUser();
          dispatch({ type: 'AUTH_SUCCESS', payload: user });
        }
      } catch {
        localStorage.removeItem('authToken');
        dispatch({ type: 'AUTH_FAILURE', payload: 'Session expired' });
      }
    };

    loadUser();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const response = await authAPI.login(credentials);
      localStorage.setItem('authToken', response.token);
      dispatch({ type: 'AUTH_SUCCESS', payload: response.user });
      showToast('Logged in successfully', 'success');
    } catch (error: any) {
      const message = error?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: message });
      showToast(message, 'error');
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const response = await authAPI.register(data);
      localStorage.setItem('authToken', response.token);
      dispatch({ type: 'AUTH_SUCCESS', payload: response.user });
      showToast('Account created successfully', 'success');
    } catch (error: any) {
      const message = error?.message || 'Registration failed';
      dispatch({ type: 'AUTH_FAILURE', payload: message });
      showToast(message, 'error');
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    dispatch({ type: 'AUTH_LOGOUT' });
    showToast('Logged out', 'info');
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
