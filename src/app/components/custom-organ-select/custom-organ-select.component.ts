import { Component, EventEmitter, Input, OnInit, Output, ViewChild, forwardRef } from "@angular/core";
import { ControlValueAccessor, FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from "primeng/dynamicdialog";
import { Observable, map, noop } from "rxjs";
import { OrganInterface } from "@/@interfaces/Organ.interface";
import { UserService } from "@/@services/user.service";
import { formValue } from "../organ-finder/organ-finder-interface";
import { queryParamsBuilder } from "@/@helpers/QueryParamBuilder.helper";
import { TreeNode } from "primeng/api";


@Component({
  selector: 'aja-custom-organ-select',
  templateUrl: './custom-organ-select.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomOrganSelectComponent),
      multi: true,
    },
  ],
})

export class CustomOrganSelectComponent implements OnInit, ControlValueAccessor {
  group: FormGroup;
  @Input() disabled: boolean = false;
  loading: boolean = false
  isLazy: boolean = false;
  isSelectedLazy: boolean = false;
  treeLoading: boolean = false
  selectedLoading: boolean = false
  flatData: any[];
  formValue: formValue = null;
  organTreeData: TreeNode[] = [];
  organSlectedTreeData: TreeNode[] = [];
  selectedNode: any;
  formValueDisabled: boolean = false
  selectData: any[];
  selectedNodeForm: any[];
  available: boolean = true;
  trash: boolean = false;
  trashButton: Boolean = false;





  @Output() onNodeSelect: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('pTree') pTree: any = null
  @Output() onOrganSelect = new EventEmitter<any>();
  @Input() permissionFilter: boolean = true;//for filter result with user permission 

  selectedOrganInfo: OrganInterface[] = []
  contextData = this.config.data
  form: any;



  constructor(
    private fb: FormBuilder,
    public dialogServicePrime: DialogService,
    private oauthUserService: UserService,
    public config: DynamicDialogConfig,
    public ref: DynamicDialogRef,

  ) {
    this.group = this.fb.group({
      control: null,
      organTitle: null,
      item: [],
    });
  }

  async ngOnInit(): Promise<void> {

    if (this.contextData.parentFormData.value.item !== null) {
      this.organSlectedTreeData = this.contextData.parentFormData.value.item;
      this.onSelectForm();
      this.fetchTree();
      this.formValueDisabled = true;

    }
    else
      this.fetchTree();
  }

  get formControl() {
    return this.group.controls.item
  }

