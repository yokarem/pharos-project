// src/app/generic-table.component.ts
import { Component, Input, Output, EventEmitter, ViewChild, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { SelectionModel } from '@angular/cdk/collections';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export type ColumnDef<T = any> = {
  key: string;       // champ de l’objet
  label?: string;    // libellé entête (export)
  sortable?: boolean;
};

@Component({
  selector: 'app-generic-table',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatCheckboxModule,
    MatIconModule,
    MatButtonModule,
  ],
  styles: [`
    /* Conteneur & table (inchangé) */
    .table-container { overflow: auto; max-height: 62vh; background-color: white; }
    .custom-table { min-width: 1000px; width: 100%; }

    /* En-têtes et cellules (inchangés) */
    .custom-table th.mat-header-cell {
      background: #568df4; color: #fff;
      font-weight: 700; font-size: 13px;
      padding: 8px 10px;
      border-right: 1px solid rgba(255,255,255,0.25);
    }
    .custom-table th.mat-header-cell:last-child { border-right: none; }

    .custom-table td.mat-cell {
      font-size: 13px; color: #111827;
      border-right: 1px solid #eef2f7;
      padding: 8px 10px;
    }
    .custom-table td.mat-cell:last-child { border-right: none; }
    .custom-table tr.mat-row:hover { background: #f9fafb; }

    .custom-header-row { background: #568df4; color: #fff; font-weight: 700; }

    /* === Personnalisation de l’icône de tri ===
       Important : ces règles doivent être dans CE composant (encapsulation) */
    /* 1) masquer la flèche SVG par défaut de MatSort */
    .custom-table th.mat-header-cell .mat-sort-header-arrow {
      display: none !important;
    }
    /* 2) réserver l’espace à droite du libellé */
    .custom-table th .mat-sort-header-content {
      position: relative;
      padding-right: 18px; /* place pour l’icône */
    }
    /* 3) icône par défaut = Material Symbols 'unfold_more' */
    .custom-table th .mat-sort-header-content::after {
      content: "unfold_more";
      font-family: "Material Symbols Outlined";
      font-size: 18px;
      line-height: 1;
      position: absolute;
      right: 2px;
      top: 50%;
      transform: translateY(-50%);
      color: #fff;           /* blanc pour le fond bleu */
      opacity: .95;
    }
    /* 4) états triés */
    .custom-table th[aria-sort="ascending"] .mat-sort-header-content::after {
      content: "arrow_upward";
    }
    .custom-table th[aria-sort="descending"] .mat-sort-header-content::after {
      content: "arrow_downward";
    }
    /* pointeur main sur les entêtes triables (déjà présent mais on garde) */
    .custom-table th .mat-sort-header-container { cursor: pointer; }

    /* Paginator visuel */
    mat-paginator { border-top: 1px solid #e5e7eb; }
  `],
  template: `
    <!-- Slot optionnel si tu veux projeter un header -->
    <ng-content select="[header]"></ng-content>

    <div class="table-container">
      <table
        mat-table
        [dataSource]="dataSource"
        matSort
        (matSortChange)="sort.emit($event)"
        class="mat-elevation-z1 custom-table">

        <!-- Colonne de sélection -->
        <ng-container *ngIf="selectable" matColumnDef="select">
          <th mat-header-cell *matHeaderCellDef>
            <mat-checkbox
              [checked]="isAllSelected()"
              [indeterminate]="selection.hasValue() && !isAllSelected()"
              (change)="masterToggle()">
            </mat-checkbox>
          </th>
          <td mat-cell *matCellDef="let row">
            <mat-checkbox
              (click)="$event.stopPropagation()"
              (change)="$event ? selection.toggle(row) : null"
              [checked]="selection.isSelected(row)">
            </mat-checkbox>
          </td>
        </ng-container>

        <!-- Colonnes dynamiques -->
        <ng-container *ngFor="let c of columns" [matColumnDef]="c.key">
          <th
            mat-header-cell
            *matHeaderCellDef
            [mat-sort-header]="c.key"
            [disabled]="c.sortable === false">
            {{ c.label || c.key }}
          </th>

          <td mat-cell *matCellDef="let row">
            {{ row?.[c.key] }}
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="internalDisplayedColumns" class="custom-header-row"></tr>
        <tr mat-row *matRowDef="let row; columns: internalDisplayedColumns" (click)="onRowClick(row)"></tr>
      </table>
    </div>

    <mat-paginator
      [pageSizeOptions]="pageSizeOptions"
      [pageSize]="pageSize"
      showFirstLastButtons
      (page)="onPage($event)">
    </mat-paginator>
  `
})
export class GenericTableComponent<T = any> implements AfterViewInit, OnChanges {
  @Input() data: T[] = [];
  @Input() columns: ColumnDef<T>[] = [];
  @Input() displayedColumns: string[] = [];
  @Input() selectable = true;

  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 50];

  @Input() sortingDataAccessor?: (item: T, property: string) => string | number;
  @Input() filterPredicate?: (data: T, filter: string) => boolean;
  @Input() filterState = '';

  @Output() sort = new EventEmitter<Sort>();
  @Output() rowClick = new EventEmitter<T>();
  @Output() selectionChange = new EventEmitter<T[]>();

  @ViewChild(MatSort) sortRef?: MatSort;
  @ViewChild(MatPaginator) paginatorRef?: MatPaginator;

  dataSource = new MatTableDataSource<T>([]);
  selection = new SelectionModel<T>(true, []);

  get internalDisplayedColumns(): string[] {
    const cols = this.displayedColumns?.length ? [...this.displayedColumns] : this.columns.map(c => c.key);
    if (this.selectable && !cols.includes('select')) return ['select', ...cols];
    return cols;
  }

  ngAfterViewInit(): void {
    if (this.sortRef) this.dataSource.sort = this.sortRef;
    if (this.paginatorRef) this.dataSource.paginator = this.paginatorRef;

    if (this.sortingDataAccessor) this.dataSource.sortingDataAccessor = this.sortingDataAccessor as any;
    if (this.filterPredicate) this.dataSource.filterPredicate = this.filterPredicate as any;

    this.dataSource.data = this.data ?? [];
    this.applyFilterState();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.dataSource.data = this.data ?? [];
      this.cleanSelection();
    }
    if (changes['filterState'] && !changes['filterState'].firstChange) {
      this.applyFilterState();
    }
    if (changes['filterPredicate'] && this.filterPredicate) {
      this.dataSource.filterPredicate = this.filterPredicate as any;
      this.applyFilterState();
    }
    if (changes['sortingDataAccessor'] && this.sortingDataAccessor) {
      this.dataSource.sortingDataAccessor = this.sortingDataAccessor as any;
    }
  }

  exportCsv(filename = `export_${new Date().toISOString().slice(0,10)}.csv`) {
    const rows = this.currentRows();
    if (!rows.length) return;

    const cols = this.internalDisplayedColumns.filter(c => c !== 'select');
    const headers = cols.map(c => this.labelFor(c));

    const csv = [
      headers.join(';'),
      ...rows.map(r => cols.map(c => `"${String((r as any)[c] ?? '').replace(/"/g, '""')}"`).join(';'))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    this.download(url, filename);
  }

  exportExcel(filename = `export_${new Date().toISOString().slice(0,10)}.xls`) {
    const cols = this.internalDisplayedColumns.filter(c => c !== 'select');
    const headers = cols.map(c => this.labelFor(c));

    const rows = this.currentRows()
      .map(r => '<tr>' + cols.map(c => `<td>${(r as any)[c] ?? ''}</td>`).join('') + '</tr>')
      .join('');

    const html = `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    this.download(url, filename);
  }

  printPdf(title = 'Export') {
    const cols = this.internalDisplayedColumns.filter(c => c !== 'select');
    const headers = cols.map(c => this.labelFor(c));
    const rows = this.currentRows()
      .map(r => `<tr>${cols.map(c => `<td style="padding:6px;border:1px solid #ddd;">${(r as any)[c] ?? ''}</td>`).join('')}</tr>`)
      .join('');

    const html = `
      <html>
        <head>
          <title>${title}</title>
          <meta charset="utf-8" />
          <style>
            body { font-family: Arial, Helvetica, sans-serif; padding: 12px; }
            table { border-collapse: collapse; width: 100%; }
            th { background:#3b82f6; color:#fff; padding:8px; border:1px solid #2f66c7; text-align:left; }
            td { padding:6px; border:1px solid #ddd; }
          </style>
        </head>
        <body>
          <h3>${title}</h3>
          <table>
            <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <script>window.print(); setTimeout(() => window.close(), 300);<\/script>
        </body>
      </html>`;
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); }
  }

  onRowClick(row: T) {
    if (this.selectable) this.selection.toggle(row);
    this.selectionChange.emit(this.selection.selected);
    this.rowClick.emit(row);
  }
  onPage(_e: PageEvent) {}

  private visibleRows(): T[] {
    const data = this.dataSource.filteredData;
    const p = this.paginatorRef;
    if (!p) return data;
    const start = p.pageIndex * p.pageSize;
    const end = start + p.pageSize;
    return data.slice(start, end);
  }
  isAllSelected() {
    const rows = this.visibleRows();
    return rows.length > 0 && rows.every(r => this.selection.isSelected(r));
  }
  masterToggle() {
    const rows = this.visibleRows();
    if (this.isAllSelected()) rows.forEach(r => this.selection.deselect(r));
    else rows.forEach(r => this.selection.select(r));
    this.selectionChange.emit(this.selection.selected);
  }
  private cleanSelection() {
    const set = new Set(this.dataSource.data);
    this.selection.selected.filter(s => !set.has(s)).forEach(s => this.selection.deselect(s));
  }
  private applyFilterState() {
    this.dataSource.filter = this.filterPredicate ? (this.filterState ?? '') : '';
    this.paginatorRef?.firstPage();
  }
  private labelFor(key: string): string {
    return this.columns.find(c => c.key === key)?.label || key;
  }
  private currentRows(): T[] {
    return this.dataSource.filteredData?.length ? this.dataSource.filteredData : this.dataSource.data;
  }
  private download(url: string, filename: string) {
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }
}
