export const StringToObject = (o, s) => {
    s = s.replace(/\[(\w+)\]/g, '.$1')
    s = s.replace(/^\./, '')
    let a = s.split('.')
    for (let i = 0, n = a.length; i < n; ++i) {
        var k = a[i]
        if (k in o) {
            o = o[k]
        } else return
    }
    return o
}

export const ObjectToQueryString = (obj: Object) => {
    let str = []
    for (let p in obj) {
        if (obj.hasOwnProperty(p) && obj[p] !== null && obj[p] !== '' && (Array.isArray(obj[p]) ? obj[p].length > 0 : {})) {
            str.push(encodeURIComponent(p) + "=" + encodeURIComponent(obj[p]))
        }
    }
    return str.length > 0 ? "?" + str.join('&') : ''
}