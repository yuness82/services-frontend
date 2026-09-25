import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import PlacesService from '@/@services/places.service';
import { Component, forwardRef, Input, OnInit, ViewChild } from '@angular/core';
import {
    ControlValueAccessor,
    FormBuilder,
    FormGroup,
    NG_VALUE_ACCESSOR
} from '@angular/forms';
import { TreeNode } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';

export interface NodeProps {
    label: string;
    data: string | number | any;
    icon?: string;
    expandedIcon?: string;
    collapsedIcon?: string;
    children?: NodeProps[];
}
@Component({
    selector: 'aja-place-tree-select',
    templateUrl: './place-tree-select.component.html',
    styleUrls: ['./place-tree-select.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PlaceTreeSelectComponent),
            multi: true,
        },
    ],
})
export class PlaceTreeSelectComponent implements OnInit, ControlValueAccessor {
    @Input() placeholder = '';
    @Input() options: NodeProps[] = [];
    @ViewChild('tree') tree: any = null;
    disabled: boolean = false;
    group: FormGroup;
    placesNode: any[] = [];
    treeData: BehaviorSubject<any> = new BehaviorSubject<any>('');
    paginationHelper: PaginationServiceHelper;
    treeLoading: boolean = false;
    constructor(private fb: FormBuilder, private placeService: PlacesService) {
        this.group = this.fb.group(
            {
                control: null,
            },
            { updateOn: 'blur' }
        );
    }

    ngOnInit(): void {
        this.paginationHelper = new PaginationServiceHelper(() => {});
        this.fetchFirstLevel();
    }

    fetchFirstLevel() {
        this.treeLoading = true;
        return new Promise((resolve, reject) => {
            this.placeService.getFirstLevel().subscribe({
                next(res) {
                    const model = res.data.map((t) => ({
                        label: t.title,
                        data: t,
                        leaf: !t.isParent,
                    }));
                    resolve(model);
                    this.treeLoading = false;
                },
                error() {
                    this.treeLoading = false;
                },
            });
        });
    }

    fetchTree(parentId, filterValue) {
        if (parentId && this.tree.filterValue) return;
        this.treeLoading = true;
        return new Promise((_resolve, _reject) => {
            if (parentId) {
                this.placeService
                    .getGeographicalPlaceChildrenByParentId(
                        parentId,
                        filterValue
                    )
                    .subscribe({
                        next(res: any) {
                            this.treeLoading = false;
                            if (parentId) {
                                return (this.placesNode = this.createPlaceTree(
                                    res.data,
                                    parentId
                                ));
                            }
                            this.placesNode = this.createPlaceTree(
                                res.data,
                                null
                            );
                        },
                        error(err) {},
                    });
            } else {
                this.placeService
                    .getGeographicalPlaceSearchByTitle(filterValue)
                    .subscribe({
                        next(res: any) {
                            this.treeLoading = false;
                            if (parentId) {
                                return (this.placesNode = this.createPlaceTree(
                                    res.data,
                                    parentId
                                ));
                            }
                            this.placesNode = this.createPlaceTree(
                                res.data,
                                null
                            );
                        },
                        error(err) {},
                    });
            }
        });
    }
    createPlaceTree(
        data: any[],
        parentId: any,
        isExpanded?: boolean
    ): Array<TreeNode> {
        const treeData: Array<TreeNode> = [];
        data.map((item) => {
            if (item.parentId === parentId) {
                const children = this.createPlaceTree(
                    data,
                    item.id,
                    isExpanded
                );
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
    onNodeSelect(event) {
        this.treeData.next(event.node.data.id);
        // this.group.controls.control.setValue(event.node.data.id);
        /* if (!event.node.parent)
      return this.tree.clear() */
    }

    onChange: any = () => {};
    onTouch: any = () => {};
    set value(val: any) {
        this.treeData.next(val);
        this.onChange();
        this.onTouch();
    }
    writeValue(data: string): void {
        this.treeData.next(data);
        if (data) {
            this.fetchPlace(data);
        }
    }

    fetchPlace = (id: string | number) => {
      return new Promise((_res,_rej) => {
        this.placeService.getGeographicalPlaceParentsByChildId(id).subscribe({
          next(res) {
            this.placesNode = this.createPlaceTree(
              res.data,
              null,
              true
          );
          const foundObj = res.data.find(
              (place) => place.id === id
          );
          this.tree.value = {
              label: foundObj.title,
              data: foundObj,
              leaf: !foundObj.isParent,
          };
          },
          error(err) {
            console.log(err)
          },
        })
      })
    };

    registerOnChange(fn: any): void {
        this.treeData.subscribe(fn);
    }
    registerOnTouched(fn: any): void {
        this.onTouch = fn;
    }
    setDisabledState?(isDisabled: boolean): void {
        this.disabled = isDisabled;
    }

    onShow() {
        // this.fetchFirstLevel()
    }
    onHide() {
        if (!this.treeData.value) {
            this.fetchFirstLevel();
            this.placesNode = [];
        }
    }
    onClear() {
        this.treeData.next(null);
        this.placesNode = [];
        this.fetchFirstLevel();
    }
    onNodeExpand(event) {
        this.fetchTree(event.node.data.id, null);
    }
    onNodeCollapse(event) {
        console.log(event);
    }
    onFilter(event) {
        const filteredString = event.originalEvent.target.value;
        if (filteredString == '') return this.fetchFirstLevel();
        if (filteredString.length > 2)
            return this.fetchTree(null, filteredString);
    }
}
