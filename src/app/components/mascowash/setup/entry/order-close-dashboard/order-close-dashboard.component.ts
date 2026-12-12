import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsDatepickerModule, BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';
import { WashSetupService } from '../../../services/washsetup.service';
import { DashboardPdfService, PdfColumn, PdfRow, PdfCell } from '../../../services/dashboard-pdf.service';

interface DropdownItem { label: string; value: number; }
interface FilterPair { buyerId: number; buyerName: string; styleId: number; styleName: string; orderId: number; orderName: string; }

type ColType = 'text' | 'num' | 'int' | 'date' | 'dec1';
interface Col { h: string; key: string; type: ColType; sum?: boolean; }

interface Group { key: string; rows: any[]; totals: Record<string, number>; }

/** Garments (BRD 2.1) */
const GARMENT_COLS: Col[] = [
  { h: 'Receive from', key: 'receiveFrom', type: 'text' },
  { h: 'Buyer', key: 'buyer', type: 'text' },
  { h: 'Job', key: 'job', type: 'text' },
  { h: 'Order', key: 'order', type: 'text' },
  { h: 'Style', key: 'style', type: 'text' },
  { h: 'Color', key: 'color', type: 'text' },
  { h: 'Dress Part', key: 'dressPart', type: 'text' },
  { h: 'Wash Type', key: 'washType', type: 'text' },
  { h: 'GSM', key: 'gsm', type: 'text' },
  { h: 'Fabric Con. per Dzn', key: 'fabricConPerDzn', type: 'dec1' },
  { h: 'Order Qty (Pcs)', key: 'orderQtyPcs', type: 'int', sum: true },
  { h: 'Shipment Date', key: 'shipmentDate', type: 'date' },
  { h: '1st Receive Date', key: 'firstReceiveDate', type: 'date' },
  { h: 'Last Receive Date', key: 'lastReceiveDate', type: 'date' },
  { h: 'Total Receive Qty (Pcs)', key: 'totalReceiveQtyPcs', type: 'int', sum: true },
  { h: '1st Delivery Date', key: 'firstDeliveryDate', type: 'date' },
  { h: 'Last Delivery Date', key: 'lastDeliveryDate', type: 'date' },
  { h: 'Total Delivery Qty (Pcs)', key: 'totalDeliveryQtyPcs', type: 'int', sum: true },
  { h: 'Closing Date', key: 'closeDate', type: 'date' },
  { h: 'Remarks', key: 'remarks', type: 'text' },
];

/** Fabric (BRD 2.2) */
const FABRIC_COLS: Col[] = [
  { h: 'Receive from', key: 'receiveFrom', type: 'text' },
  { h: 'Buyer', key: 'buyer', type: 'text' },
  { h: 'Job', key: 'job', type: 'text' },
  { h: 'Order', key: 'order', type: 'text' },
  { h: 'Style', key: 'style', type: 'text' },
  { h: 'Color', key: 'color', type: 'text' },
  { h: 'Dress Part', key: 'dressPart', type: 'text' },
  { h: 'Wash Type', key: 'washType', type: 'text' },
  { h: 'Fabric Composition', key: 'fabricComposition', type: 'text' },
  { h: 'Batch / Lot', key: 'batchLot', type: 'text' },
  { h: 'GSM', key: 'gsm', type: 'text' },
  { h: 'Dia', key: 'dia', type: 'text' },
  { h: 'Receive Date', key: 'lastReceiveDate', type: 'date' },
  { h: 'Total Receive Roll', key: 'totalReceiveRoll', type: 'int', sum: true },
  { h: 'Receive Qty (Kg)', key: 'totalReceiveQtyKg', type: 'num', sum: true },
  { h: 'Last Delivery Date', key: 'lastDeliveryDate', type: 'date' },
  { h: 'Total Delivery Roll', key: 'totalDeliveryRoll', type: 'int', sum: true },
  { h: 'Delivery Qty (Kg)', key: 'totalDeliveryQtyKg', type: 'num', sum: true },
  { h: 'Close Date', key: 'closeDate', type: 'date' },
  { h: 'Remarks', key: 'remarks', type: 'text' },
];

