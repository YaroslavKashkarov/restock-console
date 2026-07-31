import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Category, ProductModel, ProductsResponse} from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'https://dummyjson.com';

  constructor (private http: HttpClient) {}

  getProducts(limit: number = 30, skip: number = 0): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(
      `${this.apiUrl}/products?limit=${limit}&skip=${skip}`
    );
  }

  searchProducts(query: string, limit: number = 30, skip: number = 0): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(
      `${this.apiUrl}/products/search?q=${query}&limit=${limit}&skip=${skip}`
    );
  }

  getProduct(id: number): Observable<ProductModel> {
    return this.http.get<ProductModel>(`${this.apiUrl}/products/${id}`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/products/categories`);
  }

  getProductsByCategory(slug: string, limit: number = 30, skip: number = 0): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(
      `${this.apiUrl}/products/category/${encodeURIComponent(slug)}?limit=${limit}&skip=${skip}`
    );
  }
}
