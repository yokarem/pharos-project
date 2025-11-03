import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-add-item-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Ajouter un matériel</h2>

    <mat-dialog-content>
      <div class="form">
        <mat-form-field appearance="outline">
          <mat-label>Société</mat-label>
          <input matInput [(ngModel)]="model.societe" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>N° Parc</mat-label>
          <input matInput [(ngModel)]="model.numeroParc" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Libellé Matériel</mat-label>
          <input matInput [(ngModel)]="model.libelleMateriel" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Marque</mat-label>
          <input matInput [(ngModel)]="model.marque" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Immatriculation</mat-label>
          <input matInput [(ngModel)]="model.immatriculation" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Immatriculation MES</mat-label>
          <input matInput [(ngModel)]="model.immatriculationMes" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>MES Groupe (jj/mm/aaaa)</mat-label>
          <input matInput [(ngModel)]="model.mesGroupe" placeholder="25/02/1998" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Hors Parc (jj/mm/aaaa)</mat-label>
          <input matInput [(ngModel)]="model.horsParc" placeholder="07/05/2020" />
        </mat-form-field>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="close()">Annuler</button>
      <button mat-raised-button color="primary" (click)="save()">Enregistrer</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 8px;
    }
    @media (max-width: 640px) {
      .form { grid-template-columns: 1fr; }
    }
  `],
})
export class AddItemDialogComponent {
  model: any = {
    societe: '',
    numeroParc: '',
    libelleMateriel: '',
    marque: '',
    immatriculation: '',
    immatriculationMes: '',
    mesGroupe: '',
    horsParc: '',
  };

  constructor(
    public ref: MatDialogRef<AddItemDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  save() { this.ref.close(this.model); }
  close() { this.ref.close(); }
}