/**
 * Order Close Dashboard (BRD Order Close 2.1 / 2.2).
 * Shows closed colors only. Filters: Buyer / Style / Order and/or From-To (close date) - all optional,
 * but at least one is needed. Sub Total per order, Grand Total; Global Search filters the grid only.
 */
@Component({
  selector: 'app-order-close-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, BsDatepickerModule],
  providers: [DatePipe],
  templateUrl: './order-close-dashboard.component.html',
  styleUrls: ['./order-close-dashboard.component.scss']
})
export class OrderCloseDashboardComponent implements OnInit {

  readonly unitId = 60;   // Concept Knitting Ltd. (Wash Unit)

  mode: 'G' | 'F' = 'G';
  filter = this.emptyFilter();

  private pairs: FilterPair[] = [];
  buyerList: DropdownItem[] = [];
  styleList: DropdownItem[] = [];
  orderList: DropdownItem[] = [];

  rows: any[] = [];
  search = '';
  isLoading = false;
  viewed = false;

  /** grouped view of the (searched) rows - rebuilt on data/search change, not per change detection */
  groups: Group[] = [];
  grand: Record<string, number> = {};

  bsConfig: Partial<BsDatepickerConfig> = {
    dateInputFormat: 'DD-MMM-YYYY',
    containerClass: 'theme-dark-blue',
    showWeekNumbers: false
  };

  constructor(
    private service: WashSetupService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private pdf: DashboardPdfService
  ) {}

  ngOnInit(): void {
    this.loadFilters();
  }

  get cols(): Col[] { return this.mode === 'F' ? FABRIC_COLS : GARMENT_COLS; }
  /** "Sub Total:" spans the columns before the first summed column */
  get labelSpan(): number { return this.cols.findIndex(c => c.sum); }
  get tailCols(): Col[] { return this.cols.slice(this.labelSpan); }

  setMode(m: 'G' | 'F'): void {
    if (this.mode === m) return;
    this.mode = m;
    this.filter = this.emptyFilter();
    this.rows = [];
    this.search = '';
    this.viewed = false;
    this.rebuild();
    this.loadFilters();
  }

  // ===================== FILTERS =====================
  private loadFilters(): void {
    this.service.getOrderCloseDashFilters(this.unitId, this.mode === 'F' ? 2 : 1).subscribe({
      next: res => {
        this.pairs = (res || []).map((x: any) => ({
          buyerId: Number(x.buyerId ?? x.BuyerId), buyerName: x.buyerName ?? x.BuyerName ?? '',
          styleId: Number(x.styleId ?? x.StyleId), styleName: x.styleName ?? x.StyleName ?? '',
          orderId: Number(x.orderId ?? x.OrderId), orderName: x.orderName ?? x.OrderName ?? ''
        }));
        this.rebuildLists();
      },
      error: () => this.toastr.error('Failed to load filters')
    });
  }

  /** each list shows what matches the other selections */
  rebuildLists(): void {
    const f = this.filter;
    const by = (p: FilterPair, skip: 'b' | 's' | 'o') =>
      (skip === 'b' || !f.buyerId || p.buyerId === f.buyerId) &&
      (skip === 's' || !f.styleId || p.styleId === f.styleId) &&
      (skip === 'o' || !f.orderId || p.orderId === f.orderId);

    this.buyerList = this.distinct(this.pairs.filter(p => by(p, 'b')).map(p => ({ value: p.buyerId, label: p.buyerName })));
    this.styleList = this.distinct(this.pairs.filter(p => by(p, 's')).map(p => ({ value: p.styleId, label: p.styleName })));
    this.orderList = this.distinct(this.pairs.filter(p => by(p, 'o')).map(p => ({ value: p.orderId, label: p.orderName })));
  }

  onBuyerChange(): void {
    const f = this.filter;
    if (f.styleId && !this.pairs.some(p => p.buyerId === f.buyerId && p.styleId === f.styleId)) f.styleId = null;
    if (f.orderId && !this.pairs.some(p => p.buyerId === f.buyerId && p.orderId === f.orderId)) f.orderId = null;
    this.rebuildLists();
  }

