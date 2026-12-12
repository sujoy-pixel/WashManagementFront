import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MascowashComponent } from './mascowash.component';

// import { ActualDateEntryComponent } from './setup/entry/actual-date-entry/actual-date-entry.component';
import { ProcessNameEntryComponent } from './setup/entry/process-name-entry/process-name-entry.component';

import { InspectionTypeEntryComponent } from './setup/entry/inspection-type-entry/inspection-type-entry.component';

import { InspectionAreaEntryComponent } from './setup/entry/inspection-area-entry/inspection-area-entry.component';
import { OperationNameEntryComponent } from './setup/entry/operation-name-entry/operation-name-entry.component';

import { FaultNameLayoutComponent } from './setup/entry/fault-name-layout/fault-name-layout.component';

import { MachineNameEntryComponent } from './setup/entry/machine-name-entry/machine-name-entry.component';
import { InspectionHeadLayoutEntryComponent } from './setup/entry/inspection-head-layout-entry/inspection-head-layout-entry.component';
import { FaultHeadNameEntryComponent } from './setup/entry/fault-head-name-entry/fault-head-name-entry.component';
import { FaultWiseValueTagEntryComponent } from './setup/entry/fault-wise-value-tag-entry/fault-wise-value-tag-entry.component';
import { ReceiveOperationComponent } from './setup/entry/receive-operation/receive-operation.component';
//import { ReceiveOperationComponent } from './Operation/receive-operation/receive-operation.component';

import { WashBatchPrepareOperationComponent } from './setup/entry/wash-batchprepare-operation/wash-batchprepare-operation.component';
import { WashPrepareActionComponent } from './setup/entry/wash-prepare-action/wash-prepare-action.component';
import { WashItemDeliveryComponent } from './setup/entry/wash-item-delivery/wash-item-delivery.component';
import { BatchWisePrioritySetComponent } from './setup/entry/batch-wise-priority-set/batch-wise-priority-set.component';
import { ReportViewComponent } from './report/report-view/report-view.component';
import { QcOperationComponent } from './setup/entry/qc-operation/qc-operation.component';
import { WashOperationStartEndComponent } from './setup/entry/wash-operation-start-end/wash-operation-start-end.component';
import { BatchCardModificationComponent } from './setup/entry/batch-card-modification/batch-card-modification.component';
import { BatchWiseShadeStatusComponent } from './setup/entry/batch-wise-shade-status/batch-wise-shade-status.component';
import { AcidWashBatchPrepareComponent } from './setup/entry/acid-wash-batch-prepare/acid-wash-batch-prepare.component';
import { DateWiseHourlyQcReportComponent } from './setup/entry/date-wise-hourly-qc-report/date-wise-hourly-qc-report.component';
import { DateWiseMachinePlanComponent } from './setup/entry/date-wise-machine-plan/date-wise-machine-plan.component';

const routes: Routes = [
  {
    path: 'mascowash',
    component: MascowashComponent,
    children: [
      // {
      //   path: 'setup/entry/entry-list',
      //   component: ActualDateEntryComponent,
      //   runGuardsAndResolvers: 'always',
      // },
      {
        path: 'setup/entry/wash-batchprepare-operation',
        component: WashBatchPrepareOperationComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/receive-operation',
        component: ReceiveOperationComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/process-name-entry',
        component: ProcessNameEntryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/operation-name-entry',
        component: OperationNameEntryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/type-of-inspection',
        component: InspectionTypeEntryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/area-of-inspection',
        component: InspectionAreaEntryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/fault-head-name-entry',
        component: FaultHeadNameEntryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/fault-name-layout',
        component: FaultNameLayoutComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/machine-name-entry',
        component: MachineNameEntryComponent,
      },
      {
        path: 'setup/entry/inspection-head-layout',
        component: InspectionHeadLayoutEntryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/fault-wise-value-tag',
        component: FaultWiseValueTagEntryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/wash-prepare-action',
        component: WashPrepareActionComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/wash-item-delivery',
        component: WashItemDeliveryComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/batch-wise-priority-set',
        component: BatchWisePrioritySetComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'report-view',
        component: ReportViewComponent, // A component specifically for displaying the report
      },
      {
        path: 'setup/entry/wash-qc-operation',
        component: QcOperationComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/wash-operation-start-end',
        component: WashOperationStartEndComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/batch-card-modification',
        component: BatchCardModificationComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/batch-wise-shade-status',
        component: BatchWiseShadeStatusComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/order-close-dashboard',
        loadComponent: () =>
          import('./setup/entry/order-close-dashboard/order-close-dashboard.component')
            .then(m => m.OrderCloseDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/bill-dashboard',
        loadComponent: () =>
          import('./setup/entry/bill-dashboard/bill-dashboard.component')
            .then(m => m.BillDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/bill-generation',
        loadComponent: () =>
          import('./setup/entry/bill-generation/bill-generation.component')
            .then(m => m.BillGenerationComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/bill-setup',
        loadComponent: () =>
          import('./setup/entry/bill-setup/bill-setup.component')
            .then(m => m.BillSetupComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/order-color-close-entry',
        loadComponent: () =>
          import('./setup/entry/order-color-close-entry/order-color-close-entry.component')
            .then(m => m.OrderColorCloseEntryComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/acid-wash-batch-prepare',
        component: AcidWashBatchPrepareComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/date-wise-hourly-qc-report',
        component: DateWiseHourlyQcReportComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/date-wise-machine-plan',
        component: DateWiseMachinePlanComponent,
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/floor-status',
        loadComponent: () => import('./setup/entry/floor-status-dashboard/floor-status-dashboard.component').then(m => m.FloorStatusDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
    
      {
        path: 'setup/entry/date-wise-qc-pass-dhu',
        loadComponent: () => import('./setup/entry/date-wise-qc-pass-dhu-dashboard/date-wise-qc-pass-dhu-dashboard.component').then(m => m.DateWiseQcPassDhuDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/style-wise-qc-pass-dhu',
        loadComponent: () => import('./setup/entry/style-wise-qc-pass-dhu-dashboard/style-wise-qc-pass-dhu-dashboard.component').then(m => m.StyleWiseQcPassDhuDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/style-wise-rejection',
        loadComponent: () => import('./setup/entry/style-wise-rejection-dashboard/style-wise-rejection-dashboard.component').then(m => m.StyleWiseRejectionDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/date-wise-rejection',
        loadComponent: () => import('./setup/entry/date-wise-rejection-dashboard/date-wise-rejection-dashboard.component').then(m => m.DateWiseRejectionDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/rejection-dashboard',
        loadComponent: () => import('./setup/entry/rejection-dashboard/rejection-dashboard.component').then(m => m.RejectionDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/date-wise-balance',
        loadComponent: () => import('./setup/entry/date-wise-balance-dashboard/date-wise-balance-dashboard.component').then(m => m.DateWiseBalanceDashboardComponent),
        runGuardsAndResolvers: 'always',
      },
      {
        path: 'setup/entry/order-wise-balance',
        loadComponent: () => import('./setup/entry/order-wise-balance-dashboard/order-wise-balance-dashboard.component').then(m => m.OrderWiseBalanceDashboardComponent),
        runGuardsAndResolvers: 'always',
      }
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  //providers:[ScrollService],
  exports: [RouterModule],
})
export class MascowashRoutingModule { }

