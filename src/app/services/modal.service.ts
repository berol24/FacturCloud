import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ModalOptions {
  type?: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  showClose?: boolean;
  showConfirm?: boolean;
  showCancel?: boolean;
  confirmText?: string;
  cancelText?: string;
  closeOnOverlay?: boolean;
}

export interface ModalState {
  isOpen: boolean;
  options: ModalOptions | null;
}

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private modalSubject = new Subject<ModalState>();
  public modal$ = this.modalSubject.asObservable();

  show(options: ModalOptions) {
    this.modalSubject.next({
      isOpen: true,
      options
    });
  }

  hide() {
    this.modalSubject.next({
      isOpen: false,
      options: null
    });
  }

  success(title: string, message: string) {
    this.show({
      type: 'success',
      title,
      message,
      showCancel: false
    });
  }

  error(title: string, message: string) {
    this.show({
      type: 'error',
      title,
      message,
      showCancel: false
    });
  }

  warning(title: string, message: string) {
    this.show({
      type: 'warning',
      title,
      message
    });
  }

  info(title: string, message: string) {
    this.show({
      type: 'info',
      title,
      message,
      showCancel: false
    });
  }
}

