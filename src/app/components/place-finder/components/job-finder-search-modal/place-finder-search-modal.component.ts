import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TreeNode } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, fromEvent, map } from 'rxjs';
import { GeographicalPlaceService } from '@/@services/geographical-place/geographical-place.service';
import { PlaceType } from '@/@enums/place-type.enum';

@Component({
  selector: 'aja-place-finder-search-modal',
  templateUrl: './place-finder-search-modal.component.html',
  styleUrls: ['./place-finder-search-modal.component.scss'],
})
export class PlaceFinderSearchModalComponent implements OnInit, AfterViewInit, OnDestroy {
  // form: FormGroup;
  searchTitle: string = null;
  province$ = this.geographicalPlaceService.getAllProvince();
  provinceId: number;
  @Input() parentFormData: FormGroup = null;
  @Input() onPlaceSelect: EventEmitter<any> = null;
  @Input() selecteablePlaceTypes: PlaceType[] = [];

  disabled: boolean = false;
  treeLoading: boolean = false;
  placesNode: TreeNode[] = [];
  selectedNode: any;

  @Output() onNodeSelect: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('pTree') pTree: any = null;

  constructor(
    private dialogRef: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private geographicalPlaceService: GeographicalPlaceService
  ) {
    /* this.form = this.fb.group({
      searchTitle: [null],
    }); */
    if (config) {
      this.parentFormData = config.data?.parentFormData;
      this.onPlaceSelect = config.data?.onPlaceSelect;
      this.selecteablePlaceTypes = config.data?.selecteablePlaceTypes;
    }
  }

  ngOnInit(): void {
    this.fetchFirstLevel();
  }
  ngAfterViewInit(): void {
    fromEvent(this.pTree.el.nativeElement, 'dblclick').subscribe((ev) => {
      if (this.selectedNode === undefined) return;
      this.onNodeDoubleClick(this.selectedNode?.data);
    });
  }

  ngOnDestroy(): void {
    this.onNodeSelect?.unsubscribe();
  }

  onClickFilter() {
    this.onPressEnter();
  }
  onClickSelect() {
    this.onNodeSelect.emit(this.selectedNode.data);
    this.dialogRef.close();
  }

  onClickClose() {
    this.dialogRef.close();
  }

  onPressEnter() {
    if (this.searchTitle || this.provinceId) this.fetchTreeByTitle(this.searchTitle, this.provinceId ?? null);
  }

  onNodeSelectEvent(event) {
    if (this.disabled) return;
    this.onNodeSelect?.emit(event.node.data);
    this.onPlaceSelect?.emit(event.node.data);
  }

  onNodeDoubleClick(data) {
    // this.onPlaceSelect?.emit(data);
    this.onNodeSelect?.emit(data);
    this.dialogRef.close();
  }

  onNodeUnSelectEvent(event) {
    this.selectedNode = null;
    this.onNodeSelect.emit(null);
    this.onPlaceSelect.emit(null);
  }

  onNodeExpand(event) {
    this.fetchTreeByParentId(event.node.data.id, event);
  }

  fetchFirstLevel() {
    this.treeLoading = true;
    this.geographicalPlaceService
      .getRoot()
      .pipe(map((res) => res.data))
      .subscribe({
        next: (res) => {
          this.placesNode = res.map((t) => ({
            label: t.title,
            data: t,
            leaf: !t.isParent,
            selectable: this.selecteablePlaceTypes.length > 0 ? false : true,
          }));
        },
        complete: () => (this.treeLoading = false),
      });
  }

  fetchTreeByParentId(parentId, event = null) {
    this.treeLoading = true;
    this.geographicalPlaceService
      .getChildrenByParentId(parentId)
      .pipe(map((res) => res.data))
      .subscribe({
        next: (res) => {
          let treeData = res as any[];
          if (event) {
            event.node.children = treeData.map((t) => ({
              label: t.title,
              data: t,
              leaf: !t.isParent,
              selectable: this.selecteablePlaceTypes.length > 0 ? this.selecteablePlaceTypes.includes(t.typeId) : true,
            }));
          } else this.placesNode = this.createPlaceTree(treeData, parentId);
        },
        complete: () => (this.treeLoading = false),
      });
  }

  fetchTreeByTitle(title: string, provinceId: number) {
    this.treeLoading = true;
    this.geographicalPlaceService
      .getSearchByTitle({ title, provinceId })
      .pipe(map((res) => res.data))
      .subscribe({
        next: (res) => (this.placesNode = this.createPlaceTree(res, null, true)),
        complete: () => (this.treeLoading = false),
      });
  }

  createPlaceTree(data: any[], parentId: any, isExpanded?: boolean): Array<TreeNode> {
    const treeData: Array<TreeNode> = [];
    data.map((item) => {
      if (item.parentId === parentId) {
        const children = this.createPlaceTree(data, item.id, isExpanded);
        const node: TreeNode = {
          label: item.title,
          data: item,
          // expandedIcon: 'pi pi-angle-down',
          // collapsedIcon: 'pi pi-angle-left',
          expanded: isExpanded || false,
          leaf: !item.isParent,
        };
        if (children.length > 0) {
          node.children = children;
        }
        treeData.push(node);
      }
    });
    return treeData.length > 0 ? treeData : [];
  }
}
