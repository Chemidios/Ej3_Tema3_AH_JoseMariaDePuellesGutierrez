import { Component, OnDestroy, OnInit } from '@angular/core';
// SOLUCIÓN 1: Importa los módulos necesarios
import { CommonModule } from '@angular/common';import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
// ---
import { GpsService } from '../services/gps';
import { Subscription } from 'rxjs';
import { Position } from '@capacitor/geolocation';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true, // Esto confirma que es un componente independiente
  // SOLUCIÓN 2: Añade el array de imports al decorador
  imports: [
    IonicModule,  // Para usar <ion-card>, <ion-button>, etc.
    CommonModule, // Para usar *ngIf, | date, etc.
    FormsModule,  // Necesario para algunas directivas de formularios
  ]
  // ---
})
export class HomePage implements OnInit, OnDestroy {

  public currentLocation: Position | null = null;
  public permissionStatus: string = 'checking...';
  public isTracking = false;

  private locationSub: Subscription | undefined;
  private permissionSub: Subscription | undefined;

  // Inyectamos nuestro servicio.
  constructor(private gpsService: GpsService) {}

  ngOnInit() {
    // Nos suscribimos a los cambios en los permisos.
    this.permissionSub = this.gpsService.permissions$.subscribe(status => {
      if (status) {
        this.permissionStatus = status.location;
      }
    });

    // Nos suscribimos a los cambios de ubicación.
    this.locationSub = this.gpsService.location$.subscribe(position => {
      this.currentLocation = position;
    });
  }

  /**
   * Método para solicitar permisos si no están concedidos.
   */
  async requestPermissions() {
    await this.gpsService.requestPermissions();
  }

  /**
   * Inicia o detiene el seguimiento de la ubicación.
   */
  toggleTracking() {
    if (!this.isTracking) {
      this.gpsService.startTracking();
    } else {
      this.gpsService.stopTracking();
    }
    this.isTracking = !this.isTracking;
  }

  // Es buena práctica desuscribirse para evitar fugas de memoria.
  ngOnDestroy() {
    this.locationSub?.unsubscribe();
    this.permissionSub?.unsubscribe();
    // Asegurarnos de detener el seguimiento si el componente se destruye.
    if (this.isTracking) {
      this.gpsService.stopTracking();
    }
  }
}
