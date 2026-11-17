import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Student } from '../../models/student.model';
import { AuthService, User } from '../../services/auth.service';
import { StoryDraftService } from '../../services/story-draft.service';
import { StudentService } from '../../services/student.service';
import { ProfilePage } from './profile-page';

describe('ProfilePage (unit)', () => {
  let fixture: ComponentFixture<ProfilePage>;
  let el: HTMLElement;
  const maya: Student = { id: 1, name: 'Maya Hassan', faculty: 'Engineering', classYear: 2028,
    quote: 'Build things that make a difference.', photo: 'maya.jpg', featured: true };
  const auth = { currentUser: signal<User | null>(null), logout: vi.fn() };
  const students = { getStudents: vi.fn() };
  const drafts = { load: vi.fn(), save: vi.fn(), clear: vi.fn(), loadPublished: vi.fn(), publish: vi.fn() };
  const time = '2026-11-12T14:32:05.000Z';
  beforeEach(() => {
    auth.currentUser.set({ studentId: 1, name: 'Maya Hassan' });
    auth.logout.mockReset().mockReturnValue(of(undefined));
    students.getStudents.mockReset().mockReturnValue(of([maya]));
    drafts.load.mockReset().mockReturnValue(null);
    drafts.save.mockReset().mockReturnValue(time);
    drafts.clear.mockReset();
    drafts.loadPublished.mockReset().mockReturnValue(null);
    drafts.publish.mockReset().mockReturnValue(true);
    TestBed.configureTestingModule({ imports: [ProfilePage], providers: [
      provideRouter([]), { provide: AuthService, useValue: auth },
      { provide: StudentService, useValue: students }, { provide: StoryDraftService, useValue: drafts },
    ] });
  });
  afterEach(() => vi.restoreAllMocks());
  async function render() {
    fixture = TestBed.createComponent(ProfilePage);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }
  function type(selector: string, text: string) {
    const input = el.querySelector(selector) as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function button(text: string) {
    return Array.from(el.querySelectorAll('button')).find(b => b.textContent?.trim() === text)!;
  }
  function status() { return el.querySelector('.save-row__status')?.textContent; }
  it('loads the signed-in student and directory quote without unsaved changes', async () => {
    await render();
    expect((el.querySelector('#quote') as HTMLInputElement).value).toBe(maya.quote);
    expect(status()).toContain('Your profile is ready to edit.');
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });
  it('restores the draft instead of overwriting it with the directory quote', async () => {
    drafts.load.mockReturnValue({ savedAt: time, values: { quote: 'My draft quote', story: '', moment: '', next: '', consent: false } });
    await render();
    expect((el.querySelector('#quote') as HTMLInputElement).value).toBe('My draft quote');
    expect(status()).toContain('Draft saved at');
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });
  it('tracks typing and saves the actual input through the draft service', async () => {
    await render(); type('#quote', 'A new quote'); await fixture.whenStable();
    expect(status()).toContain('unsaved changes');
    expect(el.querySelector('.mini__quote')?.textContent).toContain('A new quote');
    button('Save draft').click(); await fixture.whenStable();
    expect(drafts.save).toHaveBeenCalledWith('1', expect.objectContaining({ quote: 'A new quote' }));
    expect(status()).toContain('Draft saved at');
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });
  it('reports storage failure and keeps edits unsaved when save returns null', async () => {
    drafts.save.mockReturnValue(null);
    await render(); type('#quote', 'Keep these edits'); await fixture.whenStable();
    button('Save draft').click(); await fixture.whenStable();
    expect(status()).toContain('Something went wrong. Please try again.');
    expect(status()).not.toContain('Draft saved');
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });
  it('allows an incomplete draft with empty quote and no consent', async () => {
    await render(); type('#quote', ''); await fixture.whenStable();
    button('Save draft').click(); await fixture.whenStable();
    expect(drafts.save).toHaveBeenCalledWith('1', expect.objectContaining({ quote: '', consent: false }));
    expect(status()).toContain('Draft saved at');
  });
  it('does not publish invalid fields or missing consent', async () => {
    await render(); type('#quote', ''); await fixture.whenStable();
    button('Publish profile').click(); await fixture.whenStable();
    expect(el.textContent).toContain('Please complete the required fields before publishing.');
    type('#quote', 'Valid quote'); await fixture.whenStable();
    button('Publish profile').click(); await fixture.whenStable();
    expect(el.textContent).toContain('You must agree to share your profile before publishing.');
    expect(drafts.publish).not.toHaveBeenCalled();
  });
  it('publishes valid values through the service and resets unsaved state', async () => {
    await render(); type('#quote', 'Ready to publish');
    (el.querySelector('[formControlName="consent"]') as HTMLInputElement).click();
    await fixture.whenStable(); button('Publish profile').click(); await fixture.whenStable();
    expect(drafts.publish).toHaveBeenCalledWith('1', expect.objectContaining({ quote: 'Ready to publish', consent: true }));
    expect(status()).toContain('Profile published locally.');
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });
  it('keeps unsaved edits when sign-out confirmation is canceled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await render(); type('#quote', 'Unsaved'); await fixture.whenStable();
    button('Sign out of your account ↗').click(); await fixture.whenStable();
    expect(auth.logout).not.toHaveBeenCalled();
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });
});
