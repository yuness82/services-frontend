export default function queryBuilderHelper(queryObj: { [key: string]: any }) {
    let query = '';
    
    if (!queryObj) return query;
    
    const queryObjKeys = Object.keys(queryObj);
    
    function createQueryParamValue(data: any) {
        if (Array.isArray(data)) {
            return data.join(',');
        } else {            
            return data;
        }
    }
    
    queryObjKeys.forEach((key, idx) => {
        if (idx === 0) query += '?';
        if (!queryObj[key]) return;
        query += `${key}=${createQueryParamValue(queryObj[key])}`;
        if (idx < queryObjKeys.length) query += '&';
    });
    
    return query;
}
