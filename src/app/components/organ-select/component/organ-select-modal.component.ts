import { AfterViewInit, Component, OnInit } from '@angular/core';
import { LazyLoadEvent, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { PrimeNGPaginationHelper } from '@/@helpers/PrimeNGTable.helper';
import { HttpQueue } from '@/@services/http-queue.servise';
// import { LoadSubSystemService } from 
// import { SettingsService } from '../../../../@services/settings.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RequestType } from '@/@enums/RequestType.enum';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'aja-create-custom-flow',
  templateUrl: 'organ-select.component.html',
  styleUrls: ['organ-select.component.scss'],
  providers: [
    MessageService
  ]
})

export class CreateCustomFlowComponent implements OnInit, AfterViewInit {
  flow: any[] = [];
  preparedFlow: any[] = [];
  form: FormGroup;
  systemProccess: any;
  systems: any;
  public baseOauthUrl = environment.oauthApiUrl;

  constructor(
    private httpQeueu: HttpQueue,
    private messageService: MessageService,
    private fb: FormBuilder,
    private router: Router,
    public dialogServiceRef: DynamicDialogRef,




  ) {
    this.form = this.fb.group({
      organId: [null, [Validators.required]],
      flowName: [null, [Validators.required]],
      systemId: [null, []],
      processIds: [null, [Validators.required]],
      organ: [null, []],
      flow: [null, [Validators.required]],
    })
  }

  ngOnInit(): void {
    this.form.get('organ').valueChanges.subscribe((res) => {
      if (res) {
        this.form.get('organ').reset()
      }

    })
  }
  ngAfterViewInit(): void {
  }
  fetchDataAllSystem = (event: LazyLoadEvent = null) => {
    this.httpQeueu
      .WithType(RequestType.GET)
      .WithLocation(["user", "getAllSystem/info"])
      .WithTimeout(50000)
      .WithRetry(3)
      .Queue()
      .then((reqID) => {
        this.httpQeueu.AddResponseHandler(
          reqID,
          (res) => {
            this.systems = res.data.map((item) => ({
              label: item.SystemName,
              value: item.SystemId,
            }));
          },
          (e) => { }
        );
      });
  };
  onChangeSystem = (event) => {

    this.httpQeueu
      .WithType(RequestType.GET)
      .WithLocation(["user", `getAllProccess/info/${event.value ?? 9}`])
      .Queue()
      .then((reqID) => {
        this.httpQeueu.AddResponseHandler(
          reqID,
          (res) => {
            this.systemProccess = res.data.map((item) => ({
              label: item.ProcessTitle,
              value: item.Id,
            }));
          },
          (e) => { }
        );
      });
  };
  onNodeSelectChange(data) {
    if (!data) return

    if (data?.IsExistsPost === 0) {
      this.messageService.add({
        key: "cutom-flow-toast",
        severity: "warning",
        summary: 'خطا',
        detail: 'برای یگان انتخاب شده هیج پستی تعریف نشده است لذا نمیتوانید ان را اضافه کنید'
      })
      return this.form.get('organ').reset()


    }
    if (this.validateInfo(data)) {
      this.messageService.add({
        key: "cutom-flow-toast",
        severity: "warning",
        summary: 'خطا',
        detail: 'یگان افزوده شده تکراری است'
      })
      return this.form.get('organ').reset()
    }

    if (this.flow.length === 0) {
      this.flow.push(this.dataConverter(data))
    } else {
      this.appendToChildren(this.flow, this.dataConverter(data))
    }
    this.preparedFlow.push(data)
    this.form.get('flow').setValue(this.preparedFlow)

  }

  dataConverter(data) {
    return {
      ...data,
      expanded: true,
      label: data.Title,
    }
  }
  appendToChildren(mainArray, data) {

    if (mainArray[0]?.children) return this.appendToChildren(mainArray[0]?.children, data)
    else {
      return mainArray[0].children = [data]
    }
  }
  validateInfo(data) {
    return this.preparedFlow.filter(item => item.id == data.id).length != 0
  }

  onClickCancel(): void {
    this.form.reset();
    this.dialogServiceRef.close();
  }
  onSubmit() {
    this.httpQeueu
      .WithType(RequestType.POST)
      .WithLocation(['settings', 'create-custom-flow'])
      .WithPayload(this.form.value)
      .Queue().then(reqId => {
        this.httpQeueu.AddResponseHandler(reqId, res => {
          this.messageService.add({
            severity: "success",
            summary: 'موفق',
            detail: 'گردش شخصی سازی شده با موفقیت ایجاد شد',
            key: "cutom-flow-toast",
            life: 3000,

          })
          setTimeout(() => {
            this.onClickCancel()

          }, 1000)
        })
      })
  }
}
