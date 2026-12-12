//import { HttpClient } from '@angular/common/http';
import { HttpClient, HttpParams } from '@angular/common/http';

import { Injectable } from '@angular/core';
import { TokenService } from 'src/app/shared/services/token.service';
import { environment } from 'src/environments/environment';

//import { CreateSchoolComponent } from "../schoolnames/create-school/create-school.component";
import { Observable } from 'rxjs';
import { User } from '../../forms/form-validation/user.module';

@Injectable({
  providedIn: 'root',
})
export class WashSetupService {
  // baseUrl = environment.apiUrl + "school/";           VMS/CreateVmsEntrySave
  // baseUrl_ = this.baseUrl.replace(/[?&]$/, "");

  baseUrl = environment.apiUrl;
  baseUrl_ = this.baseUrl.replace(/[?&]$/, '');

  /** One-time signed GatePass login link for the current Wash user (single sign-on). */
  getGatePassSsoUrl(returnUrl: string): Observable<{ url: string }> {
    return this.http.get<{ url: string }>(
      this.baseUrl_ + 'GatePassSso/Url?returnUrl=' + encodeURIComponent(returnUrl),
      { headers: this.token.headerToken() }      // login token - the API endpoint is [Authorize]
    );
  }

  constructor(private http: HttpClient, private token: TokenService) { }

