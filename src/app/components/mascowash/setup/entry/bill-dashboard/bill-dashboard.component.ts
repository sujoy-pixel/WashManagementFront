import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsDatepickerModule, BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';
import { WashSetupService } from '../../../services/washsetup.service';
import { DashboardPdfService, PdfColumn, PdfRow, PdfCell } from '../../../services/dashboard-pdf.service';

interface DropdownItem { label: string; value: number; }

interface BillRow {
  billId: number;
  billDate: Date;
  billedToUnitName: string;
  billNo: string;
  challanNo: string;
  buyerName: string;
  styleName: string;
  itemName: string;
  colorName: string;
  dia: string;
  gsm: string;
  batchLot: string;
  processName: string;
  qty: number;
  rate: number;
  amount: number;
  remarks: string;
}

/**
 * Wash Bill Dashboard (BRD 4.1 / 4.2).
 *  Garments (Dzn) / Fabric (Kg, + Dia, GSM, Batch/Lot); From* / To* / Bill No / Billed To Unit;
 *  View / Excel / PDF / Clear; Global Search; Bill No opens the invoice.
 */
@Component({
  selector: 'app-bill-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, BsDatepickerModule],
  providers: [DatePipe],
  templateUrl: './bill-dashboard.component.html',
  styleUrls: ['./bill-dashboard.component.scss']
})
export class BillDashboardComponent implements OnInit {

  /** billing (wash) unit - Concept Knitting Ltd. (Wash Unit) */
  readonly unitId = 60;

  mode: 'G' | 'F' = 'G';

  filter = this.defaultFilter();

  billedUnitList: DropdownItem[] = [];
  billNoList: DropdownItem[] = [];

  rows: BillRow[] = [];
  search = '';
  isLoading = false;
  viewed = false;

  bsConfig: Partial<BsDatepickerConfig> = {
    dateInputFormat: 'DD-MMM-YYYY',
    containerClass: 'theme-dark-blue',
    showWeekNumbers: false
  };

  constructor(
    private service: WashSetupService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private router: Router,
    private pdf: DashboardPdfService
  ) {}

  ngOnInit(): void {
    this.loadBilledUnits();
    this.loadBillNos();
  }

  get isFabric(): boolean { return this.mode === 'F'; }
  get qtyLabel(): string { return this.isFabric ? 'Kg' : 'Dzn'; }
  get colCount(): number { return this.isFabric ? 16 : 13; }

  setMode(m: 'G' | 'F'): void {
    if (this.mode === m) return;
    this.mode = m;
    this.filter.billedToUnitId = null;
    this.filter.billId = null;
    this.rows = [];
    this.viewed = false;
    this.loadBilledUnits();
    this.loadBillNos();
  }

  // ===================== DROPDOWNS =====================
  private loadBilledUnits(): void {
    this.service.getBillBilledUnits(this.unitId, this.mode).subscribe({
      next: res => this.billedUnitList = (res || []).map((x: any) => ({
        label: x.DisplayName ?? x.displayName, value: Number(x.ID ?? x.id)
      })),
      error: () => this.toastr.error('Failed to load units')
    });
  }

  /** Bill No list follows the date range + Billed To Unit */
  loadBillNos(): void {
    if (!this.filter.fromDate || !this.filter.toDate) { this.billNoList = []; return; }
    this.service.getBillNos(this.unitId, this.mode, this.d(this.filter.fromDate), this.d(this.filter.toDate),
      this.filter.billedToUnitId).subscribe({
      next: res => {
        this.billNoList = (res || []).map((x: any) => ({
          label: x.DisplayName ?? x.displayName, value: Number(x.ID ?? x.id)
        }));
        if (this.filter.billId && !this.billNoList.some(b => b.value === this.filter.billId)) this.filter.billId = null;
      },
      error: () => this.toastr.error('Failed to load bill numbers')
    });
  }

