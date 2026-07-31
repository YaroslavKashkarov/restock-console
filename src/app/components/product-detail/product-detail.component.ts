import {Component, OnInit, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {Subject, takeUntil} from 'rxjs';
import {ProductService} from '../../services/product.service.js';
import {OrderService} from '../../services/order.service.service';
import {ProductModel, Review} from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  product: ProductModel | null = null;
  loading = false;
  error = '';

  selectedImageIndex = 0;
  sortNewestFirst = true;

  private destroy$ = new Subject<void>();

  constructor (
    private productService: ProductService,
    private orderService: OrderService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      const id = Number(params['id']);
      if (id) {
        this.loadProduct(id);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadProduct(id: number): void {
    this.loading = true;
    this.error = '';

    this.productService.getProduct(id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (product) => {
        this.product = product;
        this.calculateAverageRating();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load product details. Please try again.';
        this.loading = false;
        console.error('Error loading product:', err);
      }
    });
  }

  private calculateAverageRating(): void {
    if (this.product && this.product.reviews && this.product.reviews.length > 0) {
      const sum = this.product.reviews.reduce((acc, review) => acc + review.rating, 0);
      this.product.rating = Math.round((sum / this.product.reviews.length) * 10) / 10;
    } else {
      this.product!.rating = 0;
    }
  }

  get sortedReviews(): Review[] {
    if (!this.product || !this.product.reviews) {
      return [];
    }

    const reviews = [...this.product.reviews];

    if (this.sortNewestFirst) {
      reviews.reverse();
    }

    return reviews;
  }

  toggleSortOrder(): void {
    this.sortNewestFirst = !this.sortNewestFirst;
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  addToOrder(): void {
    if (this.product) {
      this.orderService.addToOrder(this.product.id, 1);
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  isLowStock(): boolean {
    return this.product?.availabilityStatus === 'Low Stock';
  }

  getRatingStars(rating: number): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }
}
