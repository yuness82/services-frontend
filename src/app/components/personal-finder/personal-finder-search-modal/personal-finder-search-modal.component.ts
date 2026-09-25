import { BaseItemId } from '@/@enums/BaseItem.enum';
import { PersonalTypeEnum } from '@/@enums/PersonalType.enum';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { PersonalInfoInterface } from '@/@interfaces/PersonalInterface.interface';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { PersonalFinderService } from '@/@services/oauth';
import { PersonService } from '@/@services/person/person.service';
import { VolunteerInfoService } from '@/@services/volunteer-manager/volunteer-info.service';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';



@Component({
  selector: 'aja-personal-finder-search-modal',
  templateUrl: './personal-finder-search-modal.component.html',
})
export class PersonalFinderSearchModalComponent implements OnInit {
  tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.loadData())
  tableData = { data: [], total: 0 }
  tableLoading: boolean = false
  form: FormGroup;
  selectedPersonal: PersonalInfoInterface = null
  selectedRow: PersonalInfoInterface = null
  @Input() personalType: PersonalTypeEnum 
  // = PersonalTypeEnum.Duty
  contextData = this.config.data



  personalTypeOptions = [
    { name: 'پایور', value: PersonalTypeEnum.Personal },
    { name: 'وظیفه', value: PersonalTypeEnum.Duty },
    { name: 'همه', value: PersonalTypeEnum.Both }
  ]
  educationLevelIds: { label: string; value: number; }[];

  constructor(
    private fb: FormBuilder,
    public dialogService: DialogService,
    private volunteerInfoService: VolunteerInfoService,
    private oauthPrsonalFinderService: PersonalFinderService,
    private personService:PersonService,
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
    private baseItemService: BaseInfoItemService,

  ) {    
    this.form = this.fb.group({
      type: [this.contextData.personalType],
      // personelNo: [null],
      nationalNo: [null],
      // educationLevelId:[null],
      // dispatchDate:[null],
      firstName: [null],
      lastName: [null],
      // organID: [null],
    });
    this.tablePagination.setSort({ field: "nationalNo", order: 'ASC' })

  }
ngOnInit(): void {
  // this.getBaseItemSelectOptionsFilter('educationLevelIds', BaseItemId.EducationGradeForCourse);


}
  get formControl() {
    return this.form.controls;
  }
  get PersonalTypeEnum() {
    return PersonalTypeEnum
  }
  getBaseItemSelectOptionsFilter(name, baseItemId) {
    this.baseItemService.getAllBaseItemByBaseInfoId(+baseItemId).subscribe((res) => {
        this.educationLevelIds = res.map((item) => ({
            label: item.name,
            value: item.id,
        }));
    });
}

  onRowSelect(event) {
    this.selectedRow = event.data
  }
  onDoubleClick() {
    this.contextData.onPersonalSelect.emit(this.selectedRow)
    this.ref.close();
  }

  onClickSelect() {    
    this.contextData.onPersonalSelect.emit(this.selectedRow)
    this.ref.close();
  }
  onResetFilter() {
    this.form.reset()
    this.tablePagination.resetPagination()
    this.tableData = { data: [], total: 0 }
  }
  onClickFilter() {
    this.loadData()
  }
  onClickClose() {
    this.ref.close();
  }

  // loadData = () => {
  //   const { type, ...formValues } = this.form.value
  //   if (!Object.values(formValues).map(v => (v ?? "").toString()).join("")) return    
  //   this.tableLoading = true
  //   if (this.contextData.personalType == 2 ) {
      
  //     this.volunteerInfoService.postVolunteer({
  //       ...this.form.value,
  //       page: this.tablePagination.page,
  //       limit: this.tablePagination.limit,
  //       sort: this.tablePagination.sort,
  //     }).subscribe({
  //       next: res => {     
      
  //         this.tableData = res
  //         this.tableLoading = false
  //       },
  //       error: (err) =>{
  //         this.tableLoading = false
  //       } 
  //     })
  //   }else if(this.contextData.personalType == 1) {
  //     this.oauthPrsonalFinderService.postVolunteer({
  //       ...this.form.value,
  //       page: this.tablePagination.page,
  //       limit: this.tablePagination.limit,
  //       sort: this.tablePagination.sort,
  //     }).subscribe({
  //       next: res => {     
      
  //         this.tableData = res
  //         this.tableLoading = false
  //       },
  //       error: (err) =>{
  //         this.tableLoading = false
  //       } 
  //     })
      
  //   }
  // };
  loadData = () => {
    const { type, ...formValues } = this.form.value
    if (!Object.values(formValues).map(v => (v ?? "").toString()).join("")) return    
    this.tableLoading = true
    this.personService.getAllPersonalInfo().subscribe(res=>{
             this.tableData = res
          this.tableLoading = false
    // console.log(res);
    

    })
    // if (this.contextData.personalType == 2 ) {
      
    //   this.volunteerInfoService.postVolunteer({
    //     ...this.form.value,
    //     page: this.tablePagination.page,
    //     limit: this.tablePagination.limit,
    //     sort: this.tablePagination.sort,
    //   }).subscribe({
    //     next: res => {     
      
    //       this.tableData = res
    //       this.tableLoading = false
    //     },
    //     error: (err) =>{
    //       this.tableLoading = false
    //     } 
    //   })
    // }
    // else if(this.contextData.personalType == 1) {
    //   this.oauthPrsonalFinderService.postVolunteer({
    //     ...this.form.value,
    //     page: this.tablePagination.page,
    //     limit: this.tablePagination.limit,
    //     sort: this.tablePagination.sort,
    //   }).subscribe({
    //     next: res => {     
      
    //       this.tableData = res
    //       this.tableLoading = false
    //     },
    //     error: (err) =>{
    //       this.tableLoading = false
    //     } 
    //   })
      
    // }
  };
  isFormDirty() {
    const { type, ...formValues } = this.form.value
    if (Object.values(formValues).map(v => (v ?? "").toString()).join("") && this.form.dirty) {
      return true
    } else
      return false
  }
}
