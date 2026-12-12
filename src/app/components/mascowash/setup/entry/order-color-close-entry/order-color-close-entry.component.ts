import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsDatepickerModule, BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { ToastrService } from 'ngx-toastr';
import { WashSetupService } from '../../../services/washsetup.service';

interface DropdownItem {
  label: string;
  value: number;
}

/** One Style + Order pair from usp_Wash_OrderClose_GetOrderStyles. */
interface OrderStylePair {
  styleId: number;      // BuyerReferenceId
  styleName: string;
  orderId: number;      // StyleInformation.StyleId
  orderName: string;
  isOrderClosed: boolean;
}

/** One grid row from usp_Wash_OrderClose_GetColors. */
interface ColorCloseRow {
  colorId: number;
  colorName: string;
  isClosed: boolean;
  closeDate: Date | null;
}

/**
 * Order & Color Close Entry.
 * Rules (BRD notes):
 *  1. All received colors of the selected order load into the grid.
 *  2. Style and Order fill each other.
 *  3. Unit defaults to Concept Knitting Ltd. (Wash Unit) = 60.
 *  4. An order is closed when all of its colors are closed (derived in the DB view).
 *  5. Ticking a color fills today's date; unticking clears it.
 */
@Component({
  selector: 'app-order-color-close-entry',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, BsDatepickerModule],
  providers: [DatePipe],
  templateUrl: './order-color-close-entry.component.html',
  styleUrls: ['./order-color-close-entry.component.scss']
})
export class OrderColorCloseEntryComponent implements OnInit {

  private readonly defaultUnitId = 60;     // Concept Knitting Ltd. (Wash Unit)

  filter = {
    unitId: null as number | null,
    buyerId: null as number | null,
    styleId: null as number | null,
    orderId: null as number | null
  };

  unitList: DropdownItem[] = [];
  buyerList: DropdownItem[] = [];
  styleList: DropdownItem[] = [];
  orderList: DropdownItem[] = [];

  /** all Style + Order pairs of the buyer - both dropdowns are built from it */
  private pairs: OrderStylePair[] = [];

  rows: ColorCloseRow[] = [];
  /** close status as loaded, to know whether anything changed */
  private loadedState = '';

  isLoading = false;
  isSaving = false;
  today = this.startOfDay(new Date());

  bsConfig: Partial<BsDatepickerConfig> = {
    dateInputFormat: 'DD-MMM-YYYY',
    containerClass: 'theme-dark-blue',
    showWeekNumbers: false
  };

  constructor(
    private service: WashSetupService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadUnits();
  }

  // ===================== DROPDOWNS =====================
  private loadUnits(): void {
    this.service.GetUnitName().subscribe({
      next: res => {
        this.unitList = (res || []).map((x: any) => ({
          label: x.DisplayName ?? x.displayName,
          value: Number(x.ID ?? x.id)
        }));
        if (this.unitList.some(u => u.value === this.defaultUnitId)) {
          this.filter.unitId = this.defaultUnitId;
          this.loadBuyers();
        }
      },
      error: () => this.toastr.error('Failed to load units')
    });
  }

  onUnitChange(): void {
    this.filter.buyerId = null;
    this.resetOrderStyle();
    this.buyerList = [];
    if (this.filter.unitId) this.loadBuyers();
  }

  private loadBuyers(): void {
    this.service.getOrderCloseBuyers(this.filter.unitId!).subscribe({
      next: res => {
        this.buyerList = (res || []).map((x: any) => ({
          label: x.DisplayName ?? x.displayName,
          value: Number(x.ID ?? x.id)
        }));
        // only one buyer -> select it automatically
        if (this.buyerList.length === 1) {
          this.filter.buyerId = this.buyerList[0].value;
          this.onBuyerChange();
        }
      },
      error: () => this.toastr.error('Failed to load buyers')
    });
  }

  onBuyerChange(): void {
    this.resetOrderStyle();
    if (!this.filter.unitId || !this.filter.buyerId) return;

    this.service.getOrderCloseOrderStyles(this.filter.unitId, this.filter.buyerId).subscribe({
      next: res => {
        this.pairs = (res || []).map((x: any) => ({
          styleId: Number(x.styleId ?? x.StyleId),
          styleName: x.styleName ?? x.StyleName ?? '',
          orderId: Number(x.orderId ?? x.OrderId),
          orderName: x.orderName ?? x.OrderName ?? '',
          isOrderClosed: !!(x.isOrderClosed ?? x.IsOrderClosed)
        }));
        this.rebuildStyleOrderLists();
        this.autoPickSingle();
      },
      error: () => this.toastr.error('Failed to load styles / orders')
    });
  }

