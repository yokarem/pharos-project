import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

type ColumnDef = { label: string; value: string; selected: boolean };

@Component({
  selector: 'app-edit-columns-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    DragDropModule,
  ],
  template: `
    <h2 mat-dialog-title class="dlg-title">
      <mat-icon>view_column</mat-icon>
      <span>Éditer les colonnes</span>
    </h2>

    <mat-dialog-content class="dlg-content">
      <div class="toolbar">
        <mat-form-field appearance="outline" class="search">
          <mat-icon matPrefix>search</mat-icon>
          <input matInput placeholder="Rechercher une colonne…" [(ngModel)]="query" />
        </mat-form-field>

        <div class="spacer"></div>

        <button mat-stroked-button (click)="toggleAll(true)">
          <mat-icon>done_all</mat-icon>&nbsp;Tout cocher
        </button>
        <button mat-stroked-button (click)="toggleAll(false)">
          <mat-icon>close</mat-icon>&nbsp;Tout décocher
        </button>
        <button mat-stroked-button color="primary" (click)="resetDefaults()">
          <mat-icon>restore</mat-icon>&nbsp;Par défaut
        </button>
      </div>

      <div cdkDropList class="list" (cdkDropListDropped)="drop($event)">
        <div
          *ngFor="let col of filtered(); let i = index"
          cdkDrag
          class="row"
          [class.locked]="isLocked(col)"
        >
          <div class="drag" cdkDragHandle>
            <mat-icon>drag_indicator</mat-icon>
          </div>

          <mat-checkbox
            [(ngModel)]="col.selected"
            [disabled]="isLocked(col)"
            class="chk"
          ></mat-checkbox>

          <div class="label">{{ col.label || 'Sélection' }}</div>

          <span class="badge" *ngIf="isLocked(col)">
            <mat-icon>lock</mat-icon>&nbsp;fixe
          </span>
        </div>
      </div>

      <div class="hint">
        Faites glisser pour réordonner. Cochez/décochez pour afficher/masquer.
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end" class="dlg-actions">
      <button mat-button (click)="onCancel()">Annuler</button>
      <button mat-raised-button color="primary" (click)="onSave()">Enregistrer</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dlg-title { display:flex; align-items:center; gap:10px; }
    .dlg-content { min-width:520px; }
    .toolbar { display:flex; align-items:center; gap:8px; margin-bottom:12px; }
    .toolbar .search { width:260px; }
    .spacer { flex:1; }

    .list { display:flex; flex-direction:column; gap:8px; max-height:52vh; overflow:auto; }
    .row {
      display:grid;
      grid-template-columns: 28px 36px 1fr auto;
      align-items:center;
      gap:8px;
      padding:10px 12px;
      border:1px solid #e5e7eb;
      border-radius:12px;
      background:#fff;
      transition: box-shadow .15s ease, transform .05s ease;
    }
    .row:hover { box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .row.locked { opacity:.75; }
    .drag { display:flex; justify-content:center; align-items:center; cursor:grab; }
    .chk { margin-left:4px; }
    .label { font-weight:600; }
    .badge {
      display:inline-flex; align-items:center; gap:4px;
      font-size:12px; color:#6b7280;
      padding:2px 8px; border:1px dashed #d1d5db; border-radius:999px;
    }

    .hint { margin-top:10px; font-size:12px; color:#6b7280; }
    .dlg-actions { padding-top:6px; }

    @media (max-width:640px){ .dlg-content{ min-width:0; } }
  `],
})
export class EditColumnsDialogComponent implements OnInit {
  allColumns: ColumnDef[] = [];
  defaults: string[] = [];
  query = '';

  constructor(
    public dialogRef: MatDialogRef<EditColumnsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { columns: {label:string; value:string}[], selected: string[] }
  ) {}

  ngOnInit(): void {
    const selected = this.data.selected ?? [];
    this.defaults = [...selected];
    this.allColumns = this.data.columns.map(c => ({
      label: c.label,
      value: c.value,
      selected: selected.includes(c.value),
    }));
  }

  isLocked = (c: ColumnDef) => c.value === 'select';

  filtered(): ColumnDef[] {
    const q = (this.query || '').toLowerCase().trim();
    if (!q) return this.allColumns;
    return this.allColumns.filter(c =>
      (c.label || '').toLowerCase().includes(q) ||
      (c.value || '').toLowerCase().includes(q)
    );
  }

  drop(event: CdkDragDrop<ColumnDef[]>) {
    const vis = this.filtered();
    const from = this.allColumns.indexOf(vis[event.previousIndex]);
    const to   = this.allColumns.indexOf(vis[event.currentIndex]);
    if (from === -1 || to === -1) return;
    moveItemInArray(this.allColumns, from, to);
  }

  toggleAll(state: boolean) {
    this.allColumns.forEach(c => { if (!this.isLocked(c)) c.selected = state; });
  }

  resetDefaults() {
    const set = new Set(this.defaults);
    this.allColumns.forEach(c => { c.selected = this.isLocked(c) ? true : set.has(c.value); });
    const order = new Map<string, number>(this.defaults.map((v, i) => [v, i]));
    this.allColumns.sort((a, b) => {
      const ia = order.has(a.value) ? order.get(a.value)! : Number.MAX_SAFE_INTEGER;
      const ib = order.has(b.value) ? order.get(b.value)! : Number.MAX_SAFE_INTEGER;
      return ia - ib;
    });
  }

  onSave() {
    const selected = this.allColumns.filter(c => c.selected).map(c => c.value);
    this.dialogRef.close(selected);
  }

  onCancel() {
    this.dialogRef.close(null);
  }
}