  GetBuyerName(Id: number): Observable<any> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetBuyerList?Id=' + Id,
      {
        headers: this.token.headerToken(),
      }
    );
  }

  TypeofInspectionService(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveTypeofInspection', obj, {
      headers: this.token.headerToken(),
    });
  }

  getAllTypeofInspection() {
    return this.http.get(this.baseUrl_ + 'Setup/GetTypeofInspectionData', {
      headers: this.token.headerToken(),
    });
  }




  saveInspectionAreaEntry(obj: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveInspectionArea',
      obj,
      { headers: this.token.headerToken() }
    );
  }

  getInspectionAreaLists() {
    return this.http.get(this.baseUrl_ + 'Setup/GetInspectionAreaData', {
      headers: this.token.headerToken(),
    });
  }



  deleteInspectionArea(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveInspectionArea', obj, {
      headers: this.token.headerToken(),
    });


  }



  saveProcessNameEntryData(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveProcessNameEntry', obj, {
      headers: this.token.headerToken(),
    });
  }

  GetUnitName(): Observable<any> {
    return this.http.get<any[]>(this.baseUrl_ + 'Common/GetUnitName', {
      headers: this.token.headerToken(),
    });
  }
  GetProcessNameEntryList(): Observable<any> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetProcessNameEntryData',
      {
        headers: this.token.headerToken(),
      }
    );
  }
  deleteProcessNameEntry(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveProcessNameEntry', obj, {
      headers: this.token.headerToken(),
    });
  }

  GetOperationNameEntryList(): Observable<any> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetOperationNameEntryData',
      {
        headers: this.token.headerToken(),
      }
    );
  }
  saveOperationNameEntryData(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveOperationNameEntry', obj, {
      headers: this.token.headerToken(),
    });
  }

  deleteOperationNameEntry(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveOperationNameEntry', obj, {
      headers: this.token.headerToken(),
    });
  }


  // SAVE FAULT NAME
  saveFaultName(obj: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveFaultName',
      obj,
      { headers: this.token.headerToken() }
    );
  }

  // GET FAULT NAME LIST
  getFaultNameList() {
    return this.http.get(
      this.baseUrl_ + 'Setup/GetFaultNameData',
      { headers: this.token.headerToken() }
    );
  }

  // DELETE FAULT NAME
  deleteFaultName(obj: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveFaultName',
      obj,
      { headers: this.token.headerToken() }
    );
  }

  // GET FAULT HEAD DROPDOWN
  getFaultHeadList() {
    return this.http.get(
      this.baseUrl_ + 'Common/GetFaultHead',
      { headers: this.token.headerToken() }
    );
  }



  saveInspectionHeadEntryData(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveInspectionHead', obj, {
      headers: this.token.headerToken(),
    });
  }
  GetInspectionHeadList(): Observable<any> {
    return this.http.get<any[]>(this.baseUrl_ + 'Setup/GetInspectionHeadData', {
      headers: this.token.headerToken(),
    });
  }

  deleteInspectionHeadEntryData(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveInspectionHead', obj, {
      headers: this.token.headerToken(),
    });
  }

  saveFaultHeadEntryData(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveFaultHead', obj, {
      headers: this.token.headerToken(),
    });
  }
  GetFaultHeadList(): Observable<any> {
    return this.http.get<any[]>(this.baseUrl_ + 'Setup/GetFaultHeadData', {
      headers: this.token.headerToken(),
    });
  }

  deleteFaultHeadEntryData(obj: any) {
    return this.http.post(this.baseUrl_ + 'Setup/SaveFaultHead', obj, {
      headers: this.token.headerToken(),
    });
  }

  // load DDL For Operation
  GetOperationNameDDLs() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetOperationNameDDL',
      { headers: this.token.headerToken() }
    );
  }

  // ===== check single machine exists =====
  checkMachineExists(obj: {
    unitId: number;
    operationId: number;
    machineName: string;
  }) {
    return this.http.post(
      this.baseUrl_ + 'Setup/CheckMachineExists',
      obj,
      { headers: this.token.headerToken() }
    );
  }

  // ===== save master + details =====
  saveMachineMasterDetail(obj: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveMachineName',
      obj,
      { headers: this.token.headerToken() }
    );
  }

  // ===== final grid =====
  // getMachineMasterList() {
  //   return this.http.get(
  //     this.baseUrl_ + 'Setup/GetMachineMasterList',
  //     { headers: this.token.headerToken() }
  //   );
  // }
  getMachineMasterList(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl_ + 'Setup/GetMachineMasterList', {
      headers: this.token.headerToken()
    });
  }

  GetTrackingNoAuto() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetTrackingNo',
      { headers: this.token.headerToken() }
    );
  }

  GetBuyerNameDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetBuyerDDL',
      { headers: this.token.headerToken() }
    );
  }

  GetJobNoDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetJobDDL',
      { headers: this.token.headerToken() }
    );
  }

  GetStyleNoDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetStyleDDL',
      { headers: this.token.headerToken() }
    );
  }
  GetOrderNoDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetOrderDDL',
      { headers: this.token.headerToken() }
    );
  }
  GetFabricationDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetFabricationDDL',
      { headers: this.token.headerToken() }
    );
  }


  GetGSMDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetGSMDDL',
      { headers: this.token.headerToken() }
    );
  }
  GetDressPartDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetDressPart',
      { headers: this.token.headerToken() }
    );
  }

  GetUOMDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetUOM',
      { headers: this.token.headerToken() }
    );
  }
  getReceiveByTrackingNo(trackingNo: string): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + `Setup/GetReceiveByTrackingNo?trackingNo=${trackingNo}`,
      { headers: this.token.headerToken() }
    );
  }
  getReceiveByBatchNo(BatchNo: string): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + `Setup/GetReceiveByBatchNo?BatchNo=${BatchNo}`,
      { headers: this.token.headerToken() }
    );
  }
  GetInspectionTypeDdl(): Observable<any> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetTypeOfInspectionDDL',
      {
        headers: this.token.headerToken(),
      }
    );
  }
  GetInspectionHeadDdl(): Observable<any> {
    return this.http.get<any[]>(this.baseUrl_ + 'Common/GetInspectionHeadDDL', {
      headers: this.token.headerToken(),
    });
  }
  GetFaultHeadDdl(): Observable<any> {
    return this.http.get<any[]>(this.baseUrl_ + 'Common/GetFaultHeadDDL', {
      headers: this.token.headerToken(),
    });
  }
  saveReceiveOperation(data: any) {
    debugger;
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveTrackingNoReceive',
      data,
      { headers: this.token.headerToken() }
    );
  }
  getSearchData(
    unitId: number,
    receiveNo?: string,
    fromDate?: string,
    toDate?: string
  ): Observable<any[]> {

    let params = new HttpParams()
      .set('unitId', unitId.toString());

    if (receiveNo) {
      params = params.set('receiveNo', receiveNo);
    }

    if (fromDate) {
      params = params.set('fromDate', fromDate);
    }

    if (toDate) {
      params = params.set('toDate', toDate);
    }

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getSearchDataByReceiveNoOrDate',
      {
        headers: this.token.headerToken(),
        params: params
      }
    );
  }
  GetJobNoWithParameterDDL(data: any) {
    const params = new HttpParams()
      .set('unitId', data.unitId)
      .set('buyerId', data.buyerId);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetJobByUnitAndBuyerDDL',
      { headers: this.token.headerToken(), params }
    );
  }
  GetStyleNoWithParameterDDL(data: any) {
    debugger
    const params = new HttpParams()
      .set('unitId', data.unitId)
      .set('buyerId', data.buyerId)
      .set('jobId', data.jobId);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetStyleByUnitBuyerAndJobDDL',
      { headers: this.token.headerToken(), params }
    );
  }

  GetOrderNoWithParameterDDL(data: any) {
    const params = new HttpParams()
      .set('unitId', data.unitId)
      .set('buyerId', data.buyerId)
      .set('jobId', data.jobId)
      .set('styleId', data.styleId);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetOrderByUnitBuyerJobAndStyleDDL',
      { headers: this.token.headerToken(), params }
    );
  }
  getWashBatchPrepareGrid(data: any) {

    const params = new HttpParams()
      .set('unitId', data.unitId)
      .set('buyerId', data.buyerId)
      .set('jobId', data.jobId)
      .set('styleId', data.styleId)
      .set('orderId', data.orderId);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetWashBatchPrepareGrid',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }
  GetMachineNoDDL() {
    debugger;
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetMachineNoDDL',
      { headers: this.token.headerToken() }
    );
  }

  GetProcessNameDDL() {
    debugger;
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetProcessNameDDL',
      { headers: this.token.headerToken() }
    );
  }
  SaveWashPrepare(model: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveWashBatchPrepare',
      model,
      { headers: this.token.headerToken() }
    );
  }


  GetWashItemDeliveryList(data: any) {

    const params = new HttpParams()
      .set('unitId', data.unitId)
      .set('fromDate', data.fromDate)
      .set('toDate', data.toDate)
      .set('trackingBatchNo', data.trackingBatchNo);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetWashItemDeliveryList',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }

  SaveWashItemDelivery(model: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveWashItemDelivery',
      model,
      { headers: this.token.headerToken() }
    );
  }


  getFaultWiseList(data: any) {
    debugger;
    const params = new HttpParams()
      .set('inspectionTypeId', parseInt(data.inspectionTypeId))
      .set('inspectionHeadId', parseInt(data.inspectionHeadId))
      .set('faultHeadId', parseInt(data.faultHeadId));

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getFaultWiseList',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }

  saveFaultWiseValue(model: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveFaultWiseValue',
      model,
      { headers: this.token.headerToken() }
    );
  }

  getBatchPriorityList(data: any) {

    const params = new HttpParams()
      .set('unitId', Number(data.unitId))
      .set('date', String(data.date));   // must be string

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getBatchPriorityList',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }

  saveBatchPriorityBulk(model: any) {
    debugger;
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveBatchPriorityBulk',
      model,
      { headers: this.token.headerToken() }
    );
  }
  // getBatchWishQCDataList(batchNo: string) {
  //   debugger;
  //   const params = new HttpParams()
  //     .set('batchNo', batchNo);

  //   return this.http.get<any[]>(
  //     this.baseUrl_ + 'Setup/getBatchWishQCDataList',
  //     {
  //       headers: this.token.headerToken(),
  //       params
  //     }
  //   );
  // }

  getBatchWishQCDataList(batchNo: string) {
  const params = new HttpParams()
    .set('batchNo', batchNo);

  return this.http.get<any>(
    this.baseUrl_ + 'Setup/getBatchWishQCDataList',
    {
      headers: this.token.headerToken(),
      params
    }
  );
}
// saveQCData(model: any) {
//   const url = this.baseUrl_ + 'Setup/SaveQCData';

