import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { BsDatepickerModule, BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { WashSetupService } from '../../../services/washsetup.service';

interface DropdownItem { label: string; value: number; }

interface StyleColorPair { styleId: number; styleName: string; colorId: number; colorName: string; }

/** Garments grid row (rate per Dzn). */
interface GarmentsRateRow {
  id: number | null;
  styleId: number | null;
  colorId: number | null;
  processIds: number[];
  currencyCode: string;
  effectiveDate: Date | null;
  ratePerDzn: number | null;
}

/** Fabric list row (rate per Kg). */
interface FabricRateRow {
  id: number;
  unitId: number;
  unitName: string;
  processId: number;
  processName: string;
  currencyCode: string;
  effectiveDate: Date;
  ratePerKg: number;
  isActive: boolean;
}

/**
 * Wash Bill Setup (BRD 1.1 / 1.2).
 *  Garments : rate per Dozen by Unit + Buyer + Style + Color + Process(es); grid with Duplicate / Add / Delete.
 *  Fabric   : rate per Kg by Unit + Process; form + list with Edit / Delete.
 *  Currency defaults to BDT, Effective Date to today (editable).
 */
@Component({
  selector: 'app-bill-setup',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, BsDatepickerModule],
  providers: [DatePipe],
  templateUrl: './bill-setup.component.html',
  styleUrls: ['./bill-setup.component.scss']
})
export class BillSetupComponent implements OnInit {

  private readonly defaultUnitId = 60;   // Concept Knitting Ltd. (Wash Unit)

  mode: 'G' | 'F' = 'G';

  unitList: DropdownItem[] = [];
  buyerList: DropdownItem[] = [];
  processList: DropdownItem[] = [];
  currencyList = [{ label: 'BDT', value: 'BDT' }, { label: 'USD', value: 'USD' }];

  bsConfig: Partial<BsDatepickerConfig> = {
    dateInputFormat: 'DD-MMM-YYYY',
    containerClass: 'theme-dark-blue',
    showWeekNumbers: false
  };

  // ---------- Garments ----------
  g = { unitId: null as number | null, buyerId: null as number | null };
  private pairs: StyleColorPair[] = [];
  styleList: DropdownItem[] = [];
  gRows: GarmentsRateRow[] = [];
  gSearch = '';
  gLoaded = false;
  private gLoadedState = '';

  // ---------- Fabric ----------
  f = this.emptyFabricForm();
  fRows: FabricRateRow[] = [];
  fSearch = '';

  isLoading = false;
  isSaving = false;

  constructor(
    private service: WashSetupService,
    private toastr: ToastrService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadUnits();
    this.loadProcesses();
  }

  // ===================== COMMON =====================
  setMode(m: 'G' | 'F'): void {
    if (this.mode === m) return;
    this.mode = m;
    if (m === 'F' && !this.fRows.length) this.loadFabric();
  }

  private loadUnits(): void {
    this.service.GetUnitName().subscribe({
      next: res => {
        this.unitList = (res || []).map((x: any) => ({
          label: x.DisplayName ?? x.displayName,
          value: Number(x.ID ?? x.id)
        }));
        if (this.unitList.some(u => u.value === this.defaultUnitId)) {
          this.g.unitId = this.defaultUnitId;
          this.f.unitId = this.defaultUnitId;
          this.loadBuyers();
        }
      },
      error: () => this.toastr.error('Failed to load units')
    });
  }

  private loadProcesses(): void {
    this.service.GetProcessNameDDL().subscribe({
      next: res => {
        this.processList = (res || []).map((x: any) => ({
          label: x.DisplayName ?? x.displayName,
          value: Number(x.ID ?? x.id)
        }));
      },
      error: () => this.toastr.error('Failed to load processes')
    });
  }

  unitName(id: number | null): string {
    return this.unitList.find(u => u.value === id)?.label ?? '';
  }

  buyerName(id: number | null): string {
    return this.buyerList.find(b => b.value === id)?.label ?? '';
  }

  // ===================== GARMENTS =====================
  onGUnitChange(): void {
    this.g.buyerId = null;
    this.buyerList = [];
    this.resetGarmentsGrid();
    if (this.g.unitId) this.loadBuyers();
  }

