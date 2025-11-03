import { Component, ViewChild, AfterViewInit, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { SelectionModel } from '@angular/cdk/collections';
import { FormsModule } from '@angular/forms';

import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSidenavModule } from '@angular/material/sidenav';

import { EditColumnsDialogComponent } from './edit-columns-dialog.component';
import { AddItemDialogComponent } from './add-item-dialog.component';
import { FilterDrawerComponent, AdvancedFilters } from './filter-drawer.component';
import { GenericTableComponent, ColumnDef } from './generic-table.component';

export interface Materiel {
  societe: string;
  numeroParc: string;
  libelleMateriel: string;
  marque: string;
  immatriculation: string;
  immatriculationMes: string;
  mesGroupe: string;  // dd/MM/yyyy
  horsParc: string;   // dd/MM/yyyy
}

const STORAGE_KEY = 'materiels_displayed_columns_v1';
const ALL_COLUMNS: { label: string; value: string }[] = [
  { label: '', value: 'select' },
  { label: 'Société Utilisatrice', value: 'societe' },
  { label: 'N° Parc', value: 'numeroParc' },
  { label: 'Libellé Matériel', value: 'libelleMateriel' },
  { label: 'Marque', value: 'marque' },
  { label: 'Immatriculation', value: 'immatriculation' },
  { label: 'Immatriculation MES', value: 'immatriculationMes' },
  { label: 'MES Groupe', value: 'mesGroupe' },
  { label: 'Hors Parc', value: 'horsParc' },
];

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  imports: [
    CommonModule,
    FormsModule,
    MatCheckboxModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatMenuModule,
    MatBadgeModule,
    MatDialogModule,
    MatSidenavModule,
    FilterDrawerComponent,
    GenericTableComponent,
  ],
})
export class AppComponent implements OnInit, AfterViewInit {
  private dialog = inject(MatDialog);

  filterValue = '';
  onlyMyValues = false;
  notificationsCount = 0;
  notifications: string[] = [];

  selection = new SelectionModel<Materiel>(true, []);

  displayedColumns: string[] =
    JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    ?? ['select','societe','numeroParc','libelleMateriel','marque','immatriculation','immatriculationMes','mesGroupe','horsParc'];

  dataSource = new MatTableDataSource<Materiel>(ELEMENT_DATA);

  columns: ColumnDef<Materiel>[] = [
    { key: 'societe',            label: 'Société Utilisatrice', sortable: true },
    { key: 'numeroParc',         label: 'N° Parc',              sortable: true },
    { key: 'libelleMateriel',    label: 'Libellé Matériel',     sortable: true },
    { key: 'marque',             label: 'Marque',               sortable: true },
    { key: 'immatriculation',    label: 'Immatriculation',      sortable: true },
    { key: 'immatriculationMes', label: 'Immatriculation MES',  sortable: true },
    { key: 'mesGroupe',          label: 'MES Groupe',           sortable: true },
    { key: 'horsParc',           label: 'Hors Parc',            sortable: true },
  ];

  @ViewChild('gt') gt!: GenericTableComponent<Materiel>;

  isFilterOpen = false;
  filters: AdvancedFilters = { societe: [], marque: [] };

  get optionsSociete(): string[] {
    return [...new Set(this.dataSource.data.map(d => d.societe).filter(Boolean))].sort();
  }
  get optionsMarque(): string[] {
    return [...new Set(this.dataSource.data.map(d => d.marque).filter(Boolean))].sort();
  }

  // >>>> IMPORTANT : initialise le filterPredicate et le state dès le départ
  ngOnInit(): void {
    this.applyFilter();
  }

  openFilters() { this.isFilterOpen = true; }
  onApplyFilters(f: AdvancedFilters) {
    this.filters = f;
    this.isFilterOpen = false;
    this.applyFilter();
  }

  get filterPayload(): string {
    return JSON.stringify({
      text: this.filterValue ?? '',
      onlyMyValues: this.onlyMyValues,
      adv: this.filters,
    });
  }

  private _sort?: MatSort;
  private _paginator?: MatPaginator;

  @ViewChild(MatSort)
  set sort(v: MatSort | undefined) {
    this._sort = v;
    if (v) {
      this.dataSource.sort = v;
      v.sortChange.subscribe(() => this._paginator?.firstPage());
    }
  }

  @ViewChild(MatPaginator)
  set paginator(v: MatPaginator | undefined) {
    this._paginator = v;
    if (v) this.dataSource.paginator = v;
  }