  // ===================== VIEW =====================
  onView(): void {
    const f = this.filter;
    if (!f.fromDate || !f.toDate) { this.toastr.warning('Select From Date and To Date'); return; }
    if (f.fromDate > f.toDate) { this.toastr.warning('From Date cannot be after To Date'); return; }

    this.isLoading = true;
    this.service.getBillDashboard(this.unitId, this.mode, this.d(f.fromDate), this.d(f.toDate), f.billId, f.billedToUnitId)
      .subscribe({
        next: res => {
          this.rows = (res || []).map((x: any) => ({
            billId: Number(x.billId ?? x.BillId),
            billDate: new Date(x.billDate ?? x.BillDate),
            billedToUnitName: x.billedToUnitName ?? x.BilledToUnitName ?? '',
            billNo: x.billNo ?? x.BillNo ?? '',
            challanNo: x.challanNo ?? x.ChallanNo ?? '',
            buyerName: x.buyerName ?? x.BuyerName ?? '',
            styleName: x.styleName ?? x.StyleName ?? '',
            itemName: x.itemName ?? x.ItemName ?? '',
            colorName: x.colorName ?? x.ColorName ?? '',
            dia: x.dia ?? x.Dia ?? '',
            gsm: x.gsm ?? x.GSM ?? x.Gsm ?? '',
            batchLot: x.batchLot ?? x.BatchLot ?? '',
            processName: x.processName ?? x.ProcessName ?? '',
            qty: Number(x.qty ?? x.Qty ?? 0),
            rate: Number(x.rate ?? x.Rate ?? 0),
            amount: Number(x.amount ?? x.Amount ?? 0),
            remarks: x.remarks ?? x.Remarks ?? ''
          }));
          this.isLoading = false;
          this.viewed = true;
          if (!this.rows.length) this.toastr.info('No bills found');
        },
        error: () => { this.isLoading = false; this.toastr.error('Failed to load dashboard'); }
      });
  }

  get filtered(): BillRow[] {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.rows;
    return this.rows.filter(r => [
      this.datePipe.transform(r.billDate, 'd-MMM-yy'), r.billedToUnitName, r.billNo, r.challanNo, r.buyerName,
      r.styleName, r.itemName, r.colorName, r.dia, r.gsm, r.batchLot, r.processName, r.remarks
    ].some(v => String(v ?? '').toLowerCase().includes(q)));
  }

  get totalQty(): number { return this.filtered.reduce((s, r) => s + r.qty, 0); }
  get totalAmount(): number { return this.filtered.reduce((s, r) => s + r.amount, 0); }

  onClear(): void {
    this.filter = this.defaultFilter();
    this.rows = [];
    this.search = '';
    this.viewed = false;
    this.loadBillNos();
  }

  // ===================== INVOICE =====================
  openInvoice(r: BillRow): void {
    const tab = window.open('', '_blank');
    this.service.showReport({
      ReportName: this.isFabric ? 'Wash Bill Invoice Fabric' : 'Wash Bill Invoice Garments',
      Type: 'PDF',
      GenerateNumber: String(r.billId)
    }).subscribe({
      next: res => {
        if (!res?.url) { tab?.close(); this.toastr.error('Invoice could not be created'); return; }
        const viewer = this.router.serializeUrl(
          this.router.createUrlTree(['/mascowash/report-view'], { queryParams: { url: res.url } }));
        if (tab) tab.location.href = viewer; else window.open(viewer, '_blank');
      },
      error: err => {
        tab?.close();
        this.toastr.error(typeof err?.error === 'string' ? err.error : 'Invoice could not be created');
      }
    });
  }

  // ===================== EXPORT =====================
  private get exportHeaders(): string[] {
    return ['Date', 'Billed To Unit', 'Bill No', 'Challan No', 'Buyer', 'Style', 'Item Name', 'Color',
      ...(this.isFabric ? ['Dia', 'GSM', 'Batch / Lot'] : []),
      'Process', `Quantity in ${this.qtyLabel}`, `Rate Per ${this.qtyLabel} in Tk`, 'Amount (Tk)', 'Remarks'];
  }

