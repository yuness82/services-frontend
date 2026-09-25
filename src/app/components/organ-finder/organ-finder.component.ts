import { Component, EventEmitter, Input, OnInit, Output, forwardRef } from "@angular/core";
import { ControlValueAccessor, FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DialogService } from "primeng/dynamicdialog";
import { Observable, map } from "rxjs";
import { OrganFinderSearchModalComponent } from "./components/organ-finder-search-modal/organ-finder-search-modal.component";
import { OrganInterface } from "@/@interfaces/Organ.interface";
import { UserService } from "@/@services/user.service";


@Component({
  selector: 'aja-organ-finder',
  templateUrl: './organ-finder.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OrganFinderComponent),
      multi: true,
    },
  ],
})

export class OrganFinderComponent implements OnInit, ControlValueAccessor {
  group: FormGroup;
  @Input() disabled: boolean = false;
  loading: boolean = false
  @Output() onOrganSelect = new EventEmitter<any>();
  @Input() permissionFilter: boolean = true;//for filter result with user permission 

  selectedOrganInfo: OrganInterface[] = []

  constructor(
    private fb: FormBuilder,
    public dialogServicePrime: DialogService,
    private UserService: UserService
  ) {
    this.group = this.fb.group({
      control: null,
      organTitle: null,
    });
  }

  async ngOnInit(): Promise<void> {
    this.onOrganSelect.subscribe(async organInfo => {
      if (!organInfo) {
        this.selectedOrganInfo = []
        return this.group.patchValue({
          control: null,
          organTitle: null
        })
      }
      this.getParentsByChildId(organInfo.id).subscribe(res => {
        this.selectedOrganInfo = res
        this.group.patchValue({
          control: +organInfo.id,
          organTitle: this.placeTitleGenerator(res)
        })
      })
    })
  }

  get formControl() {
    return this.group.controls
  }

  async writeValue(data: string): Promise<void> {
    if (data) {
      this.getParentsByChildId(data).subscribe(res => {
        this.selectedOrganInfo = res
        this.group.patchValue({
          control: data,
          organTitle: this.placeTitleGenerator(res)
        });
      })
    } else {
      this.selectedOrganInfo = []
      this.group.reset();
    }
  }

  placeTitleGenerator = (organInfo: OrganInterface[]): string => {
    return organInfo.reverse().map((pInfo: OrganInterface) => pInfo.Title).join(' - ')
  }

  registerOnChange(fn: any): void {
    this.group.valueChanges
      .pipe(map(() => (!this.group.invalid ? this.group.getRawValue().control : null)))
      .subscribe(fn);
  }
  registerOnTouched(fn: any): void {
    this.group.statusChanges.subscribe(fn);
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  edit = () => {
    this.openPlaceSearchModal()
  }
  clear = () => {
    this.group.patchValue({
      control: null,
      organTitle: null
    })
    this.onOrganSelect.emit(null)
  };

  openPlaceSearchModal = () => {
    this.dialogServicePrime.open(OrganFinderSearchModalComponent, {
      header: 'جستجوی پیشرفته نام واحد سازمانی',
      width: '70%',
      closable: false,
      data: {
        organParentsInfo: this.selectedOrganInfo,
        parentFormData: this.group,
        onOrganSelect: this.onOrganSelect,
        permissionFilter: this.permissionFilter,
      }
    })
  };
  getParentsByChildId(childId): Observable<OrganInterface[]> {
    this.loading = true
    return new Observable(subscriber => {
      this.UserService.getUserVirtualByOrganId(childId).subscribe({
        next: res => subscriber.next(res),
        complete: () => this.loading = false
      })
    })
  }
}