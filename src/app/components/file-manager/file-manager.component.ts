import {
  Component,
  ElementRef,
  forwardRef,
  Input,
  OnInit,
  Output,
  ViewChild
} from "@angular/core";
import { ControlValueAccessor, FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from "@angular/forms";
import { ConfirmationService, MessageService } from "primeng/api";
import { BehaviorSubject, map } from "rxjs";
import { FileOutputModel, FileTypeModel } from "./model/file-output.model";
import { FileManagerService } from "./file-manager.service";

@Component({
  selector: "aja-file-manager",
  templateUrl: "./file-manager.component.html",
  styleUrls: ["./file-manager.component.scss"],
  providers: [
    ConfirmationService,
    MessageService,
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileManagerComponent),
      multi: true,
    },
  ],
})
export class FileManagerComponent implements OnInit, ControlValueAccessor {
  form: FormGroup;
  @Input() disabled: boolean = false;
  @Input() header: string = "فایل ها";
  @Input() showHeader: boolean = true;
  uploadFileLoading: boolean = false
  @ViewChild('fileInput') fileInput:ElementRef

  // @Input() files: FileModel[] = [];
  @Output() onFileUpload: BehaviorSubject<FileOutputModel[]> = new BehaviorSubject<FileOutputModel[]>([]);
  @Input() callRemoveFile: boolean = false
  // @Output() onFileDelete = new EventEmitter<FileModel>();

  viewableExtentions: string[] = ["jpg", "jpeg", "png", "tiff", "pdf"];
  acceptableExtentions: { extention: string, mimeType: string }[] = [
    { extention: 'jpg', mimeType: 'image/jpeg' },
    { extention: 'jpeg', mimeType: 'image/jpeg' },
    { extention: 'png', mimeType: 'image/png' },
    { extention: 'xls', mimeType: 'application/vnd.ms-exel' },
    { extention: 'xlsx', mimeType: 'application/vnd.ms-exel' },
    { extention: 'doc', mimeType: 'application/msword' },
    { extention: 'docx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    { extention: 'ppt', mimeType: 'application/vnd.ms-powerpoint' },
    { extention: 'pptx', mimeType: 'application/presentationml.presentation' },
    { extention: 'zip', mimeType: 'application/zip' },
    { extention: 'rar', mimeType: 'application/x-rar-compressed' },
    { extention: 'txt', mimeType: 'text/plain' },
    { extention: 'pdf', mimeType: 'application/pdf' },
  ]

  selectedFile: File | null = null;
  selectedFileTitle: string | null = null;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private fb: FormBuilder,
    private fileManagerService: FileManagerService
  ) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      files: []
    });
  }

  get formControl() {
    return this.form.controls;
  }
  writeValue(obj: any): void {
    if (obj) {
      this.form.patchValue({
        ...obj,
      });
    } else {
      this.form.reset();
    }
  }
  registerOnChange(fn: any): void {
    this.form.valueChanges
      .pipe(map((x) => (!this.form.invalid ? this.form.getRawValue() : null)))
      .subscribe(fn);
  }
  registerOnTouched(fn: any): void {
    this.form.statusChanges.subscribe(fn);
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onAttachFile(event): void {
    this.selectedFile = event.target.files[0];
  }

  fileClickHandler() {
    if (this.selectedFile) {
      this.clearFile();
    } else {
      this.fileInput.nativeElement.click();
    }
  }
  clearFile() {
    this.selectedFile = null;
    this.selectedFileTitle = null;
    this.fileInput.nativeElement.value= null;
  }
  isViewable(fileName: string): boolean {
    var split = fileName.split(".");
    var ext = split[split.length - 1];
    return this.viewableExtentions.includes(ext.toLowerCase());
  }

  addAttachFileToList() {
    const file = this.selectedFile
    let form = new FormData();
    const fullName = file.name.split('.');
    const ext = fullName.pop();
    const name = fullName.pop();
    const encodedName = encodeURI(name);
    form.append("files", file, encodedName + "." + ext);
    this.uploadFileLoading = true
    this.fileManagerService.postUpload(form).subscribe(({ data }) => {
      const newFileObject = {
        documentId: data[0].id,
        documentName: decodeURI(data[0].fileName),
        documentTitle: this.selectedFileTitle || "‌"
      }
      this.formControl.files.patchValue([...(this.formControl.files.value || []), newFileObject])
      this.clearFile();
      this.uploadFileLoading = false
    })
  }


  async showOrDownloadFile(file: FileTypeModel, download: boolean = false): Promise<void> {
    console.log();
    
    this.fileManagerService.getByStreamId(file.documentId).pipe(map(res => res.data)).subscribe(res => {
      const indexOfExt = this.acceptableExtentions.findIndex((p) => p.extention == res.FileType.toLowerCase())
      if (indexOfExt == -1)
        return this.messageService.add({
          severity: "error",
          summary: "خطا هنگام ایجاد فایل!",
          detail: "امکان ایجاد فایل مورد نظر وجود ندارد",
          life: 3000,
        });
        console.log(indexOfExt);
        
      const fileMimeType = this.acceptableExtentions[indexOfExt].mimeType
      const base64 = new Uint8Array(res.FileStreamContent.data)
      const blobFile = new Blob([base64], { type: fileMimeType })
      const url = URL.createObjectURL(blobFile)
      const downloadLink = document.createElement("a");
      downloadLink.download = decodeURI(res.FileName);
      downloadLink.href = url;

      if (!download) {
        if (this.isViewable(file.documentName)) {
          downloadLink.setAttribute("target", "_blank");
          window.open(url)
          return URL.revokeObjectURL(url)
        }
      }
      downloadLink.click();
      URL.revokeObjectURL(url)
    })
  }

  onClickDelete(file: FileTypeModel) {
    this.confirmationService.confirm({
      message: 'آیا از حذف فایل مطمئن هستید؟',
      header: 'تائید عملیات',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: "بله",
      rejectLabel: "خیر",
      accept: async () => {
        if (!this.callRemoveFile) {
          const newFilesList = this.formControl.files.value.filter(item => item.documentId !== file.documentId)
          this.formControl.files.patchValue(newFilesList)
          return this.onFileUpload.next(newFilesList);
        }
        this.fileManagerService.deleteByStreamIdList(file.documentId).subscribe(() => {
          const newFilesList = this.formControl.files.value.filter(item => item.documentId !== file.documentId)
          this.formControl.files.patchValue(newFilesList)
          this.onFileUpload.next(newFilesList);
        })
      }
    });
  }
  onReset() {
    this.onFileUpload.next([])
    // this.files = []
    this.clearFile()
  }
}