  private loadBuyers(): void {
    // same "buyers received in the unit" list as Order Close
    this.service.getOrderCloseBuyers(this.g.unitId!).subscribe({
      next: res => {
        this.buyerList = (res || []).map((x: any) => ({
          label: x.DisplayName ?? x.displayName,
          value: Number(x.ID ?? x.id)
        }));
        if (this.buyerList.length === 1) this.g.buyerId = this.buyerList[0].value;
      },
      error: () => this.toastr.error('Failed to load buyers')
    });
  }

  onGBuyerChange(): void {
    this.resetGarmentsGrid();
  }

  onGSearch(): void {
    if (!this.g.unitId || !this.g.buyerId) {
      this.toastr.warning('Select Unit and Buyer');
      return;
    }
    this.isLoading = true;
    // style/color pairs first, then the saved rates
    this.service.getBillRateStyleColors(this.g.unitId, this.g.buyerId).subscribe({
      next: pairs => {
        this.pairs = (pairs || []).map((x: any) => ({
          styleId: Number(x.styleId ?? x.StyleId),
          styleName: x.styleName ?? x.StyleName ?? '',
          colorId: Number(x.colorId ?? x.ColorId),
          colorName: x.colorName ?? x.ColorName ?? ''
        }));
        this.rebuildLookups();
        this.loadGarmentsRates();
      },
      error: () => { this.isLoading = false; this.toastr.error('Failed to load styles / colors'); }
    });
  }

  private loadGarmentsRates(): void {
    this.service.getBillRatesGarments(this.g.unitId!, this.g.buyerId!).subscribe({
      next: res => {
        this.gRows = (res || []).map((x: any) => {
          // saved rows may hold a style/color no longer received - keep them selectable
          const styleId = Number(x.styleId ?? x.StyleId);
          const colorId = Number(x.colorId ?? x.ColorId);
          if (!this.pairs.some(p => p.styleId === styleId && p.colorId === colorId)) {
            this.pairs.push({
              styleId, colorId,
              styleName: x.styleName ?? x.StyleName ?? String(styleId),
              colorName: x.colorName ?? x.ColorName ?? String(colorId)
            });
          }
          return {
            id: Number(x.id ?? x.Id),
            styleId,
            colorId,
            processIds: String(x.processIds ?? x.ProcessIds ?? '')
              .split(',').map(s => Number(s.trim())).filter(n => !isNaN(n) && n > 0),
            currencyCode: x.currencyCode ?? x.CurrencyCode ?? 'BDT',
            effectiveDate: new Date(x.effectiveDate ?? x.EffectiveDate),
            ratePerDzn: Number(x.ratePerDzn ?? x.RatePerDzn)
          } as GarmentsRateRow;
        });
        this.rebuildLookups();
        if (!this.gRows.length) this.gRows.push(this.newGarmentsRow());
        this.gLoaded = true;
        this.gLoadedState = this.garmentsState();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; this.toastr.error('Failed to load rates'); }
    });
  }

  /** cached per style so ng-select gets a stable array */
  private colorMap = new Map<number, DropdownItem[]>();
  private readonly noColors: DropdownItem[] = [];

  colorsFor(row: GarmentsRateRow): DropdownItem[] {
    return (row.styleId && this.colorMap.get(row.styleId)) || this.noColors;
  }

  private rebuildLookups(): void {
    this.styleList = this.distinct(this.pairs.map(p => ({ value: p.styleId, label: p.styleName })));
    this.colorMap.clear();
    for (const s of this.styleList) {
      this.colorMap.set(s.value, this.distinct(this.pairs
        .filter(p => p.styleId === s.value)
        .map(p => ({ value: p.colorId, label: p.colorName }))));
    }
  }

  onRowStyleChange(row: GarmentsRateRow): void {
    if (row.colorId && !this.colorsFor(row).some(c => c.value === row.colorId)) row.colorId = null;
    const colors = this.colorsFor(row);
    if (!row.colorId && colors.length === 1) row.colorId = colors[0].value;
  }

  /** rows shown after the Global Search filter (index kept for actions) */
  get gFiltered(): { row: GarmentsRateRow; index: number }[] {
    const q = this.gSearch.trim().toLowerCase();
    const all = this.gRows.map((row, index) => ({ row, index }));
    if (!q) return all;
    return all.filter(({ row }) => [
      this.styleList.find(s => s.value === row.styleId)?.label,
      this.colorsFor(row).find(c => c.value === row.colorId)?.label,
      this.processText(row.processIds),
      row.currencyCode,
      row.ratePerDzn
    ].some(v => String(v ?? '').toLowerCase().includes(q)));
  }

