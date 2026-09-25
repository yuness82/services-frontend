import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { AuthGuard } from "@/@services/auth.guard";
import { LoanRuleComponent } from "./loan-rule.component";
const routes: Routes = [
  
  {
    path: "",
    component: LoanRuleComponent,
    children:[

      {
        
        path: 'rule-fee-rate',
        
        loadChildren: () => import('./rule-fee-rate/rule-fee-rate.module')
        .then(m => m.RuleFeeRateModule
        ),
        canActivate: [AuthGuard],
        
      },
      
      {
      
        path: 'rule-gain-rate',
    
        loadChildren: () => import('./rule-gain-rate/rule-gain-rate.module')
        .then(m => m.RuleGainRateModule
        ),
        canActivate: [AuthGuard],
        
      },
      
      {
        
        path: 'rule-surety',
        
        loadChildren: () => import('./rule-surety/rule-surety.module')
    .then(m => m.RuleSuretyModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-stop-installment-settlment',
    
    loadChildren: () => import('./rule-stop-installment-settlment/rule-stop-installment-settlment.module')
    .then(m => m.RuleStopInstallmentSettlmentModule
    ),
    canActivate: [AuthGuard],
    
  },

    {
    
    path: 'loan-insurance',
    
    loadChildren: () => import('./loan-insurance/loan-insurance.module')
    .then(m => m.LoanInsuranceModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-stop-installment-deduct-month',
    
    loadChildren: () => import('./rule-stop-installment-deduct-month/rule-stop-installment-deduct-month.module')
    .then(m => m.RuleStopInstallmentDeductMonthModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-remain-installment-settlment',
    
    loadChildren: () => import('./rule-remain-installment-settlment/rule-remain-installment-settlment.module')
    .then(m => m.RuleRemainInstallmentSettlmentModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-loan-type-shared-insurance',
    
    loadChildren: () => import('./rule-loan-type-shared-insurance/rule-loan-type-shared-insurance.module')
    .then(m => m.RuleLoanTypeSharedInsuranceModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-loan-type-need-settlement',
    
    loadChildren: () => import('./rule-loan-type-need-settlement/rule-loan-type-need-settlement.module')
    .then(m => m.RuleLoanTypeNeedSettlementModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-loan-type-need-deduct-remain',
    
    loadChildren: () => import('./rule-loan-type-need-deduct-remain/rule-loan-type-need-deduct-remain.module')
    .then(m => m.RuleLoanTypeNeedDeductRemainModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-document-type',
    
    loadChildren: () => import('./rule-document-type/rule-document-type.module')
    .then(m => m.RuleDocumentTypeModule
    ),
    canActivate: [AuthGuard],
    
  },
  
  {
    
    path: 'rule-installment-periods',
    
    loadChildren: () => import('./rule-installment-periods/rule-installment-periods.module')
    .then(m => m.RuleInstallmentPeriodsModule
    ),
    canActivate: [AuthGuard],
    
  },
  {
    
    path: 'loan-condition',
    
    loadChildren: () => import('./loan-condition/loan-condition.module')
    .then(m => m.LoanConditionModule
    ),
    canActivate: [AuthGuard],
    
  },

  {

    path: 'rule-engine',

    loadChildren: () => import('./rule-engine/rule-engine.module')
      .then(m => m.RuleEngineModule
      ),
    canActivate: [AuthGuard],

  },


  { path: '**', redirectTo: '' },
]
},

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LoanRuleRoutingModule { }