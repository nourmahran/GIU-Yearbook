import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Student } from '../../models/student.model';
import { SavedService } from '../../services/saved.service';
import { StudentCard } from './student-card';

describe('StudentCard (unit)', () => {
  let fixture: ComponentFixture<StudentCard>;
  let el: HTMLElement;
  const saved = { isSaved: vi.fn(), toggle: vi.fn() };
  const maya: Student = { id: 1, name: 'Maya Hassan', faculty: 'Engineering', classYear: 2028,
    quote: 'Build things that make a difference.', photo: 'maya.jpg', featured: true };
  beforeEach(() => {
    saved.isSaved.mockReset().mockReturnValue(false);
    saved.toggle.mockReset();
    TestBed.configureTestingModule({ imports: [StudentCard], providers: [provideRouter([]), { provide: SavedService, useValue: saved }] });
  });
  async function render() {
    fixture = TestBed.createComponent(StudentCard);
    el = fixture.nativeElement;
    fixture.componentRef.setInput('student', maya);
    await fixture.whenStable();
  }
  it('shows student information and updates when the input changes', async () => {
    await render();
    expect(el.querySelector('.card__name')?.textContent).toContain('Maya Hassan');
    expect(el.querySelector('.card__meta')?.textContent).toContain('Engineering');
    fixture.componentRef.setInput('student', { ...maya, id: 2, name: 'Adam Schneider' });
    await fixture.whenStable();
    expect(el.querySelector('.card__name')?.textContent).toContain('Adam Schneider');
  });
  it('shows a filled heart when saved', async () => {
    saved.isSaved.mockReturnValue(true);
    await render();
    const heart = el.querySelector('.card__save') as HTMLButtonElement;
    expect(heart.getAttribute('aria-pressed')).toBe('true');
    expect(heart.classList).toContain('card__save--on');
  });
  it('toggles saved state without reaching the card link', async () => {
    await render();
    const cardClicked = vi.fn();
    el.querySelector('.card')!.addEventListener('click', cardClicked);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    el.querySelector('.card__save')!.dispatchEvent(click);
    await fixture.whenStable();
    expect(saved.toggle).toHaveBeenCalledWith(1);
    expect(click.defaultPrevented).toBe(true);
    expect(cardClicked).not.toHaveBeenCalled();
  });
  it('uses the existing placeholder when the portrait fails', async () => {
    await render();
    const photo = el.querySelector('.card__photo') as HTMLImageElement;
    photo.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(photo.getAttribute('src')).toBe('images/portrait-placeholder.svg');
  });
});
