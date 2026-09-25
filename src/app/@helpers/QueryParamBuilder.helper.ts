export const queryParamsBuilder = (object: object) => {
    const clonedObj = { ...object }

    return Object.keys(clonedObj).reduce((prev, curr) => {
        if(Array.isArray(clonedObj[curr]) && clonedObj[curr]?.length===0) clonedObj[curr]=undefined
        if (clonedObj[curr]) prev[curr] = clonedObj[curr].toString()
        return prev
    }, {})
}