  /** Style chosen -> narrow the Orders; keep the order only if it belongs to the style. */
  onStyleChange(): void {
    if (this.filter.orderId && this.filter.styleId &&
        !this.pairs.some(p => p.styleId === this.filter.styleId && p.orderId === this.filter.orderId)) {
      this.filter.orderId = null;
    }
    this.rebuildStyleOrderLists();
    this.autoPickSingle();
  }

  /** Order chosen -> fill its Style (one order belongs to one style). */
  onOrderChange(): void {
    if (this.filter.orderId) {
      const pair = this.pairs.find(p => p.orderId === this.filter.orderId);
      if (pair) this.filter.styleId = pair.styleId;
    }
    this.rebuildStyleOrderLists();
    this.autoPickSingle();
  }

  /** When Style or Order has only one option, select it, then load colors if all filters are set. */
  private autoPickSingle(): void {
    if (!this.filter.orderId && this.orderList.length === 1) {
      this.filter.orderId = this.orderList[0].value;
      const pair = this.pairs.find(p => p.orderId === this.filter.orderId);
      if (pair) this.filter.styleId = pair.styleId;
    }
    if (!this.filter.styleId && this.styleList.length === 1) {
      this.filter.styleId = this.styleList[0].value;
    }
    this.rebuildStyleOrderLists();
    if (!this.filter.orderId && this.orderList.length === 1) {
      this.filter.orderId = this.orderList[0].value;
    }
    this.loadColorsIfReady();
  }

  /** Each dropdown shows only what matches the other one's selection. */
  private rebuildStyleOrderLists(): void {
    const forStyles = this.filter.orderId ? this.pairs.filter(p => p.orderId === this.filter.orderId) : this.pairs;
    const forOrders = this.filter.styleId ? this.pairs.filter(p => p.styleId === this.filter.styleId) : this.pairs;

    this.styleList = this.distinct(forStyles.map(p => ({ value: p.styleId, label: p.styleName })));
    this.orderList = this.distinct(forOrders.map(p => ({
      value: p.orderId,
      label: p.isOrderClosed ? `${p.orderName} (Closed)` : p.orderName
    })));
  }

  private resetOrderStyle(): void {
    this.filter.styleId = null;
    this.filter.orderId = null;
    this.pairs = [];
    this.styleList = [];
    this.orderList = [];
    this.rows = [];
    this.loadedState = '';
  }

  // ===================== GRID =====================
  private loadColorsIfReady(): void {
    if (this.filter.unitId && this.filter.buyerId && this.filter.styleId && this.filter.orderId) {
      this.loadColors();
    } else {
      this.rows = [];
      this.loadedState = '';
    }
  }

  loadColors(): void {
    const f = this.filter;
    if (!f.unitId || !f.buyerId || !f.styleId || !f.orderId) {
      this.toastr.warning('Select Unit, Buyer, Style and Order');
      return;
    }

    this.isLoading = true;
    this.service.getOrderCloseColors(f.unitId, f.buyerId, f.styleId, f.orderId).subscribe({
      next: res => {
        this.isLoading = false;
        this.rows = (res || []).map((x: any) => {
          const isClosed = !!(x.isClosed ?? x.IsClosed);
          const date = x.closeDate ?? x.CloseDate;
          return {
            colorId: Number(x.colorId ?? x.ColorId),
            colorName: x.colorName ?? x.ColorName ?? '',
            isClosed,
            closeDate: isClosed && date ? this.startOfDay(new Date(date)) : null
          };
        });
        this.loadedState = this.stateKey();
        if (!this.rows.length) this.toastr.info('No received colors found for this order');
      },
      error: () => {
        this.isLoading = false;
        this.toastr.error('Failed to load colors');
      }
    });
  }

  /** Note 5: tick -> today's date, untick -> no date. */
  onCloseToggle(row: ColorCloseRow): void {
    row.closeDate = row.isClosed ? new Date(this.today) : null;
  }

  get allClosed(): boolean {
    return this.rows.length > 0 && this.rows.every(r => r.isClosed);
  }

  get someClosed(): boolean {
    return this.rows.some(r => r.isClosed) && !this.allClosed;
  }

  get closedCount(): number {
    return this.rows.filter(r => r.isClosed).length;
  }