  processText(ids: number[]): string {
    return (ids || []).map(id => this.processList.find(p => p.value === id)?.label ?? id).join(' + ');
  }

  addRow(index: number): void {
    this.gRows.splice(index + 1, 0, this.newGarmentsRow());
  }

  duplicateRow(index: number): void {
    const src = this.gRows[index];
    this.gRows.splice(index + 1, 0, {
      ...src,
      id: null,
      processIds: [...src.processIds],
      effectiveDate: this.today()
    });
  }

  deleteRow(index: number): void {
    this.gRows.splice(index, 1);
    if (!this.gRows.length) this.gRows.push(this.newGarmentsRow());
  }

  get gHasChanges(): boolean {
    return this.gLoaded && this.garmentsState() !== this.gLoadedState;
  }

  onGSave(): void {
    if (!this.g.unitId || !this.g.buyerId) { this.toastr.warning('Select Unit and Buyer'); return; }

    // ignore completely empty rows
    const rows = this.gRows.filter(r => r.styleId || r.colorId || r.processIds.length || r.ratePerDzn != null);

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.styleId || !r.colorId || !r.processIds.length || !r.effectiveDate
          || r.ratePerDzn == null || isNaN(Number(r.ratePerDzn)) || Number(r.ratePerDzn) < 0) {
        this.toastr.warning(`Row ${this.gRows.indexOf(r) + 1}: Style, Color, Process, Effective Date and Rate are required`);
        return;
      }
    }

    const keys = rows.map(r => [r.styleId, r.colorId, this.processKey(r.processIds), this.toApiDate(r.effectiveDate!)].join('|'));
    if (new Set(keys).size !== keys.length) {
      this.toastr.warning('Same Style + Color + Process + Effective Date is entered more than once');
      return;
    }

    const payload = {
      unitId: this.g.unitId,
      buyerId: this.g.buyerId,
      rows: rows.map(r => ({
        id: r.id,
        styleId: r.styleId,
        colorId: r.colorId,
        processIds: this.processKey(r.processIds),
        currencyCode: r.currencyCode || 'BDT',
        effectiveDate: this.toApiDate(r.effectiveDate!),
        ratePerDzn: Number(r.ratePerDzn)
      }))
    };

    this.isSaving = true;
    this.service.saveBillRatesGarments(payload).subscribe({
      next: res => {
        this.isSaving = false;
        if (res?.succeeded ?? res?.Succeeded) {
          this.toastr.success(res?.message ?? res?.Message ?? 'Saved');
          this.loadGarmentsRates();
        } else {
          this.toastr.error((res?.errors ?? res?.Errors)?.[0] ?? 'Save failed');
        }
      },
      error: err => {
        this.isSaving = false;
        this.toastr.error(err?.error?.errors?.[0] ?? err?.error?.title ?? 'Save failed');
      }
    });
  }

  onGRefresh(): void {
    if (this.g.unitId && this.g.buyerId) this.onGSearch();
  }

  onGCancel(): void {
    this.g.buyerId = this.buyerList.length === 1 ? this.buyerList[0].value : null;
    this.gSearch = '';
    this.resetGarmentsGrid();
  }

  private resetGarmentsGrid(): void {
    this.pairs = [];
    this.styleList = [];
    this.colorMap.clear();
    this.gRows = [];
    this.gLoaded = false;
    this.gLoadedState = '';
  }

  private newGarmentsRow(): GarmentsRateRow {
    return { id: null, styleId: null, colorId: null, processIds: [], currencyCode: 'BDT', effectiveDate: this.today(), ratePerDzn: null };
  }

  /** sorted ids -> "3,7" so the same combination is always the same key */
  private processKey(ids: number[]): string {
    return [...ids].sort((a, b) => a - b).join(',');
  }

  private garmentsState(): string {
    return JSON.stringify(this.gRows.map(r => [
      r.id, r.styleId, r.colorId, this.processKey(r.processIds), r.currencyCode,
      r.effectiveDate ? this.toApiDate(r.effectiveDate) : null, r.ratePerDzn
    ]));
  }

  trackByIndex(_: number, item: { index: number }): number { return item.index; }

  // ===================== FABRIC =====================
  loadFabric(): void {
    this.isLoading = true;
    this.service.getBillRatesFabric(this.f.unitId).subscribe({
      next: res => {
        this.fRows = (res || []).map((x: any) => ({
          id: Number(x.id ?? x.Id),
          unitId: Number(x.unitId ?? x.UnitId),
          unitName: x.unitName ?? x.UnitName ?? '',
          processId: Number(x.processId ?? x.ProcessId),
          processName: x.processName ?? x.ProcessName ?? '',
          currencyCode: x.currencyCode ?? x.CurrencyCode ?? 'BDT',
          effectiveDate: new Date(x.effectiveDate ?? x.EffectiveDate),
          ratePerKg: Number(x.ratePerKg ?? x.RatePerKg),
          isActive: !!(x.isActive ?? x.IsActive)
        }));
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; this.toastr.error('Failed to load fabric rates'); }
    });
  }

  get fFiltered(): FabricRateRow[] {
    const q = this.fSearch.trim().toLowerCase();
    if (!q) return this.fRows;
    return this.fRows.filter(r => [
      r.unitName, r.processName, r.currencyCode, r.ratePerKg,
      this.datePipe.transform(r.effectiveDate, 'd-MMM-yy'), r.isActive ? 'active' : 'inactive'
    ].some(v => String(v ?? '').toLowerCase().includes(q)));
  }

  editFabric(r: FabricRateRow): void {
    this.f = {
      id: r.id,
      unitId: r.unitId,
      processId: r.processId,
      effectiveDate: new Date(r.effectiveDate),
      currencyCode: r.currencyCode,
      ratePerKg: r.ratePerKg,
      isActive: r.isActive
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteFabric(r: FabricRateRow): void {
    Swal.fire({
      title: 'Delete rate?',
      text: `${r.processName} - ${r.ratePerKg} ${r.currencyCode}/Kg`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Delete'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.service.deleteBillRateFabric(r.id).subscribe({
        next: res => {
          if (res?.succeeded ?? res?.Succeeded) {
            this.toastr.success(res?.message ?? res?.Message ?? 'Deleted');
            if (this.f.id === r.id) this.onFCancel();
            this.loadFabric();
          } else {
            this.toastr.error((res?.errors ?? res?.Errors)?.[0] ?? 'Delete failed');
          }
        },
        error: () => this.toastr.error('Delete failed')
      });
    });
  }

  onFSave(): void {
    const f = this.f;
    if (!f.unitId || !f.processId || !f.effectiveDate || !f.currencyCode
        || f.ratePerKg == null || isNaN(Number(f.ratePerKg)) || Number(f.ratePerKg) < 0) {
      this.toastr.warning('Unit, Process, Effective Date, Currency and Rate are required');
      return;
    }

    this.isSaving = true;
    this.service.saveBillRateFabric({
      id: f.id,
      unitId: f.unitId,
      processId: f.processId,
      currencyCode: f.currencyCode,
      effectiveDate: this.toApiDate(f.effectiveDate),
      ratePerKg: Number(f.ratePerKg),
      isActive: f.isActive
    }).subscribe({
      next: res => {
        this.isSaving = false;
        if (res?.succeeded ?? res?.Succeeded) {
          this.toastr.success(res?.message ?? res?.Message ?? 'Saved');
          this.onFCancel();
          this.loadFabric();
        } else {
          this.toastr.error((res?.errors ?? res?.Errors)?.[0] ?? 'Save failed');
        }
      },
      error: err => {
        this.isSaving = false;
        this.toastr.error(err?.error?.errors?.[0] ?? err?.error?.title ?? 'Save failed');
      }
    });
  }

  onFRefresh(): void {
    this.loadFabric();
  }

  onFCancel(): void {
    const unitId = this.f.unitId;
    this.f = this.emptyFabricForm();
    this.f.unitId = unitId;
  }

  private emptyFabricForm() {
    return {
      id: null as number | null,
      unitId: null as number | null,
      processId: null as number | null,
      effectiveDate: this.today() as Date | null,
      currencyCode: 'BDT',
      ratePerKg: null as number | null,
      isActive: true
    };
  }

  // ===================== HELPERS =====================
  private distinct(items: DropdownItem[]): DropdownItem[] {
    const seen = new Set<number>();
    return items
      .filter(i => !seen.has(i.value) && seen.add(i.value))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  private today(): Date {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  /** local date -> yyyy-MM-dd (no UTC shift) */
  private toApiDate(d: Date): string {
    return this.datePipe.transform(d, 'yyyy-MM-dd')!;
  }
}
