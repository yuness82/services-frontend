export class CheckStartDateBiggerEnd{
    static IsStartDateBiggerThanEndDate(c:any):{[key:string]:boolean}| null{
       
        const startDate=c.controls?.startDate.value;
        const endDate=c.controls?.endDate.value;
        
        if(startDate<endDate){
            c.controls.endDate.setErrors(null)
            return null
        }
        if(c.controls?.endDate){

            c.controls.endDate.setErrors({'InvalidEndDate':true})
        }
       
        return {'InvalidEndDate':true}
    }
}
