import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { PersonalFinderService } from './personel-finder.service';
import { PersonelFinderAdvancedComponent } from './personel-finder-advanced.component';
import { MessageService } from 'primeng/api';

@Component({
    selector: 'aja-personel-finder',
    templateUrl: './personel-finder.component.html',
    styleUrls: ['./personel-finder.component.scss'],
    providers: [DialogService],
})
export class PersonelFinderComponent implements OnInit, AfterViewInit {
    personelNo: string;
    nationalNo: string;
    personelName: string;
    @Input() disabled;
    @Input() backend;
    @Input() project;
    @Input() updateMode;
    @Input() for = 1;
    @Input() onlySoldiers: boolean = false;
    @Input() onlyPersonel: boolean = false;
    @Output() onUserSelect = new EventEmitter<any>();
    @Output() personInformation = new EventEmitter<any>();
    constructor(
        private messageService: MessageService,
        private dialogService: DialogService,
        private personalFinderService: PersonalFinderService
    ) {}

    ngAfterViewInit(): void {}

    ngOnInit(): void {
        if (this.onlySoldiers) {
            this.for = 2;
        } else if (this.onlyPersonel) {
            this.for = 1;
        }
    }

    setUser(type: 'duty' | 'personel', input: string) {
        if (type == 'personel') {
            this.for = 1;
            this.personelNo = input;
        } else if (type == 'duty') {
            this.for = 2;
            this.nationalNo = input;
        }
        this.onEnter();
    }
    inputChange() {
        if (this.for == 2 && this.nationalNo.split('').length == 10) {
            this.onEnter();
        }
    }

    onKeydown = (ev: KeyboardEvent) => {
        if (
            this.for == 2 &&
            this.nationalNo?.split('').length == 10 &&
            ev.code == 'Backspace'
        ) {
            this.clear();
        }
    };

    onEnter = () => {
        if (!this.personelNo && !this.nationalNo) return;
        
        this.personalFinderService
            .getPersonalData(
                this.for,
                this.personelNo,
                this.nationalNo,
                this.backend
            )
            .subscribe({
                next: (res) => {
                    if ((res.data as any[]).length == 0) {
                        this.messageService.add({
                            key: 'personel-finder-toast',
                            severity: 'error',
                            summary: 'خطا',
                            detail: 'کاربر مورد نظر یافت نشد',
                        });
                        this.personelName = '';
                    } else {
                        this.personelName =
                            res.data[0].FullName ||
                            `${res.data[0].FirstName} ${res.data[0].LastName}`;
                        this.onUserSelect.emit(res.data[0]);
                    }
                },
                error: () => {
                    console.log('error while retrive data');
                },
            });
    };

    clear = () => {
        this.personelNo = null;
        this.nationalNo = null;
        this.personelName = null;
        this.onUserSelect.emit(null);
    };

    openAdvancedSearch = () => {
        this.dialogService
            .open(PersonelFinderAdvancedComponent, {
                styleClass: 'advance-personel-search-dialog',
                contentStyle: {
                    padding: 0
                },
                showHeader: false,
                closable: false,
                data: {
                    backend: this.backend,
                    project: this.project,
                    onlyPersonel: this.onlyPersonel,
                    onlySoldiers: this.onlySoldiers,
                    
                },
            })
            .onClose.subscribe((res) => {
                if (res) {
                    this.personelName =
                        res.FullName || `${res.FirstName} ${res.LastName}`;
                    this.for = res.type;
                    if (res.type == 1)
                        this.personelNo =
                            res.PersonelNo || res.PersonnelNo || null;
                    if (res.type == 2)
                        this.nationalNo =
                            res.NationalNo || res.NationalCode || null;
                    this.onUserSelect.emit(res);
                }
            });
    };
}

// this.httpQueue
//     .WithType(RequestType.GET)
//     .WithLocation([
//         'personel-finder',
//         this.for.toString(),
//         this.for == 1 ? this.personelNo : this.nationalNo,
//     ])
//     .WithBaseUrl(
//         this.backend
//             ? environment[this.backend]
//             : environment.oauthApiUrl
//     )
//     .WithTimeout(15000)
//     .WithRetry(5)
//     .Queue()
//     .then((reqID) => {
//         this.httpQueue.AddResponseHandler(
//             reqID,
//             (res) => {
//                 if ((res.data as any[]).length == 0) {
//                     this.messageService.add({
//                         key: 'personel-finder-toast',
//                         severity: 'error',
//                         summary: 'خطا',
//                         detail: 'کاربر مورد نظر یافت نشد',
//                     });
//                     this.personelName = '';
//                 } else {
//                     this.personelName =
//                         res.data[0].FullName ||
//                         `${res.data[0].FirstName} ${res.data[0].LastName}`;
//                     this.onUserSelect.emit(res.data[0]);
//                 }
//             },
//             (e) => {
//                 this.messageService.add({
//                     key: 'personel-finder-toast',
//                     severity: 'error',
//                     summary: 'خطا',
//                     detail: 'در واکشی اطلاعات',
//                 });
//             }
//         );
//     });
