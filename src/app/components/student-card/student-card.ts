/*
 * FILE: student-card.ts
 * WHAT: Defines the reusable student card component and receives a Student as input.
 * WHY: Keeps the student card logic separate so each student can be displayed consistently.
 */

import { Component, inject, input } from '@angular/core';
import { Student } from '../../models/student.model';
import { SavedService } from '../../services/saved.service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-student-card',
  styleUrl: './student-card.css',
  templateUrl: './student-card.html',
})
export class StudentCard {
  protected readonly saved = inject(SavedService);

  readonly student = input.required<Student>();

  protected toggleSaved(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.saved.toggle(this.student().id);
  }

  // Replaces a broken student photo with the placeholder image.
  protected useFallback(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'images/portrait-placeholder.svg';
  }
}