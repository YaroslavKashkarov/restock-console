import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';

export interface OrderItem {
  productId: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orderCountSubject = new BehaviorSubject<number>(0);
  public orderCount$ = this.orderCountSubject.asObservable();

  private orderItemsSubject = new BehaviorSubject<Map<number, number>>(new Map());
  public orderItems$ = this.orderItemsSubject.asObservable();

  constructor () {
    this.loadOrdersFromStorage();
  }

  addToOrder(productId: number, quantity: number = 1): void {
    const currentItems = this.orderItemsSubject.value;
    const currentQuantity = currentItems.get(productId) || 0;
    currentItems.set(productId, currentQuantity + quantity);

    this.orderItemsSubject.next(new Map(currentItems));
    this.updateCount();
    this.saveOrdersToStorage();
  }

  removeFromOrder(productId: number): void {
    const currentItems = this.orderItemsSubject.value;
    currentItems.delete(productId);

    this.orderItemsSubject.next(new Map(currentItems));
    this.updateCount();
    this.saveOrdersToStorage();
  }

  updateQuantity(productId: number, quantity: number): void {
    const currentItems = this.orderItemsSubject.value;
    if (quantity <= 0) {
      currentItems.delete(productId);
    } else {
      currentItems.set(productId, quantity);
    }

    this.orderItemsSubject.next(new Map(currentItems));
    this.updateCount();
    this.saveOrdersToStorage();
  }

  getOrderCount(): number {
    return this.orderCountSubject.value;
  }

  getOrderItems(): Map<number, number> {
    return this.orderItemsSubject.value;
  }

  clearOrders(): void {
    this.orderItemsSubject.next(new Map());
    this.updateCount();
    this.saveOrdersToStorage();
  }

  private updateCount(): void {
    const items = this.orderItemsSubject.value;
    let count = 0;
    items.forEach(quantity => {
      count += quantity;
    });
    this.orderCountSubject.next(count);
  }

  private saveOrdersToStorage(): void {
    const items = this.orderItemsSubject.value;
    const data = Array.from(items.entries());
    localStorage.setItem('orders', JSON.stringify(data));
  }

  private loadOrdersFromStorage(): void {
    const data = localStorage.getItem('orders');
    if (data) {
      try {
        const parsed = JSON.parse(data) as [number, number][];
        const items = new Map<number, number>(parsed);
        this.orderItemsSubject.next(items);
        this.updateCount();
      } catch (e) {
        console.error('Failed to load orders from storage', e);
      }
    }
  }
}
