import { OrganTree } from '@/@interfaces/OrganTree.interface';
import { UserService } from '@/@services/user.service';
import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { TreeNode } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { fromEvent } from 'rxjs';
import { formValue, Organ } from '../../organ-finder-interface';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';


enum OrganStatus {
  ACTIVE = "فعال",
  DEACTIVE = "غیر فعال",
  ALL = "همه",
}
@Component({
  selector: 'aja-organ-finder-search-modal',
  templateUrl: './organ-finder-search-modal.component.html',
  styleUrls: ['./organ-finder-search-modal.component.scss']
})
export class OrganFinderSearchModalComponent implements OnInit, OnDestroy {
  formValue: formValue = null;
  formValueDisabled: boolean = false
  isLazy: boolean = false;
  treeLoading: boolean = false
  organTreeData: TreeNode[] = [];
  selectedNode: any;
  flatData: any[];

  @Output() onNodeSelect: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('pTree') pTree: any = null
  @Input() disabled: boolean = false;

  contextData = this.config.data
  form: any;

  constructor(
    private oauthUserService: UserService,
    public ref: DynamicDialogRef, public config: DynamicDialogConfig
  ) {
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
      console.log("res ", res);
      console.log("flatData ", this.flatData);
      console.log("organTreeData ", this.organTreeData);
    });


  };


  ngOnInit() {
    if (this.contextData.parentFormData.value.control) {
      this.form.patchValue({
        filterString: this.contextData.parentFormData.value.organTitle,
      });
      this.formValueDisabled = true;
    }
    else
      this.fetchTree();
  }
  ngOnDestroy() {
    this.onNodeSelect?.unsubscribe();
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
    this.contextData.onOrganSelect.emit(this.selectedNode.data);
    this.onNodeSelect.emit(this.selectedNode.data);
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
  onNodeExpand(event) {
    this.fetchTree(event);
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

}

