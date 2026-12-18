import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { UserRow } from '../shared/interfaces/UserRow';
import type { Sale } from '../sales/Sale';
import type { Transaction } from '../sales/Transaction';
import type { Coupon } from '../components/pages/coupons/Coupon';
import { Auth } from './auth';

@Injectable({ providedIn: 'root' })
export class PortalDataApi {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);
  private readonly base = '/api/v1/portal';
  private get options() { return { headers: this.auth.authorization() }; }

  users(): Observable<UserRow[]> { return this.http.get<UserRow[]>(`${this.base}/users`, this.options); }
  addUser(user: Pick<UserRow, 'name' | 'email' | 'handle' | 'phone'>): Observable<UserRow> {
    return this.http.post<UserRow>(`${this.base}/users`, user, this.options);
  }
  updateUser(id: number, fields: Partial<UserRow>): Observable<UserRow> {
    return this.http.patch<UserRow>(`${this.base}/users/${id}`, fields, this.options);
  }
  sales(): Observable<Sale[]> { return this.http.get<Sale[]>(`${this.base}/sales`, this.options); }
  addSale(sale: Sale): Observable<Sale> { return this.http.post<Sale>(`${this.base}/sales`, sale, this.options); }
  updateSale(sale: Sale): Observable<Sale> {
    return this.http.put<Sale>(`${this.base}/sales/${encodeURIComponent(sale.transactionId)}`, sale, this.options);
  }
  transactions(): Observable<Transaction[]> { return this.http.get<Transaction[]>(`${this.base}/transactions`, this.options); }
  coupons(): Observable<Coupon[]> { return this.http.get<Coupon[]>(`${this.base}/coupons`, this.options); }
  addCoupon(coupon: Omit<Coupon, 'id'>): Observable<Coupon> {
    return this.http.post<Coupon>(`${this.base}/coupons`, coupon, this.options);
  }
  updateCoupon(coupon: Coupon): Observable<Coupon> {
    return this.http.put<Coupon>(`${this.base}/coupons/${coupon.id}`, coupon, this.options);
  }
  deleteCoupon(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/coupons/${id}`, this.options);
  }
}