  onStyleChange(): void {
    const f = this.filter;
    if (f.orderId && f.styleId && !this.pairs.some(p => p.styleId === f.styleId && p.orderId === f.orderId)) f.orderId = null;
    if (f.styleId && !f.buyerId) f.buyerId = this.pairs.find(p => p.styleId === f.styleId)?.buyerId ?? null;
    this.rebuildLists();
  }

  onOrderChange(): void {
    const f = this.filter;
    const p = f.orderId ? this.pairs.find(x => x.orderId === f.orderId) : null;
    if (p) { f.styleId = p.styleId; f.buyerId = p.buyerId; }
    this.rebuildLists();
  }

  // ===================== VIEW =====================
  onView(): void {
    const f = this.filter;
    if (!f.buyerId && !f.styleId && !f.orderId && !f.fromDate && !f.toDate) {
      this.toastr.warning('Select Buyer, Style, Order or a date range');
      return;
    }
    if (f.fromDate && f.toDate && f.fromDate > f.toDate) {
      this.toastr.warning('From Date cannot be after To Date');
      return;
    }

    this.isLoading = true;
    this.service.getOrderCloseDashboard({
      unitId: this.unitId,
      buyerId: f.buyerId, styleId: f.styleId, orderId: f.orderId,
      fromDate: f.fromDate ? this.d(f.fromDate) : null,
      toDate: f.toDate ? this.d(f.toDate) : null,
      viewType: this.mode === 'F' ? 2 : 1
    }).subscribe({
      next: res => {
        // API returns camelCase; tolerate PascalCase too
        this.rows = (res || []).map((x: any) => {
          const o: any = {};
          for (const k of Object.keys(x)) o[k.charAt(0).toLowerCase() + k.slice(1)] = x[k];
          return o;
        });
        this.isLoading = false;
        this.viewed = true;
        this.rebuild();
        if (!this.rows.length) this.toastr.info('No closed orders found');
      },
      error: () => { this.isLoading = false; this.toastr.error('Failed to load dashboard'); }
    });
  }

  onSearchChange(): void { this.rebuild(); }

  /** filter by global search, group per order, compute sub / grand totals */
  private rebuild(): void {
    const q = this.search.trim().toLowerCase();
    const cols = this.cols;
    const data = !q ? this.rows : this.rows.filter(r =>
      cols.some(c => this.display(r, c).toLowerCase().includes(q)));

    const sumKeys = cols.filter(c => c.sum).map(c => c.key);
    const map = new Map<string, Group>();
    const grand: Record<string, number> = {};
    sumKeys.forEach(k => grand[k] = 0);

    for (const r of data) {
      const key = [r.buyer, r.job, r.order, r.style].join('|');
      let g = map.get(key);
      if (!g) {
        g = { key, rows: [], totals: {} };
        sumKeys.forEach(k => g!.totals[k] = 0);
        map.set(key, g);
      }
      g.rows.push(r);
      for (const k of sumKeys) {
        const v = Number(r[k] ?? 0) || 0;
        g.totals[k] += v;
        grand[k] += v;
      }
    }
    this.groups = [...map.values()];
    this.grand = grand;
  }

  get lineCount(): number { return this.groups.reduce((s, g) => s + g.rows.length, 0); }

