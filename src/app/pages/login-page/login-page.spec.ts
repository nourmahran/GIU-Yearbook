import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, User } from '../../services/auth.service';
import { LoginPage } from './login-page';

describe('LoginPage (unit)', () => {
  let fixture: ComponentFixture<LoginPage>;
  let el: HTMLElement;
  const auth = { login: vi.fn() };
  beforeEach(async () => {
    auth.login.mockReset();
    TestBed.configureTestingModule({ imports: [LoginPage], providers: [provideRouter([]), { provide: AuthService, useValue: auth }] });
    fixture = TestBed.createComponent(LoginPage); el = fixture.nativeElement;
    await fixture.whenStable();
  });
  function type(selector: string, value: string) {
    const input = el.querySelector(selector) as HTMLInputElement;
    input.value = value; input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function submit() { el.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
  it('shows required errors without sending an invalid login', async () => {
    submit(); await fixture.whenStable();
    expect(el.querySelector('#email-error')?.textContent).toContain('Enter your university email.');
    expect(el.querySelector('#password-error')?.textContent).toContain('Enter your password.');
    expect(auth.login).not.toHaveBeenCalled();
  });
  it('disables submit during the request and shows server errors', async () => {
    const response = new Subject<User>(); auth.login.mockReturnValue(response);
    type('#email', 'mock.user@student.giu-uni.de'); type('#password', 'password123');
    await fixture.whenStable(); submit(); await fixture.whenStable();
    expect(auth.login).toHaveBeenCalledWith({ email: 'mock.user@student.giu-uni.de', password: 'password123', remember: false });
    expect((el.querySelector('[type="submit"]') as HTMLButtonElement).disabled).toBe(true);
    response.error({ error: { message: 'Wrong username or password' } }); await fixture.whenStable();
    expect(el.textContent).toContain('Wrong username or password');
    expect((el.querySelector('[type="submit"]') as HTMLButtonElement).disabled).toBe(false);
  });
});
