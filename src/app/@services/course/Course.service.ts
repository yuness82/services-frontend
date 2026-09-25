import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "../../../environments/environment";
import { ObjectToQueryString } from "../../@helpers/StringToObject.helper";
import { CourseModel } from "../../@models/course.model";

@Injectable({
  providedIn: "root",
})
export class CourseService {
  courseUrl: string = `${environment.apiUrl}course`;
  constructor(private httpClient: HttpClient) { }

  getUniqueLevels(params?): Observable<Partial<CourseModel[]>> {
    return this.httpClient
      .get(
        environment.apiUrl +
        `course/get-unique-levels${ObjectToQueryString(params)}`
      )
      .pipe(map((item: any) => item));
  }

  getAll(params): Observable<any> {
    return this.httpClient
      .get(this.courseUrl + `/get-all${ObjectToQueryString(params)}`)
      .pipe(map((item: any) => item));
  }
  getAllCourseForUser(): Observable<Partial<CourseModel[]>> {
    return this.httpClient
      .post(`${this.courseUrl}/user-course/for-assign-personal`, "")
      .pipe(map((item: any) => item.data));
  }
  assignPersonalToCourse(): Observable<any> {
    return this.httpClient
      .get(`${this.courseUrl}user-available-course`)
      .pipe(map((item: any) => item.data));
  }
  getPersonalsWhitNoAppropriateCourse(): Observable<any> {
    return this.httpClient
      .post(`${this.courseUrl}/user-whit-no-appropriate-course/list`, "")
      .pipe(map((item: any) => item.data));
  }
  getCourseForUpdate(courseId: number): Observable<any> {
    return this.httpClient.get(`${this.courseUrl}/${courseId}`);
  }
  assignPersonalToCourseAutomatically(courseId: number): Observable<any> {
    return this.httpClient
      .get(
        `${this.courseUrl}/assign-personal-to-course/automatically/${courseId}`
      )
      .pipe(
        map((item: any) => item.data),
        map((item) => item[0])
      );
  }

  getUserAvailableCourse(params?): any {
    return this.httpClient
      .get(
        `${this.courseUrl}/user-available-course${ObjectToQueryString(params)}`
      )
      .pipe(
        map((res: any) => res.data),
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
  }

  deleteCourse(courseId: number): Observable<any> {
    return this.httpClient.delete(`${this.courseUrl}/${courseId}`);
  }
  updateCourese(courseId: number, body) {
    return this.httpClient
      .put(`${this.courseUrl}/${courseId}`, body)
      .pipe(map((item: any) => item.data));
  }
  createCourese(body) {
    return this.httpClient.post(`${this.courseUrl}`, body);
  }
  setTerminateDate(courseId: number, body) {
    return this.httpClient.put(
      `${this.courseUrl}/set-terminate-date/${courseId}`,
      body
    );
  }

  getCourseByDevidedStatus(): Observable<any> {
    return this.httpClient
      .get(`${this.courseUrl}/get-course-by-devided-status`)
      .pipe(
        map((res: any) => res.data),
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
  }
  getIncludedCourses(quotaWorkFlowId, params): any {
    return this.httpClient
      .get(`${this.courseUrl}/get-included-courses/${quotaWorkFlowId}`, {
        params,
      })
      .pipe(
        map((res: any) => res),
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
  }
  getCoursePersonalForAutoAssignList(courseId: any): Observable<any> {
    return this.httpClient.get(`${this.courseUrl}` + '/personal-for-auto-assign' + `/list/${courseId}`).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

  getWaitingAndLearningCourse(params: any): Observable<any> {
    return this.httpClient.get(`${this.courseUrl}` + `/get-waiting-and-learning-course`, {params}).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }
}