//   // ✅ Force Content-Type so ASP.NET binds [FromBody] correctly
//   const headers = this.token.headerToken()
//     .set('Content-Type', 'application/json');

//   console.log('POST URL:', url);
//   console.log('Headers:', headers);

//   return this.http.post(url, model, { headers });
// }
// saveQCData(model: any) {
//   const headers = this.token.headerToken();
//   const url = this.baseUrl_ + 'Setup/SaveQCData';

//   console.log('POST URL:', url);
//   console.log('Headers:', headers);

//   return this.http.post(url, model, { headers });
// }
  saveQCData(model: any) {
    debugger;
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveQCData',
      model,
      { headers: this.token.headerToken() }
    );
  }
  getBatchWishStartEndData(batchNo: string) {
    debugger;
    const params = new HttpParams()
      .set('batchNo', batchNo);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getBatchWishStartEndData',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }


  saveWashStartEnd(model: any) {
    debugger;
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveWashStartEndData',
      model,
      { headers: this.token.headerToken() }
    );
  }

  getStartEndOperationData(batchNo: string) {
    debugger;
    const params = new HttpParams()
      .set('batchNo', batchNo);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getStartEndOperationData',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }

  GetMachineByProcess(processIds: string) {
    debugger;
    const params = new HttpParams()
      .set('processIds', processIds);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetMachineByProcessData',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }
  getWashBatchPrepareGridEdit(data: any) {

    const params = new HttpParams()
      .set('unitId', data.unitId)
      .set('buyerId', data.buyerId)
      .set('jobId', data.jobId)
      .set('styleId', data.styleId)
      .set('orderId', data.orderId);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getWashBatchPrepareGridEdit',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }

  getBatchWishShadeData(batchNo: string) {
    debugger;
    const params = new HttpParams()
      .set('batchNo', batchNo);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getBatchWishShadeData',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }

  // ===================== Order & Color Close Entry =====================
  getOrderCloseBuyers(unitId: number): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetOrderCloseBuyers?unitId=' + unitId,
      { headers: this.token.headerToken() }
    );
  }

  getOrderCloseOrderStyles(unitId: number, buyerId: number): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetOrderCloseOrderStyles?unitId=' + unitId + '&buyerId=' + buyerId,
      { headers: this.token.headerToken() }
    );
  }

  getOrderCloseColors(unitId: number, buyerId: number, styleId: number, orderId: number): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetOrderCloseColors?unitId=' + unitId + '&buyerId=' + buyerId +
        '&styleId=' + styleId + '&orderId=' + orderId,
      { headers: this.token.headerToken() }
    );
  }

  saveOrderColorClose(payload: any): Observable<any> {
    return this.http.post<any>(
      this.baseUrl_ + 'Setup/SaveOrderColorClose',
      payload,
      { headers: this.token.headerToken() }
    );
  }

  // ===================== Wash Bill Setup (rate) =====================
  getBillRateStyleColors(unitId: number, buyerId: number): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillRateStyleColors?unitId=' + unitId + '&buyerId=' + buyerId,
      { headers: this.token.headerToken() }
    );
  }

  getBillRatesGarments(unitId: number, buyerId: number): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillRatesGarments?unitId=' + unitId + '&buyerId=' + buyerId,
      { headers: this.token.headerToken() }
    );
  }

  getBillRatesFabric(unitId?: number | null): Observable<any[]> {
    const q = unitId ? '?unitId=' + unitId : '';
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillRatesFabric' + q,
      { headers: this.token.headerToken() }
    );
  }

  saveBillRatesGarments(payload: any): Observable<any> {
    return this.http.post<any>(this.baseUrl_ + 'Setup/SaveBillRatesGarments', payload,
      { headers: this.token.headerToken() });
  }

  saveBillRateFabric(payload: any): Observable<any> {
    return this.http.post<any>(this.baseUrl_ + 'Setup/SaveBillRateFabric', payload,
      { headers: this.token.headerToken() });
  }

  // ===================== Wash Bill Generation =====================
  getBillBilledToUnits(unitId: number, billType: string): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillBilledToUnits?unitId=' + unitId + '&billType=' + billType,
      { headers: this.token.headerToken() });
  }

  getBillChallans(unitId: number, billType: string, billedToUnitId: number, date: string | null): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillChallans?unitId=' + unitId + '&billType=' + billType +
        '&billedToUnitId=' + billedToUnitId + (date ? '&date=' + date : ''),
      { headers: this.token.headerToken() });
  }

  getBillPreview(unitId: number, billType: string, challanId: number): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillPreview?unitId=' + unitId + '&billType=' + billType + '&challanId=' + challanId,
      { headers: this.token.headerToken() });
  }

  // ===================== Order Close Dashboard =====================
  getOrderCloseDashFilters(unitId: number, viewType: number): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetOrderCloseDashFilters?unitId=' + unitId + '&viewType=' + viewType,
      { headers: this.token.headerToken() });
  }

  getOrderCloseDashboard(payload: any): Observable<any[]> {
    return this.http.post<any[]>(this.baseUrl_ + 'Setup/GetOrderCloseDashboard', payload,
      { headers: this.token.headerToken() });
  }

  // ===================== Wash Bill Dashboard =====================
  getBillBilledUnits(unitId: number, billType: string): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillBilledUnits?unitId=' + unitId + '&billType=' + billType,
      { headers: this.token.headerToken() });
  }

  getBillNos(unitId: number, billType: string, fromDate: string, toDate: string, billedToUnitId?: number | null): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillNos?unitId=' + unitId + '&billType=' + billType +
        '&fromDate=' + fromDate + '&toDate=' + toDate + (billedToUnitId ? '&billedToUnitId=' + billedToUnitId : ''),
      { headers: this.token.headerToken() });
  }

  getBillDashboard(unitId: number, billType: string, fromDate: string, toDate: string,
                   billId?: number | null, billedToUnitId?: number | null): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBillDashboard?unitId=' + unitId + '&billType=' + billType +
        '&fromDate=' + fromDate + '&toDate=' + toDate +
        (billId ? '&billId=' + billId : '') + (billedToUnitId ? '&billedToUnitId=' + billedToUnitId : ''),
      { headers: this.token.headerToken() });
  }

  /** RDLC report -> { url } of the rendered PDF */
  showReport(payload: { ReportName: string; Type: string; GenerateNumber: string }): Observable<any> {
    return this.http.post<any>(this.baseUrl_ + 'Report/ShowReport', payload,
      { headers: this.token.headerToken() });
  }

  generateBill(payload: any): Observable<any> {
    return this.http.post<any>(this.baseUrl_ + 'Setup/GenerateBill', payload,
      { headers: this.token.headerToken() });
  }

  deleteBillRateFabric(id: number): Observable<any> {
    return this.http.post<any>(this.baseUrl_ + 'Setup/DeleteBillRateFabric', { id },
      { headers: this.token.headerToken() });
  }

  saveBatchWiseShadeStatus(data: any) {
    return this.http.post(
      this.baseUrl_ + 'Setup/SaveBatchWiseShadeStatus', // ✅ your API endpoint
      data,
      { headers: this.token.headerToken() }
    );



  }
  getBatchWishAsidPrepareData(batchNo: string) {
    debugger;
    const params = new HttpParams()
      .set('batchNo', batchNo);

    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/getBatchWishAsidPrepareData',
      {
        headers: this.token.headerToken(),
        params
      }
    );
  }

  // SaveAcidWashBatchPrepare(payload: any): Observable<any> {
  //   debugger;
  //   return this.http.post(`${this.baseUrl}/AcidWashBatchPrepare/Save`, payload);
  // }

  SaveAcidWashBatchPrepare(model: any) {
    debugger;
    return this.http.post(

      this.baseUrl_ + 'Setup/SaveAcidWashBatchPrepare',
      model,
      { headers: this.token.headerToken() }
    );
  }
  GetReportNameDDL(itemText: string = '') {
    let params = new HttpParams();
    if (itemText) {
      params = params.set('itemText', itemText);
    }
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetReportNameDDL',
      { headers: this.token.headerToken(), params: params }
    );
  }
  GetShiftNameDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Common/GetShiftNameDDL',
      { headers: this.token.headerToken() }
    );
  }
  GetBatchNoDDL() {
    return this.http.get<any[]>(
      this.baseUrl_ + 'Setup/GetBatchNoDDL',
      { headers: this.token.headerToken() }
    );




  }