  /** Header checkbox: close / reopen every color. */
  toggleAll(checked: boolean): void {
    this.rows.forEach(r => {
      if (r.isClosed !== checked) {
        r.isClosed = checked;
        this.onCloseToggle(r);
      }
    });
  }

  get hasChanges(): boolean {
    return this.rows.length > 0 && this.stateKey() !== this.loadedState;
  }

  // ===================== BUTTONS =====================
  onSave(): void {
    const f = this.filter;
    if (!f.unitId || !f.buyerId || !f.styleId || !f.orderId) {
      this.toastr.warning('Select Unit, Buyer, Style and Order');
      return;
    }
    if (!this.rows.length) {
      this.toastr.warning('No colors to save');
      return;
    }
    if (this.rows.some(r => r.isClosed && !r.closeDate)) {
      this.toastr.warning('Every closed color needs a close date');
      return;
    }
    if (this.rows.some(r => r.closeDate && this.startOfDay(r.closeDate) > this.today)) {
      this.toastr.warning('Close date cannot be in the future');
      return;
    }

    const payload = {
      unitId: f.unitId,
      buyerId: f.buyerId,
      styleId: f.styleId,
      orderId: f.orderId,
      details: this.rows.map(r => ({
        colorId: r.colorId,
        isClosed: r.isClosed,
        closeDate: r.isClosed && r.closeDate ? this.toApiDate(r.closeDate) : null
      }))
    };

    this.isSaving = true;
    this.service.saveOrderColorClose(payload).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        if (!res?.succeeded) {
          this.toastr.error(res?.errors?.[0] || 'Save failed', 'Save Failed');
          return;
        }
        this.toastr.success(res?.message || 'Saved successfully');
        if (this.allClosed) this.toastr.info('All colors are closed - this order is now closed');
        this.refreshAfterSave();
      },
      error: (err: any) => {
        this.isSaving = false;
        const e = err?.error;
        this.toastr.error(e?.errors?.[0] || e?.message || e?.title || 'Save failed', 'Save Failed');
      }
    });
  }

  /** Reload the grid and the order list (the "(Closed)" mark may have changed). */
  private refreshAfterSave(): void {
    const keepStyle = this.filter.styleId;
    const keepOrder = this.filter.orderId;
    this.service.getOrderCloseOrderStyles(this.filter.unitId!, this.filter.buyerId!).subscribe(res => {
      this.pairs = (res || []).map((x: any) => ({
        styleId: Number(x.styleId ?? x.StyleId),
        styleName: x.styleName ?? x.StyleName ?? '',
        orderId: Number(x.orderId ?? x.OrderId),
        orderName: x.orderName ?? x.OrderName ?? '',
        isOrderClosed: !!(x.isOrderClosed ?? x.IsOrderClosed)
      }));
      this.filter.styleId = keepStyle;
      this.filter.orderId = keepOrder;
      this.rebuildStyleOrderLists();
    });
    this.loadColors();
  }

  /** Refresh: drop unsaved ticks and reload from the database. */
  onRefresh(): void {
    this.loadColors();
  }

  /** Clear: reset the filters, keep the default unit. */
  onClear(): void {
    this.filter.buyerId = null;
    this.resetOrderStyle();
    if (this.filter.unitId !== this.defaultUnitId && this.unitList.some(u => u.value === this.defaultUnitId)) {
      this.filter.unitId = this.defaultUnitId;
      this.buyerList = [];
      this.loadBuyers();
    }
  }

  trackByColor(_: number, row: ColorCloseRow): number {
    return row.colorId;
  }

  // ===================== HELPERS =====================
  private stateKey(): string {
    return this.rows
      .map(r => `${r.colorId}:${r.isClosed ? 1 : 0}:${r.closeDate ? this.toApiDate(r.closeDate) : ''}`)
      .join('|');
  }

  private distinct(items: DropdownItem[]): DropdownItem[] {
    const map = new Map<number, DropdownItem>();
    items.forEach(i => { if (!map.has(i.value)) map.set(i.value, i); });
    return Array.from(map.values()).sort((a, b) => (a.label || '').localeCompare(b.label || ''));
  }

  private startOfDay(d: Date): Date {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  /** yyyy-MM-dd in local time (no UTC shift to the previous day). */
  private toApiDate(d: Date): string {
    const x = new Date(d);
    const mm = String(x.getMonth() + 1).padStart(2, '0');
    const dd = String(x.getDate()).padStart(2, '0');
    return `${x.getFullYear()}-${mm}-${dd}`;
  }
}
