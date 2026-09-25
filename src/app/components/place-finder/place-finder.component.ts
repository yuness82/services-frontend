import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  forwardRef,
} from "@angular/core";
import {
  ControlValueAccessor,
  FormBuilder,
  FormGroup,
  NG_VALUE_ACCESSOR,
} from "@angular/forms";
import { DialogService } from "primeng/dynamicdialog";
import { Observable, map } from "rxjs";
import { PlaceFinderSearchModalComponent } from "./components/job-finder-search-modal/place-finder-search-modal.component";
import { PlaceType } from "@/@enums/place-type.enum";
import { GeographicalPlaceService } from "@/@services/geographical-place/geographical-place.service";

interface PlaceInfo {
  title: string;
  type?: { id: number; name: string };
}

@Component({
  selector: "aja-place-finder",
  templateUrl: "./place-finder.component.html",
  styleUrls: ["./place-finder.component.scss"],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PlaceFinderComponent),
      multi: true,
    },
  ],
})
export class PlaceFinderComponent implements OnInit, ControlValueAccessor {
  group: FormGroup;
  disabled: boolean = false;
  @Input() selecteablePlaceTypes: PlaceType[] = [];
  @Output() onPlaceSelect = new EventEmitter<any>();
  loading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private dialogService: DialogService,
    private geographicalPlaceService: GeographicalPlaceService
  ) {
    this.group = this.fb.group({
      control: null,
      placeTitle: null,
    });
  }

  async ngOnInit(): Promise<void> {
    this.onPlaceSelect.subscribe(async (placeInfo) => {
      if (!placeInfo)
        return this.group.patchValue({
          control: null,
          placeTitle: null,
        });
      this.getParentsByChildId(placeInfo.id).subscribe(res => {
        this.group.patchValue({
          control: +placeInfo.id,
          placeTitle: this.placeTitleGenerator(res),
        });
      })
    });
  }

  get formControl() {
    return this.group.controls;
  }

  onChange: any = () => { };
  onTouch: any = () => { };

  set value(val: any) {
    this.onChange();
    this.onTouch();
  }
  async writeValue(data: string): Promise<void> {
    if (data) {
      this.getParentsByChildId(data).subscribe(res => {
        this.group.patchValue({
          control: data,
          placeTitle: this.placeTitleGenerator(res),
        });
      })
    } else {
      this.group.reset();
    }
  }

  placeTitleGenerator = (placeInfo: PlaceInfo[]): string => {
    console.log({placeInfo})
    if (placeInfo.length === 1) return placeInfo[0].title;
    return placeInfo
      .filter((pI) => pI.type)
      .reverse()
      .map((pInfo) => !!pInfo.type && `${pInfo.type?.name} ${pInfo.title}`)
      .join(" - ");
  };
  registerOnChange(fn: any): void {
    this.group.valueChanges
      .pipe(
        map(() =>
          !this.group.invalid ? this.group.getRawValue().control : null
        )
      )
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
      placeTitle: null,
    });
    this.onPlaceSelect.emit(null);
  };

  openPlaceSearchModal = () => {
    const dialog = this.dialogService
      .open(PlaceFinderSearchModalComponent, {
        header: "جستجوی پیشرفته مکان های جغرافیایی",
        width: "70%",
        contentStyle: { 'height': 'auto', 'overflow': 'visible' },
        closable: false,
        data: {
          parentFormData: this.group,
          onPlaceSelect: this.onPlaceSelect,
          selecteablePlaceTypes: this.selecteablePlaceTypes,
        },
      })
      .onClose.subscribe((res) => { });
  };

  getParentsByChildId(childId): Observable<any[]> {
    this.loading = true;
    return new Observable(subscriber => {
      this.geographicalPlaceService.getParentsByChildId(childId).pipe(map((res:any) => res.data))
        .subscribe({
          next: (res) => subscriber.next(res),
          complete: () => this.loading = false
        })
    })
  }
}