GetBatchNoByDateAndShift(param: any) {
  debugger;

  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/GetBatchNoByDateAndShift',
    param,
    {
      headers: this.token.headerToken()
    }
  );
}

getFloorStatusData(request: any) {

  debugger;

  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getFloorStatusData',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getDateWiseQcPassDhuData(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getDateWiseQcPassDhuData',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getStyleWiseQcPassDhuData(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getStyleWiseQcPassDhuData',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getStyleWiseRejectionSizes(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getStyleWiseRejectionSizes',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getStyleWiseRejectionData(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getStyleWiseRejectionData',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getDateWiseRejectionSizes(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getDateWiseRejectionSizes',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getDateWiseRejectionData(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getDateWiseRejectionData',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getDateWiseBalanceData(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getDateWiseBalanceData',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

getOrderWiseBalanceData(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/getOrderWiseBalanceData',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

/**
 * Date Wise Machine Plan - grid data (Buyer through Qty/Remaining Qty
 * columns), sourced from the Wash Order receive table and filtered by
 * Work Order Receive Date. Backing SP not yet created - see
 * RequirmentFile\Date wise Machine Plan\.
 */
getDateWiseMachinePlanGrid(request: any) {
  return this.http.post<any[]>(
    this.baseUrl_ + 'Setup/GetDateWiseMachinePlanGrid',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}

/**
 * Date Wise Machine Plan - Save. Payload shape mirrors
 * sp_SaveWashDateWiseMachinePlan's three table-valued parameters
 * (@PlanData / @ProcessData / @MachineData), correlated by RowGuid.
 */
saveDateWiseMachinePlan(request: any) {
  return this.http.post(
    this.baseUrl_ + 'Setup/SaveDateWiseMachinePlan',
    request,
    {
      headers: this.token.headerToken()
    }
  );
}




















































}


