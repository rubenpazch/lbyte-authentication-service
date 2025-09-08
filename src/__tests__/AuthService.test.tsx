/// <reference types="react" />
import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { AuthServiceProvider, useAuthService } from '../AuthService';

describe('AuthServiceProvider', () => {
  function TestComponent() {
    const { isAuthenticated, user, token, setAuth, clearAuth } = useAuthService();
    return (
      <div>
        <span data-testid="auth-status">{isAuthenticated ? 'Authenticated' : 'Guest'}</span>
        <span data-testid="user">{user ? user.name : 'No User'}</span>
        <span data-testid="token">{token || 'No Token'}</span>
        <button
          onClick={() =>
            setAuth({ isAuthenticated: true, user: { id: '1', name: 'Test' }, token: 'abc' })
          }
        >
          Login
        </button>
        <button onClick={clearAuth}>Logout</button>
      </div>
    );
  }

  it('provides default unauthenticated state', () => {
    render(
      <AuthServiceProvider>
        <TestComponent />
      </AuthServiceProvider>,
    );
    expect(screen.getByTestId('auth-status').textContent).toBe('Guest');
    expect(screen.getByTestId('user').textContent).toBe('No User');
    expect(screen.getByTestId('token').textContent).toBe('No Token');
  });

  it('updates state on setAuth and clearAuth', () => {
    render(
      <AuthServiceProvider>
        <TestComponent />
      </AuthServiceProvider>,
    );
    act(() => {
      fireEvent.click(screen.getByText('Login'));
    });
    expect(screen.getByTestId('auth-status').textContent).toBe('Authenticated');
    expect(screen.getByTestId('user').textContent).toBe('Test');
    expect(screen.getByTestId('token').textContent).toBe('abc');
    act(() => {
      fireEvent.click(screen.getByText('Logout'));
    });
    expect(screen.getByTestId('auth-status').textContent).toBe('Guest');
    expect(screen.getByTestId('user').textContent).toBe('No User');
    expect(screen.getByTestId('token').textContent).toBe('No Token');
  });
});