  fetchTree(event = null, formValue: formValue = null) {
    if (formValue?.filterString && formValue?.payrollCode && event != null)
      return;
    this.treeLoading = true;
    let endpointObservable = null;
    if (formValue?.filterString || formValue?.payrollCode) {
      endpointObservable = this.oauthUserService.postVirtualOrgan({
        ...queryParamsBuilder(formValue),
        permissionFilter: this.contextData.permissionFilter ? 1 : 0,
      });
    }
    else {
      endpointObservable = event?.id
        ? this.oauthUserService.getVirtualByOrganIdAndPermissions({
          id: event.id,
          permissionFilter: this.contextData.permissionFilter ? 1 : 0,
        })
        : this.oauthUserService.getVirtualOrgan(this.contextData.endpointBaseUrl);
    }
    endpointObservable.subscribe((res) => {
      if (formValue?.filterString || formValue?.payrollCode) {
        this.organTreeData = res;
        this.isLazy = false;
      }
      else if (event != null) {
        this.organTreeData = [...this.organTreeData, ...res];
        this.isLazy = true;
      }
      else {
        this.organTreeData = res;
        this.isLazy = true;
      }
      this.flatData = this.generateTree(this.organTreeData);
      this.treeLoading = false;
    });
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

  onSelect() {
    this.getParentsByChildId(this.selectedNode.data.id)
      .subscribe(res => { this.selectData = res; });
    this.fetchSelectedTree(this.selectedNode.data);
  }

  onSelectForm() {
    const id = this.organSlectedTreeData[0].data.id;
    this.getParentsByChildId(id)
      .subscribe(res => {
        this.selectData = res;
      });
    this.fetchSelectedTree(this.organSlectedTreeData[0]);
  }

  fetchSelectedTree(event = null) {
    let endpointObservable = null;
    endpointObservable = event?.id
      ? this.oauthUserService.getVirtualByOrganIdAndPermissions({
        id: event.id,
        permissionFilter: this.contextData.permissionFilter ? 1 : 0,
      })
      : this.oauthUserService.getVirtualOrgan(this.contextData.endpointBaseUrl);
    endpointObservable.subscribe((res) => {
      this.organSlectedTreeData = [...this.selectData, ...this.organSlectedTreeData, ...res];
      this.isSelectedLazy = true;
      this.treeLoading = false;
      this.selectData = this.generateTree(this.organSlectedTreeData);
      this.trashButton = true;
    });
  }

  onTrash() {
    if (this.trash) {
      this.trash = false;
    }
    else {
      this.trash = true;
    }
  }

  removeNodesWhitChildren(nodes: TreeNode[], id: number):
    TreeNode[] {
    return nodes
      .filter(node => node.data?.id !== id).map(node => ({
        ...node,
        children: node.children
          ? this.removeNodesWhitChildren(node.children, id)
          : []
      }));
  }

  removeOrganSelectedNode(nodes: any[], id: number):
    any[] {
    return nodes
      .filter(node => node.id !== id);
  }

  onDelete(event) {
    this.organSlectedTreeData = this.removeOrganSelectedNode(this.organSlectedTreeData, event)
    this.selectData = this.removeNodesWhitChildren(this.selectData, event);
  }

  onClickClear() {
    this.form.patchValue({
      filterString: '',
    });
    this.formValueDisabled = false;
    this.fetchTree();
  }
  onClickFilter() {
    this.onPressEnter();
  }
  onClickSelect() {
    this.contextData.onOrganSelect.emit(this.organSlectedTreeData);
    this.onNodeSelect.emit(this.organSlectedTreeData);
    this.ref.close();
  }
  selectOrgan(event) {
    this.selectedNode = event;
  }
  onClickClose() {
    this.ref.close();
  }
  onPressEnter() {
    this.fetchTree(null, this.form.value);
  }
  onNodeSelectEvent() {
    if (this.disabled)
      return;
  }
  onNodeDoubleClick(data) {
    this.contextData.onOrganSelect.emit(data);
    this.onNodeSelect.emit(data);
    this.ref.close();
  }
  onNodeUnSelectEvent() {
    this.selectedNode = null;
    this.onNodeSelect.emit(null);
    this.contextData.onOrganSelect.emit(null);
  }
  availableNodeExpand(event) {
    this.fetchTree(event);
  }

  selectedNodeExpand(event) {
    this.fetchSelectedTree(event);
  }

  generateTree(nodes) {
    const mapset = new Map();
    for (const node of nodes) {
      mapset.set(+node.id, {
        id: +node.id,
        title: node.title,
        data: node,
        children: [],
        isParent: !!node.isParent,
        parentId: node.parentId,
      });
    }
    mapset.forEach((o, k) => {
      const parent = mapset.get(o.parentId);
      if (parent) {
        parent.children = [...parent.children, o];
      }
    });
    return mapset.has(1) ? [mapset.get(1)] : [];
  }



  ///-------------------------------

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


  clear = () => {
    this.group.patchValue({
      control: null,
      organTitle: null
    })
    this.onOrganSelect.emit(null)
  };



  getParentsByChildId(childId): Observable<OrganInterface[]> {
    this.loading = true
    return new Observable(subscriber => {
      this.oauthUserService.getUserVirtualByOrganId(childId).subscribe({
        next: res => subscriber.next(res),
        complete: () => this.loading = false
      })
    })
  }
}