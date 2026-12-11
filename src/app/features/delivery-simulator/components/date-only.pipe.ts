import { Pipe, PipeTransform } from '@angular/core';
import { dateOnlyToUtcDate } from '../domain/validators/scenario.validator';

@Pipe({ name: 'dateOnly', standalone: true, pure: true })
export class DateOnlyPipe implements PipeTransform {
  transform(value: string | null | undefined): Date | null {
    return value ? dateOnlyToUtcDate(value) : null;
  }
}

