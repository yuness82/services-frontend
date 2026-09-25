import { Component, OnInit } from "@angular/core";
import { DynamicDialogConfig, DynamicDialogRef } from "primeng/dynamicdialog";
import { ReportsService } from '@/@services/reports/reports.service';
import { SecurityContextService } from '@/@services/security-context.service';
import * as moment from "jalali-moment";
import { Stimulsoft } from "src/assets/stimulsoft/Scripts/stimulsoft.viewer";

@Component({
  selector: "aja-report-viewer",
  templateUrl: "./report-viewer.component.html",
  styleUrls: ["./report-viewer.component.scss"],
})
export class ReportViewerComponent implements OnInit {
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
        var dataSet = new Stimulsoft.System.Data.DataSet("data_source");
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
        if(Array.isArray(this.config.data?.reportOption?.DataSources)){
          this.config.data?.reportOption?.DataSources.map(item=>{
            let dataSource=  new Stimulsoft.System.Data.DataSet(item.name)
            dataSource.readJson({ [item.name]:item.data });
            this.report.regData(item.name, item.name, dataSource);
          })
        }
        dataSet.readJson({ data_source: this.config.data.reportData });
        
        this.report.dictionary.databases.clear();
        this.report.regData("data_source", "data_source", dataSet);
        
        this.viewer.report = this.report;
        this.viewer.renderHtml("viewer");
      },
      (err) => {
        this.ref.close();
      }
    );
  }
}
