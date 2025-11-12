import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { HomePage } from './home.page';

import { HomePageRoutingModule } from './home-routing.module';


// ... otros imports

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    HomePageRoutingModule,
    HomePage // <-- ¡AQUÍ ESTÁ LA SOLUCIÓN! Se importa, no se declara.
  ],
  declarations: [] // <-- Dejas este array vacío.
})
export class HomePageModule {}

