import {
  AfterViewInit,
  Directive,
  OnInit
} from "@angular/core";
import { Table } from "primeng/table";

@Directive({
  selector: "[defaultValue]",
})
export class DefaultValueDirective implements OnInit {
  
  constructor(
    private table:Table,    
  ) {}

  ngOnInit(): void {
    this.table.rows=5
    this.table.paginator=true
    this.table.lazy=true
    this.table.scrollHeight = "600px"        
    this.table.scrollable = true
    this.table.responsiveLayout = "scroll"
    this.table.rowsPerPageOptions = [5,10, 50, 100]
    this.table.showCurrentPageReport = true
    this.table.currentPageReportTemplate="نمایش {first} تا {last} از {totalRecords} رکورد"
  }
}
