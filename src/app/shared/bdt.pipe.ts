import { Pipe, PipeTransform } from '@angular/core';
import { fmtBDT } from '../core/data/catalog';
@Pipe({ name: 'bdt', standalone: true })
export class BdtPipe implements PipeTransform { transform(v: number | null | undefined) { return fmtBDT(v ?? 0); } }
