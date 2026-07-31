import {Component, OnInit, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {RouterLink, ActivatedRoute, Router, Params} from '@angular/router';
import {Subject, debounceTime, distinctUntilChanged, takeUntil} from 'rxjs';
import {ProductService} from '../../services/product.service';
import {OrderService} from '../../services/order.service';
import {Category, ProductModel} from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: ProductModel[] = [];
  categories: Category[] = [];

  searchQuery = '';
  searchInputValue = '';
  selectedCategory = '';
  currentPage = 1;
  pageSize = 30;
  totalProducts = 0;

  loading = false;
  error = '';

  lowStockCount = 0;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();
  private lastLoadedParams: {search: string; category: string; page: number;} | null = null;

  constructor (
    private productService: ProductService,
    private orderService: OrderService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.setupSearchDebounce();
    this.loadFromQueryParams();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearchDebounce(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.searchQuery = query;
      this.currentPage = 1;
      if (query) {
        this.selectedCategory = '';
      }
      this.updateQueryParams();
    });
  }

  private loadFromQueryParams(): void {
    this.route.queryParams.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      const search = params['search'] || '';
      const category = params['category'] || '';
      const page = parseInt(params['page'] || '1', 10);

      if (
        this.lastLoadedParams &&
        search === this.lastLoadedParams.search &&
        category === this.lastLoadedParams.category &&
        page === this.lastLoadedParams.page
      ) {
        return;
      }

      this.lastLoadedParams = {search, category, page};
      this.searchQuery = search;
      this.searchInputValue = search;
      this.selectedCategory = category;
      this.currentPage = page;
      this.loadProducts();
    });
  }

  onSearchChange(query: string): void {
    this.searchSubject.next(query);
  }

  onCategoryChange(): void {
    this.currentPage = 1;
    if (this.selectedCategory) {
      this.searchQuery = '';
      this.searchInputValue = '';
    }
    this.updateQueryParams();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = '';

    const skip = (this.currentPage - 1) * this.pageSize;
    let request;

    if (this.searchQuery) {
      request = this.productService.searchProducts(this.searchQuery, this.pageSize, skip);
    } else if (this.selectedCategory) {
      request = this.productService.getProductsByCategory(this.selectedCategory, this.pageSize, skip);
    } else {
      request = this.productService.getProducts(this.pageSize, skip);
    }

    request.pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        this.products = response.products;
        this.totalProducts = response.total;
        this.calculateLowStockCount();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load products. Please try again.';
        this.loading = false;
        console.error('Error loading products:', err);
      }
    });
  }

  private loadCategories(): void {
    this.productService.getCategories().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (err) => {
        console.error('Error loading categories:', err);
      }
    });
  }

  private calculateLowStockCount(): void {
    this.lowStockCount = this.products.filter(
      p => p.availabilityStatus === 'Low Stock'
    ).length;
  }

  isLowStock(product: ProductModel): boolean {
    return product.availabilityStatus === 'Low Stock';
  }

  addToOrder(product: ProductModel, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.orderService.addToOrder(product.id, 1);
  }

  goToPage(page: number): void {
    if (page > 0 && page <= this.totalPages) {
      this.currentPage = page;
      this.updateQueryParams();
    }
  }

  get totalPages(): number {
    return Math.ceil(this.totalProducts / this.pageSize);
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPages - 1);

    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  private updateQueryParams(): void {
    const queryParams: Params = {
      search: this.searchQuery || null,
      category: this.selectedCategory || null,
      page: this.currentPage > 1 ? this.currentPage : null,
    };

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
    });
  }
}