  ngAfterViewInit() {
    this.dataSource.sortingDataAccessor = (item: Materiel, property: string) => {
      const raw = (item as any)?.[property];
      if (raw === null || raw === undefined) return '';
      const value = String(raw).trim();

      const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
      if (m) {
        const d = +m[1], mo = +m[2] - 1, y = +m[3];
        return new Date(y, mo, d).getTime();
      }

      const num = Number(value.replace(/\s/g, ''));
      if (!Number.isNaN(num) && value !== '') return num;

      return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
    };
  }

  applyFilter() {
    this.dataSource.filterPredicate = (data: Materiel, raw: string) => {
      let state: { text: string; onlyMyValues: boolean; adv: AdvancedFilters };
      try {
        state = JSON.parse(raw || '{}');
      } catch {
        state = { text: '', onlyMyValues: false, adv: { societe: [], marque: [] } as AdvancedFilters };
      }

      const norm = (s: any) => String(s ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '');

      if (state.onlyMyValues) {
        if (!norm(data.societe).includes('guintoli')) return false;
      }

      const adv = state.adv || {} as AdvancedFilters;
      if (adv.societe?.length && !adv.societe.includes(data.societe)) return false;
      if (adv.marque?.length  && !adv.marque.includes(data.marque))   return false;
      if (adv.hasMesGroupe && !data.mesGroupe) return false;
      if (adv.hasHorsParc && !data.horsParc)   return false;

      const text = norm(state.text ?? '');
      if (!text) return true;

      const haystack = norm([
        data.societe,
        data.numeroParc,
        data.libelleMateriel,
        data.marque,
        data.immatriculation,
        data.immatriculationMes,
        data.mesGroupe,
        data.horsParc,
      ].filter(Boolean).join(' '));

      return haystack.includes(text);
    };

    const payload = JSON.stringify({
      text: this.filterValue ?? '',
      onlyMyValues: this.onlyMyValues,
      adv: this.filters,
    });

    this.dataSource.filter = payload;
    this._paginator?.firstPage();
  }

  onSortChange(ev: Sort) {
    console.log('matSortChange', ev);
  }

  openNotification(n: string) {
    console.log('Notification ouverte:', n);
  }

  exportCsv() {
    this.gt?.exportCsv(`materiels_${new Date().toISOString().slice(0,10)}.csv`);
  }
  exportExcel() {
    this.gt?.exportExcel(`materiels_${new Date().toISOString().slice(0,10)}.xls`);
  }
  printPdf() {
    this.gt?.printPdf('Liste du matériel');
  }

  openEditColumnsDialog() {
    const ref = this.dialog.open(EditColumnsDialogComponent, {
      width: '580px',
      data: { columns: ALL_COLUMNS, selected: this.displayedColumns }
    });

    ref.afterClosed().subscribe((result: string[] | null) => {
      if (!result) return;
      this.displayedColumns = result.length ? result : this.displayedColumns;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.displayedColumns));
    });
  }

  onSelectionChange(selected: Materiel[]) {
    this.selection.clear();
    if (selected?.length) {
      this.selection.select(...selected);
    }
  }

  openAddDialog() {
    const ref = this.dialog.open(AddItemDialogComponent, { width: '520px', data: {} });
    ref.afterClosed().subscribe((result: Materiel | undefined) => {
      if (!result) return;
      this.dataSource.data = [result, ...this.dataSource.data];
      this.applyFilter();
    });
  }
}

const HEADER_LABELS: Record<string, string> = {
  societe: 'Société Utilisatrice',
  numeroParc: 'N° Parc',
  libelleMateriel: 'Libellé Matériel',
  marque: 'Marque',
  immatriculation: 'Immatriculation',
  immatriculationMes: 'Immatriculation MES',
  mesGroupe: 'MES Groupe',
  horsParc: 'Hors Parc',
};

const ELEMENT_DATA: Materiel[] = [
  {
    societe: 'GUINTOLI SAS (#020)',
    numeroParc: '0200505',
    libelleMateriel: 'GRADER CAT 12G',
    marque: 'CATERPILLAR (#CAT)',
    immatriculation: 'BL433VV',
    immatriculationMes: '61M13092',
    mesGroupe: '25/02/1998',
    horsParc: '07/05/2020',
  },
  {
    societe: 'SOGEA (#021)',
    numeroParc: '0210606',
    libelleMateriel: 'PELLE HYDRAULIQUE',
    marque: 'KOMATSU',
    immatriculation: 'AB123CD',
    immatriculationMes: '62M45678',
    mesGroupe: '01/03/2002',
    horsParc: '15/06/2021',
  },
  {
    societe: 'VINCI',
    numeroParc: '0300707',
    libelleMateriel: 'CAMION BENNE',
    marque: 'RENAULT',
    immatriculation: 'XY987ZT',
    immatriculationMes: '63M99999',
    mesGroupe: '10/10/2010',
    horsParc: '10/10/2022',
  },
];
