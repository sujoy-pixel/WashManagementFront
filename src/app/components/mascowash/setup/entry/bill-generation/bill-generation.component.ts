import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsDatepickerModule, BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { WashSetupService } from '../../../services/washsetup.service';

interface DropdownItem { label: string; value: number; }

interface ChallanTile {
  challanId: number;
  challanNo: string;
  challanDate: Date;
  lineCount: number;
  totalQty: number;
  totalAmount: number;
  missingRateLines: number;
}

interface BillLine {
  dispatchDetailId: number;
  buyerName: string;
  jobName: string;
  orderName: string;
  styleName: string;
  itemName: string;
  colorName: string;
  dia: string;
  gsm: string;
  batchLot: string;
  processName: string;
  qty: number;
  rate: number | null;
  amount: number;
  isRateMissing: boolean;
  remarks: string;
}

/**
 * Wash Bill Generation (BRD 2).
 *  Billed To Unit + Date -> unbilled delivery challans (tiles) -> Preview (rate from Bill Setup)
 *  -> Remarks per line -> Generate Bill (one bill = one challan).
 *  Garments: Qty in Dzn, rate per Dzn.  Fabric: Qty in Kg, rate per Kg, + Dia / GSM / Batch-Lot.
 */
@Component({
  selector: 'app-bill-generation',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, BsDatepickerModule],
  providers: [DatePipe],
  templateUrl: './bill-generation.component.html',
  styleUrls: ['./bill-generation.component.scss']
})
export class BillGenerationComponent implements OnInit {

  /** billing (wash) unit - Concept Knitting Ltd. (Wash Unit) */
  readonly unitId = 60;

  mode: 'G' | 'F' = 'G';

  filter = {
    billedToUnitId: null as number | null,
    date: this.today() as Date | null,
    challanId: null as number | null
  };

  billedToList: DropdownItem[] = [];
  challans: ChallanTile[] = [];
  challanSearch = '';
  selected: ChallanTile | null = null;
  lines: BillLine[] = [];

  isLoading = false;
  isPreviewLoading = false;
  isGenerating = false;
  searched = false;

  bsConfig: Partial<BsDatepickerConfig> = {
    dateInputFormat: 'DD-MMM-YYYY',
    containerClass: 'theme-dark-blue',
    showWeekNumbers: false
  };

  constructor(
    private service: WashSetupService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadBilledToUnits();
  }

  get isFabric(): boolean { return this.mode === 'F'; }
  get qtyLabel(): string { return this.isFabric ? 'Kg' : 'Dzn'; }

  setMode(m: 'G' | 'F'): void {
    if (this.mode === m) return;
    this.mode = m;
    this.filter.billedToUnitId = null;
    this.resetResults();
    this.loadBilledToUnits();
  }

  // ===================== FILTERS =====================
  private loadBilledToUnits(): void {
    this.service.getBillBilledToUnits(this.unitId, this.mode).subscribe({
      next: res => {
        this.billedToList = (res || []).map((x: any) => ({
          label: x.DisplayName ?? x.displayName,
          value: Number(x.ID ?? x.id)
        }));
        if (this.billedToList.length === 1) this.filter.billedToUnitId = this.billedToList[0].value;
      },
      error: () => this.toastr.error('Failed to load units')
    });
  }

  onFilterChange(): void {
    this.resetResults();
  }

  /** Challan No dropdown = the challans already loaded */
  challanOptions: DropdownItem[] = [];

  onSearch(): void {
    if (!this.filter.billedToUnitId || !this.filter.date) {
      this.toastr.warning('Select Billed To Unit and Date');
      return;
    }
    const keepChallan = this.filter.challanId;
    this.isLoading = true;
    this.selected = null;
    this.lines = [];

    this.service.getBillChallans(this.unitId, this.mode, this.filter.billedToUnitId, this.toApiDate(this.filter.date))
      .subscribe({
        next: res => {
          this.challans = (res || []).map((x: any) => ({
            challanId: Number(x.challanId ?? x.ChallanId),
            challanNo: x.challanNo ?? x.ChallanNo ?? '',
            challanDate: new Date(x.challanDate ?? x.ChallanDate),
            lineCount: Number(x.lineCount ?? x.LineCount ?? 0),
            totalQty: Number(x.totalQty ?? x.TotalQty ?? 0),
            totalAmount: Number(x.totalAmount ?? x.TotalAmount ?? 0),
            missingRateLines: Number(x.missingRateLines ?? x.MissingRateLines ?? 0)
          }));
          this.challanOptions = this.challans.map(c => ({ value: c.challanId, label: c.challanNo }));
          this.isLoading = false;
          this.searched = true;

          const pick = this.challans.find(c => c.challanId === keepChallan)
            ?? (this.challans.length === 1 ? this.challans[0] : null);
          if (pick) this.selectChallan(pick);
          else this.filter.challanId = null;
        },
        error: () => { this.isLoading = false; this.toastr.error('Failed to load challans'); }
      });
  }

  onChallanDropdownChange(): void {
    const c = this.challans.find(x => x.challanId === this.filter.challanId);
    if (c) this.selectChallan(c);
  }

  get filteredChallans(): ChallanTile[] {
    const q = this.challanSearch.trim().toLowerCase();
    return q ? this.challans.filter(c => c.challanNo.toLowerCase().includes(q)) : this.challans;
  }

