import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { Student } from '../models/student.model';
import { StudentService } from './student.service';

describe('StudentService', () => {
  let service: StudentService;
  let http: HttpTestingController;
  const students: Student[] = [
    { id: 1, name: 'Maya Hassan', faculty: 'Engineering', classYear: 2028, quote: 'Build things.', photo: 'maya.jpg', featured: true },
    { id: 2, name: 'Adam Schneider', faculty: 'Informatics', classYear: 2028, quote: 'Curiosity first.', photo: 'adam.jpg', featured: false },
  ];
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(StudentService);
    http = TestBed.inject(HttpTestingController);
    vi.useFakeTimers();
  });
  afterEach(() => {
    try { http.verify(); } finally { vi.useRealTimers(); }
  });
  it('GETs students and emits the response only after the 400ms delay', async () => {
    let emitted = false;
    const result = firstValueFrom(service.getStudents()).then(value => { emitted = true; return value; });
    const req = http.expectOne('mock-api/students.json');
    expect(req.request.method).toBe('GET');
    req.flush(students);
    await vi.advanceTimersByTimeAsync(399);
    expect(emitted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toEqual(students);
  });
  it('passes the server error to the caller', async () => {
    let failure: unknown;
    service.getStudents().subscribe({ error: err => { failure = err; } });
    http.expectOne('mock-api/students.json').flush('Boom', { status: 500, statusText: 'Server Error' });
    await vi.advanceTimersByTimeAsync(400);
    expect((failure as { status: number }).status).toBe(500);
  });
});