  private exportValues(r: BillRow): (string | number)[] {
    return [this.datePipe.transform(r.billDate, 'd-MMM-yy') || '', r.billedToUnitName, r.billNo, r.challanNo,
      r.buyerName, r.styleName, r.itemName, r.colorName,
      ...(this.isFabric ? [r.dia, r.gsm, r.batchLot] : []),
      r.processName, r.qty, r.rate, r.amount, r.remarks];
  }

  exportExcel(): void {
    const data = this.filtered;
    if (!data.length) { this.toastr.warning('Nothing to export'); return; }
    const headers = this.exportHeaders;
    const aoa: (string | number)[][] = [headers, ...data.map(r => this.exportValues(r))];
    const total = Array(headers.length).fill('');
    total[0] = 'Grand Total';
    total[headers.length - 4] = +this.totalQty.toFixed(2);
    total[headers.length - 2] = +this.totalAmount.toFixed(2);
    aoa.push(total);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = headers.map(h => ({ wch: Math.max(10, h.length + 2) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, this.isFabric ? 'Wash Bill (Fabric)' : 'Wash Bill (Garments)');
    XLSX.writeFile(wb, `Wash_Bill_${this.isFabric ? 'Fabric' : 'Garments'}_${this.datePipe.transform(new Date(), 'yyyyMMdd_HHmm')}.xlsx`);
  }

  exportPdf(): void {
    const data = this.filtered;
    if (!data.length) { this.toastr.warning('Nothing to export'); return; }

    const left: PdfColumn['align'] = 'left', center: PdfColumn['align'] = 'center', right: PdfColumn['align'] = 'right';
    const columns: PdfColumn[] = this.exportHeaders.map((h, i, all) => ({
      header: h,
      align: i === 0 || h === 'Bill No' || h === 'Challan No' || h === 'Dia' || h === 'GSM' ? center
        : i >= all.length - 4 && i < all.length - 1 ? right : left,
      minWidth: i === 0 ? 14 : undefined
    }));
    const n = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const rows: PdfRow[] = data.map(r => ({
      cells: this.exportValues(r).map((v, i, all) =>
        typeof v === 'number' && i >= all.length - 4 ? n(v) : v) as PdfCell[]
    }));
    const labelSpan = this.exportHeaders.length - 4;
    const unit = this.billedUnitList.find(u => u.value === this.filter.billedToUnitId)?.label;
    const billNo = this.billNoList.find(b => b.value === this.filter.billId)?.label;

    this.pdf.export({
      title: 'Wash Bill Dashboard',
      subtitle: this.isFabric ? 'Fabric (Kg)' : 'Garments (Dzn)',
      company: 'CONCEPT KNITTING LTD.',
      meta: [
        { label: 'Period', value: `${this.datePipe.transform(this.filter.fromDate, 'd MMM yyyy')} - ${this.datePipe.transform(this.filter.toDate, 'd MMM yyyy')}` },
        { label: 'Bill No', value: billNo },
        { label: 'Billed To', value: unit },
        { label: 'Search', value: this.search.trim() || null }
      ],
      columns,
      rows,
      footRows: [[{ content: 'Grand Total:', colSpan: labelSpan, align: 'right' }, n(this.totalQty), '', n(this.totalAmount), '']],
      fileName: this.isFabric ? 'Wash_Bill_Fabric' : 'Wash_Bill_Garments'
    })
      .then(() => this.toastr.success('PDF exported successfully'))
      .catch(() => this.toastr.error('Failed to export PDF'));
  }

  trackByIndex(i: number): number { return i; }

  // ===================== HELPERS =====================
  private defaultFilter() {
    const t = new Date();
    const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return {
      fromDate: new Date(t.getFullYear(), t.getMonth(), 1) as Date | null,
      toDate: today as Date | null,
      billId: null as number | null,
      billedToUnitId: null as number | null
    };
  }

  private d(v: Date): string {
    return this.datePipe.transform(v, 'yyyy-MM-dd')!;
  }
}
