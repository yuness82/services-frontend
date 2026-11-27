import { UserService } from "@/@services/user.service";
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  Input,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { TreeNode } from "primeng/api";
import { BehaviorSubject, fromEvent, map, Subscription } from "rxjs";


enum OrganStatus {
  ACTIVE = "فعال",
  DEACTIVE = "غیر فعال",
  ALL = "همه",
}

@Component({
  selector: "aja-organ-tree",
  templateUrl: "./organ-tree.component.html",
  styleUrls: ["./organ-tree.component.scss"],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OrganTreeComponent),
      multi: true,
    },
  ],
})
export class OrganTreeComponent
  implements OnInit, ControlValueAccessor, OnDestroy, AfterViewInit {
  selectedNode: any;
  loading: boolean;
  organTreeData: TreeNode[] = [];
  nodeData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  filterString: string = "";
  showFilterLoading: boolean = false;
  filterInputSubscription: Subscription;
  selectedOrganStatus: OrganStatus = null;
  organStatus: { name: string; value: string | null }[] = [
    {
      name: OrganStatus.ACTIVE,
      value: "0",
    },
    {
      name: OrganStatus.DEACTIVE,
      value: "1",
    },
    {
      name: OrganStatus.ALL,
      value: null,
    },
  ];
  @Output() onNodeSelect: EventEmitter<any> = new EventEmitter<any>();
  @Input() status: string = "";
  @Input() permissionFilter: boolean = true; //for filter result with user permission
  @Input() searchId: string | number = null;
  @ViewChild("searchInput") searchInput: ElementRef;
  // Optional preloaded directory from the calling feature's authorized API.
  @Input() directoryNodes?: TreeNode[];
  @Input() directorySelection?: TreeNode;
  @Input() disabled: boolean = false;
  @Input() withStatusButton: boolean = false;

  constructor(
    private oauthUserService: UserService
  ) { }
  ngOnDestroy(): void {
    this.filterInputSubscription?.unsubscribe();
    this.searchId = null;
  }
  onChange: any = () => { };
  onTouch: any = () => { };
  set value(val: any) {
    this.nodeData.next(val);
    this.onChange();
    this.onTouch();
  }

  writeValue(val: any): void {
    this.nodeData.next(val);
  }
  registerOnChange(fn: any): void {
    this.nodeData.pipe(map(v => v?.data?.id ?? null)).subscribe(fn);
  }
  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  ngOnInit(): void {
    if (this.directoryNodes !== undefined) return;
    this.showFilterLoading = true;
    this.fetchTree();
  }

  ngAfterViewInit(): void {
    if (this.directoryNodes === undefined) this.setUpSearchInputListener();
  }

  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    if (changes.searchId) {
      if (changes.searchId.currentValue) {
        this.showFilterLoading = true;
        this.fetchTreeByOrganId(changes.searchId.currentValue);
      } else {
        this.onClear();
      }
    }
  }

  fetchTreeByOrganId(organId) {
    this.showFilterLoading = true

    this.oauthUserService.getUserVirtualByOrganId(organId).subscribe({
      next: res => this.organTreeData = this.createSystemsMenu(res, null),
      complete: () => this.showFilterLoading = false
    })
  }

  fetchTree = (event = null, organId?: number | string) => {
    if (this.filterString.trim() != "" && event != null) {
      return;
    }
    this.showFilterLoading = true
    let endpointObservable = null

    if (this.filterString.trim() != "") {
      endpointObservable = this.oauthUserService.postVirtualOrgan({
        filterString: this.filterString,
        deactiveStatus: this.selectedOrganStatus
      })
    } else {
      if (event?.node)
        endpointObservable = this.oauthUserService.getVirtualByOrganIdAndPermissions({
          id: event.node.data.id,
          permissionFilter: this.permissionFilter ? 1 : 0,
          deactiveStatus: this.selectedOrganStatus
        })
      else
        endpointObservable = this.oauthUserService.getVirtualOrgan({ deactiveStatus: this.selectedOrganStatus })
    }

    endpointObservable.subscribe({
      next: (res) => {
        if (this.filterString.trim() != "" && event == null) {
          this.organTreeData = this.createSystemsMenu(res, null);
          return;
        }
        var modifiedTreeData = res.map((t) => ({
          label: t.Title,
          data: t,
          leaf: !t.IsParent,
        }));

        if (event?.node) {
          event.node.children = modifiedTreeData;
        } else {
          this.organTreeData = modifiedTreeData;
        }
      },
      complete: () => this.showFilterLoading = false
    })
  };

  createSystemsMenu(data, parentId: any): Array<TreeNode> {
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

  setUpSearchInputListener() {
    this.filterInputSubscription = fromEvent(
      this.searchInput.nativeElement,
      "input"
    ).subscribe((_) => {
      if (this.filterString.trim() == "") {
        this.showFilterLoading = true;
        this.fetchTree();
      }
    });
  }

  onEnter() {
    this.showFilterLoading = true;
    this.fetchTree();
  }
  onClear() {
    this.searchId = null;
    this.filterString = "";
    this.showFilterLoading = true;
    this.fetchTree();
  }
  onNodeSelectHandler(ev) {
    if (this.disabled) return;
    this.nodeData.next(ev.node);
    this.onNodeSelect.emit(this.nodeData.value);
  }

  onNodeUnselect() {
    this.selectedNode = null;
    this.nodeData.next(null);
    this.onNodeSelect.emit(this.nodeData.value);
  }

  onChangeOrganStatus() {
    this.fetchTree();
  }
}
