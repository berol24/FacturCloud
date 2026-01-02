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
      color: #ffffff;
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
      background: #1a1a1a;
      border: 1px solid #2a2a2a;
      border-radius: 12px;
      padding: 24px;
      transition: all 0.2s ease;
      position: relative;
    }

    .product-item:hover {
      border-color: #ffffff;
      box-shadow: 0 2px 12px rgba(255, 255, 255, 0.1);
    }

    .product-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .product-number {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: #2a2a2a;
      border: 2px solid #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 18px;
      color: #ffffff;
    }

    .btn-remove {
      width: 36px;
      height: 36px;
      padding: 0;
      border-radius: 50%;
      background: transparent;
      border: 2px solid #ffffff;
      color: #ffffff;
      font-size: 24px;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-remove:hover:not(:disabled) {
      background: #ffffff;
      border-color: #ffffff;
      color: #000000;
      transform: scale(1.1);
    }

    .btn-remove:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .product-fields {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }

    .form-group.full-width {
      grid-column: 1 / -1;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: 20px;
      align-items: end;
    }

    .form-group label {
      font-weight: 500;
      font-size: 14px;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 4px;
      margin-bottom: 8px;
    }

    input {
      width: 100%;
      padding: 12px 16px;
      background: #1a1a1a;
      border: 1px solid #2a2a2a;
      border-radius: 8px;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      transition: all 0.2s ease;
    }

    input:focus {
      outline: none;
      border-color: #ffffff;
      box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
    }

    input:hover {
      border-color: #3a3a3a;
    }

    input::placeholder {
      color: #666666;
    }

    input[type="number"] {
      -moz-appearance: textfield;
    }

    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }

    .required {
      color: #ffffff;
    }

    .error-message {
      font-size: 12px;
      color: #ffffff;
      margin-top: 4px;
      padding: 6px 8px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 4px;
    }

    input.error {
      border-color: #ffffff;
      background: rgba(255, 255, 255, 0.05);
    }

    .total-col {
      align-items: flex-end;
    }

    .total-display {
      padding: 12px 16px;
      background: #2a2a2a;
      border: 1px solid #3a3a3a;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      color: #ffffff;
      text-align: right;
      min-width: 140px;
      font-variant-numeric: tabular-nums;
    }

    .add-product {
      display: flex;
      justify-content: center;
    }

    .btn-add {
      background: transparent;
      border: 2px dashed #ffffff;
      color: #ffffff;
      padding: 14px 28px;
      border-radius: 8px;
      font-weight: 500;
      font-size: 14px;
      transition: all 0.2s ease;
      cursor: pointer;
    }

    .btn-add:hover {
      border-color: #ffffff;
      background: #ffffff;
      color: #000000;
      border-style: solid;
    }

    .products-summary {
      background: #1a1a1a;
      border: 1px solid #2a2a2a;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
      color: #ffffff;
    }

    .summary-row.total {
      padding-top: 16px;
      border-top: 2px solid #ffffff;
      font-size: 20px;
      font-weight: 700;
    }

    .summary-row strong {
      font-weight: 700;
      color: #ffffff;
      font-variant-numeric: tabular-nums;
    }

    .form-actions {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-top: 24px;
    }

    .form-actions button {
      flex: 1;
      padding: 14px 24px;
      border-radius: 8px;
      font-weight: 500;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
    }

    .form-actions .btn-primary {
      background: #ffffff;
      color: #000000;
      border: 1px solid #ffffff;
    }

    .form-actions .btn-primary:hover:not(:disabled) {
      background: #000000;
      color: #ffffff;
      border-color: #ffffff;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(255, 255, 255, 0.2);
    }

    .form-actions .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .form-actions .btn-secondary {
      background: #1a1a1a;
      color: #ffffff;
      border: 1px solid #ffffff;
    }

    .form-actions .btn-secondary:hover {
      background: #2a2a2a;
      border-color: #ffffff;
    }

    @media (min-width: 768px) {
      .form-row {
        grid-template-columns: 120px 180px 1fr;
        gap: 20px;
      }

      .total-display {
        min-width: 160px;
      }
    }

    @media (min-width: 1024px) {
      .form-row {
        grid-template-columns: 140px 200px 1fr;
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
