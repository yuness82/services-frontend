import { Component, OnInit } from "@angular/core";
import { DynamicDialogConfig, DynamicDialogRef } from "primeng/dynamicdialog";
import { ReportsService } from '@/@services/reports/reports.service';
import { SecurityContextService } from '@/@services/security-context.service';
import * as moment from "jalali-moment";
import { Stimulsoft } from "src/assets/stimulsoft/Scripts/stimulsoft.viewer";

@Component({
  selector: "aja-report-viewer",
  templateUrl: "./report-viewer-dastoor.component.html",
  styleUrls: ["./report-viewer-dastoor.component.scss"],
})
export class ReportViewerForDastoorComponent implements OnInit {
  viewer = new Stimulsoft.Viewer.StiViewer(undefined, "StiViewer", false);
  report = new Stimulsoft.Report.StiReport();
  constructor(
    private reportService: ReportsService,
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
    private securityService: SecurityContextService
  ) {
    Stimulsoft.Base.StiLicense.loadFromFile("assets/stimulsoft/license.key");
    Stimulsoft.Base.Localization.StiLocalization.setLocalizationFile(
      "assets/stimulsoft/localization/fa.xml"
    );
  }

  ngOnInit(): void {
    this.reportService.getMrtFile(this.config.data.reportName).subscribe(
      (data:any) => {
        if(data.ip.startsWith('::ffff:')){
          data.ip=data.ip.replace(/^::ffff:/,'')
        }
        this.report.load(JSON.stringify(data.mrtFile));
        const dataSourceArray=[]
        this.config.data.dataSources.map((dataSource,index)=>{
          dataSourceArray[index]=new Stimulsoft.System.Data.DataSet(dataSource.name.toString())
        })
        if ( this.report.dictionary.variables.getByName("qr_code")) {
          this.report.dictionary.variables.getByName("qr_code").value = `${
            this.securityService.userSecurityContext.username
          }_${this.securityService.userSecurityContext.userSeq}_${data.ip}_${new Date(
            Date.now()
          )}`;
        }
        if (   this.report.dictionary.variables.getByName(
          "current_date"
        )) {
          this.report.dictionary.variables.getByName(
            "current_date"
          ).value = `${moment
            .from(new Date().toISOString(), "en")
            .locale("fa")
            .format("YYYY/MM/DD")}`;
        }
      if (this.report.dictionary.variables.getByName(
        "organ_title"
      )) {
        this.report.dictionary.variables.getByName(
          "organ_title"
        ).value = this.securityService.userSecurityContext?.organTitle??'';
      }

        if(this.config.data?.reportOption?.variables?.length>0){
          this.config.data.reportOption.variables.map((item) => {
            this.report.dictionary.variables.getByName(item.name).value =
              item.value;
          });
        }
        dataSourceArray.map((item,index) => {
           dataSourceArray[index].readJson({ [this.config.data.dataSources[index].name]: this.config.data.dataSources[index].data });
           this.report.regData(this.config.data.dataSources[index].name, this.config.data.dataSources[index].name, item)
        })

        this.report.dictionary.databases.clear();
        this.viewer.report = this.report;
        this.viewer.renderHtml("viewer");
      },
      (err) => {
        this.ref.close();
      }
    );
  }
}
