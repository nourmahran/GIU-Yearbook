import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';
import { SavedService } from '../../services/saved.service';
import { StudentsPage } from './students-page';

describe('StudentsPage (unit)', () => {
  let fixture: ComponentFixture<StudentsPage>;
  const students = { getStudents: vi.fn() };
  const saved = { isSaved: vi.fn(), toggle: vi.fn() };
  const maya: Student = { id: 1, name: 'Maya Hassan', faculty: 'Engineering', classYear: 2028, quote: 'Build things.', photo: 'maya.jpg', featured: true };
  beforeEach(() => {
    students.getStudents.mockReset().mockReturnValue(of([maya]));
    saved.isSaved.mockReset().mockReturnValue(false); saved.toggle.mockReset();
    TestBed.configureTestingModule({ imports: [StudentsPage], providers: [
      provideRouter([]), { provide: StudentService, useValue: students }, { provide: SavedService, useValue: saved },
    ] });
  });
  it('renders the fake student list without a real HTTP request', async () => {
    fixture = TestBed.createComponent(StudentsPage); await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.card__name').textContent).toContain('Maya Hassan');
    expect(students.getStudents).toHaveBeenCalledTimes(1);
  });
  it('shows a load error when the service fails', async () => {
    students.getStudents.mockReturnValue(throwError(() => new Error('offline')));
    fixture = TestBed.createComponent(StudentsPage); await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('We could not load the students. Please try again.');
  });
});
