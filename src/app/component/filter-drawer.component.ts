// src/app/filter-drawer.component.ts
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatBadgeModule } from '@angular/material/badge';

export interface AdvancedFilters {
  societe: string[];      // multi
  marque: string[];       // multi
  hasMesGroupe?: boolean; // “date non vide”
  hasHorsParc?: boolean;  // “date non vide”
}

@Component({
  selector: 'app-filter-drawer',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatIconModule, MatButtonModule, MatChipsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatExpansionModule, MatBadgeModule,
  ],
  styles: [`
    .drawer {
      width: 360px; max-width: 92vw; height: 100%;
      display: flex; flex-direction: column; background: #fff;
    }
    .head {
      display:flex; align-items:center; gap:8px;
      padding: 12px; border-bottom:1px solid #e5e7eb;
    }
    .title { font-weight: 700; font-size: 15px; display:flex; align-items:center; gap:6px; }
    .spacer { flex:1; }
    .content { padding: 10px 12px; overflow: auto; flex: 1; }
    .section-title { display:flex; align-items:center; gap:8px; font-weight:700; }
    .actions { padding: 10px 12px; border-top:1px solid #e5e7eb; display:flex; gap:8px; }
    mat-form-field { width:100%; }
    .badger { margin-left: 6px; }
  `],
  template: `
    <div class="drawer">
      <div class="head">
        <div class="title">
          <mat-icon>tune</mat-icon>
          <span>Filtres</span>
          <span class="badger" *ngIf="activeCount>0" matBadge="{{activeCount}}" matBadgeColor="warn"></span>
        </div>
        <div class="spacer"></div>
        <button mat-icon-button (click)="close.emit()"><mat-icon>close</mat-icon></button>
      </div>

      <div class="content">
        <!-- Situation -->
        <mat-expansion-panel [expanded]="true">
          <mat-expansion-panel-header>
            <span class="section-title">Situation</span>
          </mat-expansion-panel-header>

          <mat-form-field appearance="outline">
            <mat-label>Société Utilisatrice</mat-label>
            <mat-select [(ngModel)]="model.societe" multiple>
              <mat-option *ngFor="let s of optionsSociete" [value]="s">{{ s }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Marque</mat-label>
            <mat-select [(ngModel)]="model.marque" multiple>
              <mat-option *ngFor="let s of optionsMarque" [value]="s">{{ s }}</mat-option>
            </mat-select>
          </mat-form-field>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
            <button mat-stroked-button (click)="model.hasMesGroupe = !model.hasMesGroupe">
              <mat-icon>{{ model.hasMesGroupe ? 'check_box' : 'check_box_outline_blank' }}</mat-icon>
              &nbsp;Avec MES Groupe
            </button>
            <button mat-stroked-button (click)="model.hasHorsParc = !model.hasHorsParc">
              <mat-icon>{{ model.hasHorsParc ? 'check_box' : 'check_box_outline_blank' }}</mat-icon>
              &nbsp;Avec Hors Parc
            </button>
          </div>
        </mat-expansion-panel>

        <!-- Localisation / Classification / Autres identifiants (placeholders extensibles) -->
        <mat-expansion-panel>
          <mat-expansion-panel-header>
            <span class="section-title">Localisation</span>
          </mat-expansion-panel-header>
          <i>À compléter plus tard si besoin</i>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header>
            <span class="section-title">Classification</span>
          </mat-expansion-panel-header>
          <i>À compléter plus tard si besoin</i>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header>
            <span class="section-title">Autres identifiants</span>
          </mat-expansion-panel-header>
          <i>À compléter plus tard si besoin</i>
        </mat-expansion-panel>
      </div>

      <div class="actions">
        <button mat-stroked-button (click)="reset()">Réinitialiser</button>
        <div class="spacer"></div>
        <button mat-button (click)="close.emit()">Fermer</button>
        <button mat-raised-button color="primary" (click)="apply()">Appliquer</button>
      </div>
    </div>
  `
})
export class FilterDrawerComponent {
  /** options dynamiques venant de l’app */
  @Input() optionsSociete: string[] = [];
  @Input() optionsMarque: string[] = [];

  /** état courant (de l’app) */
  @Input() set value(v: AdvancedFilters | null) {
    this.model = v ? JSON.parse(JSON.stringify(v)) : { societe: [], marque: [] };
  }

  /** sorties */
  @Output() applyFilters = new EventEmitter<AdvancedFilters>();
  @Output() close = new EventEmitter<void>();

  model: AdvancedFilters = { societe: [], marque: [] };

  get activeCount(): number {
    const m = this.model;
    return (m.societe?.length ? 1 : 0)
         + (m.marque?.length ? 1 : 0)
         + (m.hasMesGroupe ? 1 : 0)
         + (m.hasHorsParc ? 1 : 0);
  }

  reset() { this.model = { societe: [], marque: [] }; }
  apply() { this.applyFilters.emit(this.model); }
}