  /** formatted cell text (grid, search, export) */
  display(r: any, c: Col): string {
    const v = r[c.key];
    if (v === null || v === undefined || v === '') return '';
    switch (c.type) {
      case 'date': return this.datePipe.transform(v, 'd-MMM-yy') || '';
      case 'int': return Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 });
      case 'num': return Number(v).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
      case 'dec1': return Number(v).toFixed(1);
      default: return String(v);
    }
  }

  total(values: Record<string, number>, c: Col): string {
    if (!c.sum) return '';
    return this.display({ [c.key]: values[c.key] }, c);
  }

  isNumeric(c: Col): boolean { return c.type === 'int' || c.type === 'num' || c.type === 'dec1'; }

  onClear(): void {
    this.filter = this.emptyFilter();
    this.rows = [];
    this.search = '';
    this.viewed = false;
    this.rebuild();
    this.rebuildLists();
  }

  // ===================== EXPORT =====================
  exportExcel(): void {
    if (!this.lineCount) { this.toastr.warning('Nothing to export'); return; }
    const cols = this.cols;
    const aoa: (string | number)[][] = [cols.map(c => c.h)];
    const val = (r: any, c: Col) => this.isNumeric(c) && r[c.key] != null && r[c.key] !== '' ? Number(r[c.key]) : this.display(r, c);
    const totalRow = (label: string, t: Record<string, number>) =>
      cols.map((c, i) => i === 0 ? label : c.sum ? +(+t[c.key]).toFixed(2) : '');

    for (const g of this.groups) {
      g.rows.forEach(r => aoa.push(cols.map(c => val(r, c))));
      aoa.push(totalRow('Sub Total', g.totals));
    }
    aoa.push(totalRow('Grand Total', this.grand));

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = cols.map(c => ({ wch: Math.max(10, c.h.length + 2) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, this.mode === 'F' ? 'Order Close (Fabric)' : 'Order Close (Garments)');
    XLSX.writeFile(wb, `Order_Close_${this.mode === 'F' ? 'Fabric' : 'Garments'}_${this.datePipe.transform(new Date(), 'yyyyMMdd_HHmm')}.xlsx`);
  }

  exportPdf(): void {
    if (!this.lineCount) { this.toastr.warning('Nothing to export'); return; }
    const cols = this.cols;
    const columns: PdfColumn[] = cols.map(c => ({
      header: c.h,
      align: this.isNumeric(c) ? 'right' : c.type === 'date' ? 'center' : 'left',
      minWidth: c.type === 'date' ? 14 : undefined
    }));
    const span = this.labelSpan;
    const totalCells = (label: string, t: Record<string, number>): PdfCell[] => [
      { content: label, colSpan: span, align: 'right' },
      ...cols.slice(span).map(c => this.total(t, c))
    ];

    const rows: PdfRow[] = [];
    for (const g of this.groups) {
      g.rows.forEach(r => rows.push({ cells: cols.map(c => this.display(r, c)) }));
      rows.push({ cells: totalCells('Sub Total:', g.totals), kind: 'subtotal' });
    }

    const name = (list: DropdownItem[], id: number | null) => list.find(x => x.value === id)?.label ?? null;
    this.pdf.export({
      title: 'Order Close Dashboard',
      subtitle: this.mode === 'F' ? 'Fabric (Kg)' : 'Garments (Pcs)',
      company: 'CONCEPT KNITTING LTD.',
      meta: [
        { label: 'Buyer', value: name(this.buyerList, this.filter.buyerId) },
        { label: 'Style', value: name(this.styleList, this.filter.styleId) },
        { label: 'Order', value: name(this.orderList, this.filter.orderId) },
        { label: 'Close Date', value: this.filter.fromDate || this.filter.toDate
            ? `${this.filter.fromDate ? this.datePipe.transform(this.filter.fromDate, 'd MMM yyyy') : '...'} - ${this.filter.toDate ? this.datePipe.transform(this.filter.toDate, 'd MMM yyyy') : '...'}`
            : null },
        { label: 'Search', value: this.search.trim() || null }
      ],
      columns,
      rows,
      footRows: [totalCells('Grand Total:', this.grand)],
      fileName: this.mode === 'F' ? 'Order_Close_Fabric' : 'Order_Close_Garments'
    })
      .then(() => this.toastr.success('PDF exported successfully'))
      .catch(() => this.toastr.error('Failed to export PDF'));
  }

  trackByGroup(_: number, g: Group): string { return g.key; }
  trackByIndex(i: number): number { return i; }

  // ===================== HELPERS =====================
  private emptyFilter() {
    return {
      buyerId: null as number | null,
      styleId: null as number | null,
      orderId: null as number | null,
      fromDate: null as Date | null,
      toDate: null as Date | null
    };
  }

  private distinct(items: DropdownItem[]): DropdownItem[] {
    const seen = new Set<number>();
    return items
      .filter(i => i.value && !seen.has(i.value) && seen.add(i.value))
      .sort((a, b) => (a.label || '').localeCompare(b.label || ''));
  }

  private d(v: Date): string {
    return this.datePipe.transform(v, 'yyyy-MM-dd')!;
  }
}