  // ===================== PREVIEW =====================
  selectChallan(c: ChallanTile): void {
    this.selected = c;
    this.filter.challanId = c.challanId;
    this.loadPreview();
  }

  loadPreview(): void {
    if (!this.selected) return;
    this.isPreviewLoading = true;
    this.service.getBillPreview(this.unitId, this.mode, this.selected.challanId).subscribe({
      next: res => {
        this.lines = (res || []).map((x: any) => ({
          dispatchDetailId: Number(x.dispatchDetailId ?? x.DispatchDetailId),
          buyerName: x.buyerName ?? x.BuyerName ?? '',
          jobName: x.jobName ?? x.JobName ?? '',
          orderName: x.orderName ?? x.OrderName ?? '',
          styleName: x.styleName ?? x.StyleName ?? '',
          itemName: x.itemName ?? x.ItemName ?? '',
          colorName: x.colorName ?? x.ColorName ?? '',
          dia: x.dia ?? x.Dia ?? '',
          gsm: x.gsm ?? x.GSM ?? x.Gsm ?? '',
          batchLot: x.batchLot ?? x.BatchLot ?? '',
          processName: x.processName ?? x.ProcessName ?? '',
          qty: Number(x.qty ?? x.Qty ?? 0),
          rate: (x.rate ?? x.Rate) == null ? null : Number(x.rate ?? x.Rate),
          amount: Number(x.amount ?? x.Amount ?? 0),
          isRateMissing: !!(x.isRateMissing ?? x.IsRateMissing),
          remarks: ''
        }));
        this.isPreviewLoading = false;
      },
      error: () => { this.isPreviewLoading = false; this.toastr.error('Failed to load preview'); }
    });
  }

  get totalQty(): number { return this.lines.reduce((s, l) => s + l.qty, 0); }
  get totalAmount(): number { return this.lines.reduce((s, l) => s + l.amount, 0); }
  get missingRateCount(): number { return this.lines.filter(l => l.isRateMissing).length; }
  get colCount(): number { return this.isFabric ? 15 : 12; }

  // ===================== GENERATE =====================
  onGenerate(): void {
    if (!this.selected || !this.lines.length) return;
    if (this.missingRateCount) {
      this.toastr.warning(`Rate missing for ${this.missingRateCount} line(s). Set it in Wash Bill Setup first.`);
      return;
    }

    Swal.fire({
      title: 'Generate Bill?',
      html: `Challan <b>${this.selected.challanNo}</b><br>` +
            `${this.lines.length} line(s) &middot; ${this.totalQty.toFixed(2)} ${this.qtyLabel} &middot; ` +
            `Tk ${this.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0f2a44',
      confirmButtonText: 'Generate'
    }).then(r => {
      if (!r.isConfirmed) return;

      this.isGenerating = true;
      this.service.generateBill({
        unitId: this.unitId,
        billType: this.mode,
        challanId: this.selected!.challanId,
        billDate: this.toApiDate(this.today()),
        remarks: this.lines
          .filter(l => l.remarks?.trim())
          .map(l => ({ dispatchDetailId: l.dispatchDetailId, remarks: l.remarks.trim() }))
      }).subscribe({
        next: res => {
          this.isGenerating = false;
          const ok = res?.succeeded ?? res?.Succeeded ?? (res?.resultCode ?? res?.ResultCode) === 1;
          if (ok) {
            const billId = Number(res?.billId ?? res?.BillId);
            const billType = this.mode;
            Swal.fire({
              title: 'Bill Generated',
              html: `Bill No: <b>${res?.billNo ?? res?.BillNo}</b>`,
              icon: 'success',
              showCancelButton: true,
              confirmButtonColor: '#0f2a44',
              confirmButtonText: '<i class="fa fa-print"></i> Print Invoice',
              cancelButtonText: 'Close'
            }).then(p => { if (p.isConfirmed && billId) this.printInvoice(billId, billType); });
            this.filter.challanId = null;
            this.onSearch();   // billed challan drops off the list
          } else {
            Swal.fire({ title: 'Not generated', text: res?.message ?? res?.Message ?? 'Generate failed', icon: 'error' });
          }
        },
        error: err => {
          this.isGenerating = false;
          this.toastr.error(err?.error?.message ?? err?.error?.title ?? 'Generate failed');
        }
      });
    });
  }

  // ===================== INVOICE =====================
  /** Opens the tab inside the click (avoids the popup blocker), then points it at the rendered PDF. */
  printInvoice(billId: number, billType: 'G' | 'F' = this.mode): void {
    const tab = window.open('', '_blank');
    this.service.showReport({
      ReportName: billType === 'F' ? 'Wash Bill Invoice Fabric' : 'Wash Bill Invoice Garments',
      Type: 'PDF',
      GenerateNumber: String(billId)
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

  onClear(): void {
    this.filter = { billedToUnitId: this.billedToList.length === 1 ? this.billedToList[0].value : null, date: this.today(), challanId: null };
    this.resetResults();
  }

  private resetResults(): void {
    this.challans = [];
    this.challanOptions = [];
    this.challanSearch = '';
    this.selected = null;
    this.lines = [];
    this.searched = false;
    this.filter.challanId = null;
  }

  trackByChallan(_: number, c: ChallanTile): number { return c.challanId; }
  trackByLine(_: number, l: BillLine): number { return l.dispatchDetailId; }

  private today(): Date {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  private toApiDate(d: Date): string {
    return this.datePipe.transform(d, 'yyyy-MM-dd')!;
  }
}
