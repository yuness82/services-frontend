import { Component, EventEmitter, OnInit, Output, forwardRef } from "@angular/core";
import { MessageService } from "primeng/api";
import { map } from "rxjs";
import { JobFinderSearchModalComponent } from "./components/job-finder-search-modal/job-finder-search-modal.component";
import { ControlValueAccessor, FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from "@angular/forms";
import { JobInformationModel } from "../../@models/job.model";
import { DialogService } from "primeng/dynamicdialog";
import { JobFinderService } from "./job-finder.service";

@Component({
  selector: 'aja-job-finder',
  templateUrl: './job-finder.component.html',
  styleUrls: ['./job-finder.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JobFinderComponent),
      multi: true,
    },
  ],
})
export class JobFinderComponent implements OnInit, ControlValueAccessor {
  group: FormGroup;
  disabled: boolean = false;
  @Output() onJobSelect = new EventEmitter<any>();

  constructor(
    private fb: FormBuilder,
    private jobFinderService: JobFinderService,
    private dialogService: DialogService
  ) {
    this.group = this.fb.group({
      control: null,
      jobTitle: null,
    });
  }

  ngOnInit(): void {
    this.onJobSelect.subscribe(jobInfo => {
      if (!jobInfo)
        return this.group.patchValue({
          control: null,
          jobTitle: null
        })
      this.group.patchValue({
        control: +jobInfo.id,
        jobTitle: jobInfo.jobTitle
      })
    })
  }

  get formControl() {
    return this.group.controls
  }

  onChange: any = () => { };
  onTouch: any = () => { };

  set value(val: any) {
    this.onChange();
    this.onTouch();
  }
  async writeValue(data: string): Promise<void> {

    if (data) {
      const jobInfo: JobInformationModel = await this.getJobById(data)
      this.group.patchValue({
        control: data,
        jobTitle: jobInfo.jobTitle
      });
    } else {
      this.group.reset();
    }
  }
  registerOnChange(fn: any): void {
    this.group.valueChanges
      .pipe(map(() => (!this.group.invalid ? this.group.getRawValue().control : null)))
      .subscribe(fn);
  }
  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  clear = () => {
    this.group.patchValue({
      control: null,
      jobTitle: null
    })
    this.onJobSelect.emit(null)
  };

  openJobSearchModal = () => {
    this.dialogService.open(JobFinderSearchModalComponent, {
      header: 'جستجوی پیشرفته اطلاعات شغل',
      width: '70%',
      maximizable: true,
      contentStyle: { "padding-bottom": "6rem" },
      data: {
        parentFormData: this.group,
        onJobSelect: this.onJobSelect,
      },
    })
  };

  getJobById(jobId: string) {
    return new Promise((resolve, reject) => {
      this.jobFinderService.getJobInformationById(jobId).subscribe({
        next(result) {
          resolve(result)
        },
        error(err) {
          reject(err)
        },
      })
    })
  }
}