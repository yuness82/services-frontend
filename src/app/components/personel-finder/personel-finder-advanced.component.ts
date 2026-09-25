import { RequestType } from '@/@enums/RequestType.enum';
import { OrganTree } from '@/@interfaces/OrganTree.interface';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { LazyLoadEvent, MessageService, TreeNode } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subscription, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import PERSONAL_FINDER_TABLE_COLUMNS from './personal-finder-constants';
import { PersonalFinderService } from './personel-finder.service';
import PaginationHelper from '@/@interfaces/system-interfaces/PaginationHelper.interface';

@Component({
    selector: 'aja-personel-finder-advanced',
    templateUrl: './personel-finder-advanced.component.html',
    styleUrls: ['./personel-finder.component.scss'],
})
export class PersonelFinderAdvancedComponent implements OnInit {
    type: number = 1;
    types: any[] = [
        { name: 'پایور', value: 1 },
        { name: 'وظیفه', value: 2 },
    ];
    columns = PERSONAL_FINDER_TABLE_COLUMNS;
    nationalCode: string;
    firstName: string;
    lastName: string;
    personelNo: string;
    jobTitle: string;
    jobCode: string;
    backend: string;
    project: string;
    onlySoldiers: boolean;
    onlyPersonel: boolean;
    shift: number[];
    traffic: number[];
    showTable: boolean = false;
    selectedNode: any;
    organTree: OrganTree[];
    organTreeData: TreeNode[] = [];
    filterString: string = '';
    showFilterLoading: boolean = false;
    filterInputSubscription: Subscription;
    loading: boolean;
    shiftsData: any[] = [];
    trafficGroups: any[] = [];
    tableData: any[] = [];
    rowData: any;
    previousRowData: any;
    paginationHelper: PaginationHelper;
    personInformation: any;

    constructor(
        public dialogRef: DynamicDialogRef,
        public dialogConfig: DynamicDialogConfig,
        private messageService: MessageService,
        private personalFinderService: PersonalFinderService,
        private httpClient: HttpClient
    ) {
        this.paginationHelper = {
            page: 1,
            limit: 10,
        };
        this.onlySoldiers= this.dialogConfig.data.onlySoldiers
    }

    ngOnInit(): void {        

        if (this.onlySoldiers) {
            this.type = 2;
        } else if (this.onlyPersonel) {
            this.type = 1;
        }
        if (this.project == 'traffic') {
            this.fetchShifts();
            this.fetchTrafficGroups();
        }
    }

