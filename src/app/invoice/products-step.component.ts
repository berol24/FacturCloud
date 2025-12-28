import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InvoiceService } from './invoice.service';

@Component({
  selector: 'products-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-container">
      <div class="step-header">
        <h2>Produits et services</h2>
        <p class="step-description">Ajoutez les produits ou services à facturer</p>
      </div>

      <form [formGroup]="form" class="products-form">
        <div formArrayName="products" class="products-list">
          <div
            *ngFor="let productGroup of products.controls; let i = index"
            [formGroupName]="i"
            class="product-item"
          >
            <div class="product-header">
              <span class="product-number">{{ i + 1 }}</span>
              <button
                type="button"
                class="btn-remove"
                (click)="remove(i)"
                [disabled]="products.length === 1"
                title="Supprimer ce produit"
              >
                ×
              </button>
            </div>

            <div class="product-fields">
              <div class="form-group full-width">
                <label>Désignation <span class="required">*</span></label>
                <input
                  formControlName="description"
                  placeholder="Ex: Développement web, Consultation..."
                  [class.error]="productGroup.get('description')?.invalid && productGroup.get('description')?.touched"
                />
                <span
                  class="error-message"
                  *ngIf="productGroup.get('description')?.invalid && productGroup.get('description')?.touched"
                >
                  La désignation est requise
                </span>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Quantité <span class="required">*</span></label>
                  <input
                    formControlName="qty"
                    type="number"
                    min="1"
                    step="1"
                    [class.error]="productGroup.get('qty')?.invalid && productGroup.get('qty')?.touched"
                  />
                  <span
                    class="error-message"
                    *ngIf="productGroup.get('qty')?.invalid && productGroup.get('qty')?.touched"
                  >
                    La quantité doit être supérieure à 0
                  </span>
                </div>

                <div class="form-group">
                  <label>Prix unitaire (€) <span class="required">*</span></label>
                  <input
                    formControlName="unitPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    [class.error]="productGroup.get('unitPrice')?.invalid && productGroup.get('unitPrice')?.touched"
                  />
                  <span
                    class="error-message"
                    *ngIf="productGroup.get('unitPrice')?.invalid && productGroup.get('unitPrice')?.touched"
                  >
                    Le prix doit être supérieur ou égal à 0
                  </span>
                </div>

                <div class="form-group total-col">
                  <label>Total</label>
                  <div class="total-display">
                    {{ getProductTotal(i) | number:'1.2-2' }} €
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="add-product">
          <button type="button" class="btn-add" (click)="add()">
            + Ajouter un produit
          </button>
        </div>

        <div class="products-summary">
          <div class="summary-row">
            <span>Sous-total HT:</span>
            <strong>{{ getSubtotal() | number:'1.2-2' }} €</strong>
          </div>
          <div class="summary-row">
            <span>TVA (20%):</span>
            <strong>{{ getTax() | number:'1.2-2' }} €</strong>
          </div>
          <div class="summary-row total">
            <span>Total TTC:</span>
            <strong>{{ getTotal() | number:'1.2-2' }} €</strong>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn-secondary" (click)="prev.emit()">
            ← Précédent
          </button>
          <button
            type="button"
            class="btn-primary"
            (click)="saveAndNext()"
            [disabled]="form.invalid || products.length === 0"
          >
            Continuer vers la validation
            <span class="arrow">→</span>
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .step-container {
      animation: fadeIn 0.3s ease;
    }

    .step-header {
      margin-bottom: 32px;
    }

    .step-header h2 {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 700;
      color: var(--accent);
    }

    .step-description {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
    }

    .products-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .products-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .product-item {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      transition: all 0.2s ease;
    }

    .product-item:hover {
      border-color: var(--border);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }

    .product-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .product-number {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--card);
      border: 2px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 14px;
      color: var(--accent);
    }

    .btn-remove {
      width: 32px;
      height: 32px;
      padding: 0;
      border-radius: 50%;
      background: transparent;
      border: 2px solid var(--border);
      color: var(--muted);
      font-size: 24px;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-remove:hover:not(:disabled) {
      background: var(--danger);
      border-color: var(--danger);
      color: var(--accent);
      transform: scale(1.1);
    }

    .btn-remove:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .product-fields {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group.full-width {
      grid-column: 1 / -1;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .form-group label {
      font-weight: 500;
      font-size: 14px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .required {
      color: var(--danger);
    }

    .error-message {
      font-size: 12px;
      color: var(--danger);
    }

    input.error {
      border-color: var(--danger);
    }

    .total-col {
      align-items: flex-end;
    }

    .total-display {
      padding: 12px 16px;
      background: var(--card);
      border: 2px solid var(--border);
      border-radius: var(--radius);
      font-weight: 600;
      font-size: 16px;
      color: var(--accent);
      text-align: right;
      min-width: 120px;
    }

    .add-product {
      display: flex;
      justify-content: center;
    }

    .btn-add {
      background: transparent;
      border: 2px dashed var(--border);
      color: var(--accent);
      padding: 12px 24px;
      transition: all 0.2s ease;
    }

    .btn-add:hover {
      border-color: var(--accent);
      background: var(--card-hover);
    }

    .products-summary {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
    }

    .summary-row.total {
      padding-top: 12px;
      border-top: 2px solid var(--border);
      font-size: 18px;
      font-weight: 700;
    }

    .summary-row strong {
      font-weight: 600;
      color: var(--accent);
    }

    .form-actions {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-top: 8px;
    }

    .form-actions button {
      flex: 1;
    }

    @media (min-width: 768px) {
      .form-row {
        grid-template-columns: 100px 150px 1fr;
      }
    }
  `]
})
export class ProductsStepComponent implements OnInit {
  @Output() prev = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  form: FormGroup;

  get products() {
    return this.form.get('products') as FormArray;
  }

  constructor(private fb: FormBuilder, private svc: InvoiceService) {
    this.form = this.fb.group({
      products: this.fb.array([])
    });
  }

  ngOnInit() {
    // Load existing products or add one empty product
    const currentInvoice = this.svc.invoice();
    if (currentInvoice.products && currentInvoice.products.length > 0) {
      currentInvoice.products.forEach(p => {
        this.products.push(this.createProductGroup(p));
      });
      // Update service with loaded products
      this.svc.setProducts(currentInvoice.products);
    } else {
      this.add();
    }

    // Subscribe to form changes to update service in real-time (with debounce to avoid too many updates)
    this.form.valueChanges.subscribe(() => {
      const products = this.products.value.map((p: any) => ({
        ...p,
        qty: Number(p.qty) || 0,
        unitPrice: Number(p.unitPrice) || 0
      }));
      this.svc.setProducts(products);
    });
  }

  createProductGroup(product?: any) {
    return this.fb.group({
      id: [product?.id || String(Date.now() + Math.random())],
      description: [product?.description || '', [Validators.required, Validators.minLength(2)]],
      qty: [product?.qty || 1, [Validators.required, Validators.min(1)]],
      unitPrice: [product?.unitPrice || 0, [Validators.required, Validators.min(0)]]
    });
  }

  add() {
    this.products.push(this.createProductGroup());
    // update service with current products so totals recalc immediately
    const products = this.products.value.map((p: any) => ({
      ...p,
      qty: Number(p.qty) || 0,
      unitPrice: Number(p.unitPrice) || 0
    }));
    this.svc.setProducts(products);
  }

  remove(i: number) {
    if (this.products.length > 1) {
      const id = this.products.at(i).value.id;
      this.products.removeAt(i);
      this.svc.removeProduct(id);
    }
  }

  getProductTotal(index: number): number {
    const product = this.products.at(index).value;
    const qty = Number(product.qty) || 0;
    const price = Number(product.unitPrice) || 0;
    return qty * price;
  }

  getSubtotal(): number {
    return this.products.controls.reduce((sum, control) => {
      const product = control.value;
      return sum + (Number(product.qty) || 0) * (Number(product.unitPrice) || 0);
    }, 0);
  }

  getTax(): number {
    return this.getSubtotal() * 0.2;
  }

  getTotal(): number {
    return this.getSubtotal() + this.getTax();
  }

  saveAndNext() {
    if (this.form.valid) {
      // Update all products in real-time as user types
      const products = this.products.value.map((p: any) => ({
        ...p,
        qty: Number(p.qty) || 0,
        unitPrice: Number(p.unitPrice) || 0
      }));
      this.svc.setProducts(products);
      this.next.emit();
    } else {
      // Mark all fields as touched
      this.products.controls.forEach(control => {
        Object.keys(control.value).forEach(key => {
          control.get(key)?.markAsTouched();
        });
      });
    }
  }
}
