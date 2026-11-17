import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Observable, firstValueFrom, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, User } from '../services/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const maya: User = { studentId: 1, name: 'Maya Hassan' };
  const auth = { currentUser: signal<User | null>(null), checkSession: vi.fn() };
  function runGuard() {
    return TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }
  beforeEach(() => {
    auth.currentUser.set(null);
    auth.checkSession.mockReset();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthService, useValue: auth }] });
  });
  it('allows a signed-in user without asking the server', () => {
    auth.currentUser.set(maya);
    expect(runGuard()).toBe(true);
    expect(auth.checkSession).not.toHaveBeenCalled();
  });
  it('allows a valid cookie session after reload', async () => {
    auth.checkSession.mockReturnValue(of(maya));
    expect(await firstValueFrom(runGuard() as Observable<boolean>)).toBe(true);
    expect(auth.checkSession).toHaveBeenCalledTimes(1);
  });
  it('redirects to login when the session request fails', async () => {
    auth.checkSession.mockReturnValue(throwError(() => new Error('401')));
    const result = await firstValueFrom(runGuard() as Observable<UrlTree>);
    expect(result).toBeInstanceOf(UrlTree);
    expect(result.toString()).toBe('/login');
  });
});
