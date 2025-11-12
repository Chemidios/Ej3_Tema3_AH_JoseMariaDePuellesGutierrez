import { Injectable, NgZone } from '@angular/core';
import { Geolocation, PermissionStatus, Position } from '@capacitor/geolocation';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GpsService {

  // BehaviorSubject para almacenar y emitir la ubicación actual.
  // Permite a los componentes obtener el último valor al suscribirse.
  private locationSubject = new BehaviorSubject<Position | null>(null);
  public location$: Observable<Position | null> = this.locationSubject.asObservable();

  // BehaviorSubject para el estado de los permisos.
  private permissionsSubject = new BehaviorSubject<PermissionStatus | null>(null);
  public permissions$: Observable<PermissionStatus | null> = this.permissionsSubject.asObservable();

  private watchId: string | null = null;

  constructor(private ngZone: NgZone) {
    // Comprobamos los permisos en cuanto se inicia el servicio.
    this.checkPermissions();
  }

  /**
   * Comprueba el estado actual de los permisos de geolocalización.
   */
  async checkPermissions(): Promise<void> {
    try {
      const permissions = await Geolocation.checkPermissions();
      this.permissionsSubject.next(permissions);
    } catch (error) {
      console.error('Error al comprobar permisos:', error);
    }
  }

  /**
   * Solicita los permisos de geolocalización al usuario.
   */
  async requestPermissions(): Promise<void> {
    try {
      const permissions = await Geolocation.requestPermissions();
      this.permissionsSubject.next(permissions);
    } catch (error) {
      console.error('Error al solicitar permisos:', error);
    }
  }

  /**
   * Inicia el seguimiento continuo de la ubicación.
   */
  async startTracking(): Promise<void> {
    // Si ya estamos siguiendo, no hacemos nada.
    if (this.watchId) {
      return;
    }

    // Opciones para el seguimiento: alta precisión y filtrar actualizaciones si no hay movimiento.
    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    try {
      // `watchPosition` devuelve un ID para poder detenerlo más tarde.
      this.watchId = await Geolocation.watchPosition(options, (position, err) => {
        // Usamos NgZone para asegurar que las actualizaciones se reflejen en la UI de Angular.
        this.ngZone.run(() => {
          if (err) {
            console.error('Error en watchPosition:', err);
            this.locationSubject.next(null);
            return;
          }
          console.log('Nueva ubicación recibida:', position);
          this.locationSubject.next(position);
        });
      });
    } catch (error) {
      console.error('No se pudo iniciar el seguimiento de ubicación:', error);
    }
  }

  /**
   * Detiene el seguimiento de la ubicación.
   */
  stopTracking(): void {
    if (this.watchId) {
      Geolocation.clearWatch({ id: this.watchId });
      this.watchId = null; // Marcamos que ya no estamos siguiendo.
      this.locationSubject.next(null); // Opcional: limpiar la última ubicación.
      console.log('Seguimiento de ubicación detenido.');
    }
  }
}
