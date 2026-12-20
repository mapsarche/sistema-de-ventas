import { NgModule } from '@angular/core';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

@NgModule({
  imports: [
    TableModule,
    DialogModule,
    FileUploadModule,
    ButtonModule,
    InputTextModule,
  ],
  exports: [
    TableModule,
    DialogModule,
    FileUploadModule,
    ButtonModule,
    InputTextModule,
  ],
})
export class PrimengModule {}
