// virtual-tree.component.ts
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';

export interface TreeNode {
    id: number;
    title: string;
    children?: TreeNode[];
    data: any;
    isParent: boolean;
    parentId: number;
}

interface FlatNode {
    node: TreeNode;
    level: number;
    expandable: boolean;
    isParent: boolean;
}

@Component({
    selector: 'app-virtual-tree',
    templateUrl: './virtual-tree.component.html',
    styleUrls: ['./virtual-tree.component.scss'],
})
export class VirtualTreeComponent implements OnInit {
    @Input() isLazy: boolean = true;
    @Input() isLoading: boolean = true;
    @Input() trash: boolean = false;
    private _nodes: TreeNode[] = [];
    @Input() set nodes(value: TreeNode[]) {
        this._nodes = value;

        this.expanded = new Set();
        const allIds: number[] = [];
        const collect = (nodes: TreeNode[]) => {
            for (const n of nodes) {
                if (n.children?.length) {
                    allIds.push(n.id);
                    collect(n.children);
                }
            }
        };
        collect(this._nodes);
        this.expanded = new Set(allIds);

        this.rebuild();
    }

    expanded = new Set<number>();
    flatData$ = new BehaviorSubject<FlatNode[]>([]);
    selectedId: number | null = null;

    ngOnInit() { }
    @Output() onLazyExpand = new EventEmitter<TreeNode>();

    @Output() onSelectOrgan = new EventEmitter<any>();
    @Output() onDelete = new EventEmitter<any>();


    toggle(selectedNode: FlatNode) {
        if (this.isLazy && !selectedNode.node.children?.length) {
            this.onLazyExpand.emit(selectedNode.node);
            return;
        }

        if (!selectedNode.expandable) return;
        if (this.expanded.has(selectedNode.node.id)) {
            this.expanded.delete(selectedNode.node.id);
        } else {
            this.expanded.add(selectedNode.node.id);
        }
        this.rebuild();
    }

    delete(selectedNode: FlatNode) {
        this.onDelete.emit(selectedNode.node.id)
    }

    select(node: FlatNode) {
        this.selectedId = node.node.id;
        this.onSelectOrgan.emit(node.node);
    }

    private rebuild() {
        const result: FlatNode[] = [];

        const walk = (nodes: TreeNode[], level: number) => {
            for (const n of nodes) {
                const expandable = !!(n.children && n.children.length);
                result.push({ node: n, level, expandable, isParent: n.isParent });
                if (expandable && this.expanded.has(n.id)) {
                    walk(n.children!, level + 1);
                }
            }
        };

        walk(this._nodes, 0);
        this.flatData$.next(result);
    }
}
