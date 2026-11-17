import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, User } from './services/auth.service';
import { App } from './app';

describe('App (unit)', () => {
  const user = signal<User | null>(null);
  const auth = { currentUser: user.asReadonly(), isLoggedIn: computed(() => user() !== null), checkSession: vi.fn() };
  beforeEach(() => {
    user.set(null); auth.checkSession.mockReset().mockReturnValue(of(null));
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([]), { provide: AuthService, useValue: auth }] });
  });
  it('renders the yearbook shell and checks the session once', async () => {
    const fixture = TestBed.createComponent(App); await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('header').textContent).toContain('German International University');
    expect(auth.checkSession).toHaveBeenCalledTimes(1);
  });
  it('handles a signed-out session and updates the login link with auth state', async () => {
    auth.checkSession.mockReturnValue(throwError(() => new Error('401')));
    const fixture = TestBed.createComponent(App); await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('header').textContent).toContain('Student login');
    user.set({ studentId: 1, name: 'Maya Hassan' }); await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('header').textContent).toContain('My Profile');
  });
});
