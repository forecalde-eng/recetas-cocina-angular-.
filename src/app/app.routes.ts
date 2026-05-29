import { Routes } from '@angular/router';
import { ListaRecetasComponent } from './views/lista-recetas/lista-recetas.component';
import { FormRecetaComponent } from './views/form-receta/form-receta.component';
import { DetalleRecetaComponent } from './views/detalle-receta/detalle-receta.component';

export const routes: Routes = [
  { path: 'inicio', component: ListaRecetasComponent },
  { path: 'favoritos', component: ListaRecetasComponent },
  { path: 'agregar', component: FormRecetaComponent },
  { path: 'receta/:id', component: DetalleRecetaComponent },
  { path: 'editar/:id', component: FormRecetaComponent },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