    fetchData = (event: LazyLoadEvent = null) => {
        this.personalFinderService
            .postPersonelFinder(
                this.backend
                    ? environment[this.backend]
                    : environment.oauthApiUrl,
                this.paginationHelper,
                btoa(encodeURI(JSON.stringify({ field: '' }))),
                {
                    type: this.type,
                    nationalCode: this.nationalCode,
                    firstName: this.firstName,
                    lastName: this.lastName,
                    personelNo: this.personelNo,
                    organID: this.selectedNode?.id,
                }
            )
            .subscribe({
                next: (res) => {
                    const dataWithRow = {
                        ...res,
                        data: res.data.map((item, index) => ({
                            ...item,
                            Row:
                                (this.paginationHelper.page - 1) *
                                    this.paginationHelper.limit +
                                index +
                                1,
                        })),
                    };
                    this.tableData = dataWithRow;                    
                    this.showTable = true;
                },
                error: (_err) => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'ناموفق',
                        detail: `خطا در بارگزاری اطلاعات`,
                        life: 3000,
                    });
                },
            });
    };

    handleChangePage(pagination) {
        this.paginationHelper = pagination;
        this.fetchData();
    }

    fetchShifts = () => {
        this.personalFinderService.getBaseItem('1049').subscribe((res) => {
            this.shiftsData = res.data;
        });
    };

    fetchTrafficGroups = () => {
        this.personalFinderService.getBaseItem('1050').subscribe((res) => {
            this.trafficGroups = res.data;
        });
    };

    fetchTree = (event = null) => {
        if (this.filterString.trim() != '' && event != null) {
            return;
        }
        this.selectedNode = null;

        const reqType =
            this.filterString.trim() === ''
                ? RequestType.GET
                : RequestType.POST;

        const reqApiUrl = event?.node
            ? `user/virtual/organ/${event.node.data.id}`
            : `user/virtual/organ`;

        const reqBody = { filterString: this.filterString };

        const reqBaseUrl = this.backend
            ? environment[this.backend]
            : environment.oauthApiUrl;

        const reqFullUrl = reqBaseUrl + reqApiUrl;

        if (reqType === RequestType.GET) {
            this.httpClient.get(reqFullUrl).subscribe((res: any) => {
                if (this.filterString.trim() != '' && event == null) {
                    this.showFilterLoading = false;
                    this.organTreeData = this.createSystemsMenu(res.data, null);
                    this.organTree = res.data;
                    return;
                }
                let treeData = res.data as OrganTree[];
                var modifiedTreeData = treeData.map((t) => {
                    return {
                        label: t.Title,
                        data: t,
                        // expandedIcon: "pi pi-angle-down",
                        // collapsedIcon: "pi pi-angle-left",
                        leaf: !t.IsParent,
                    };
                });
                if (event?.node) {
                    event.node.children = modifiedTreeData;
                } else {
                    this.organTreeData = modifiedTreeData;
                }
                this.showFilterLoading = false;
            });
        }

        if (reqType === RequestType.POST) {
            this.httpClient
                .post(reqFullUrl, reqBody)
                .pipe(
                    map((responseData: HttpResponse<any>) => ({
                        data: {
                            ...responseData.body,
                        },
                    }))
                )
                .subscribe((res) => {
                    if (this.filterString.trim() != '' && event == null) {
                        this.showFilterLoading = false;
                        this.organTreeData = this.createSystemsMenu(
                            res.data,
                            null
                        );
                        this.organTree = res.data;
                        return;
                    }
                    let treeData = res.data as OrganTree[];
                    var modifiedTreeData = treeData.map((t) => {
                        return {
                            label: t.Title,
                            data: t,
                            // expandedIcon: "pi pi-angle-down",
                            // collapsedIcon: "pi pi-angle-left",
                            leaf: !t.IsParent,
                        };
                    });
                    if (event?.node) {
                        event.node.children = modifiedTreeData;
                    } else {
                        this.organTreeData = modifiedTreeData;
                    }
                    this.showFilterLoading = false;
                });
        }
    };

    createSystemsMenu(data: OrganTree[], parentId: any): Array<TreeNode> {
        const treeData: Array<TreeNode> = [];
        data.map((item) => {
            if (item.ParentId === parentId) {
                const children = this.createSystemsMenu(data, item.id);
                const node: TreeNode = {
                    label: item.Title,
                    data: item,
                    // expandedIcon: 'pi pi-angle-down',
                    // collapsedIcon: 'pi pi-angle-left',
                    expanded: true,
                };
                if (children.length > 0) {
                    node.children = children;
                }
                treeData.push(node);
            }
        });
        return treeData.length > 0 ? treeData : [];
    }

    hasChildren(id: number): boolean {
        return this.organTree.filter((item) => item.ParentId === id).length > 0;
    }

    close = () => {
        this.dialogRef.close();
    };

    rowUnselect = () => {
        this.dialogRef.close({ ...this.rowData, type: this.type });
    }

    select = () => {
        this.dialogRef.close({ ...this.rowData, type: this.type });
        // this.personInformation.emit(this.rowData);
    };

    filter = () => {
        console.log('filter called');
        
        this.fetchData();
    };

    rowSelected(event): void {
        this.rowData = event.data;
        this.firstName = this.rowData.FirstName;
        this.lastName = this.rowData.LastName;
        this.nationalCode = this.rowData.NationalCode;
        this.personelNo = this.rowData.PersonnelNo;
        this.previousRowData = event.data;
    }
    onDoubleClick = () => {
        this.dialogRef.close({ ...this.previousRowData, type: this.type });
    };

    onNodeSelect = (node: any) => {
        this.selectedNode = node.data;
    };
}
