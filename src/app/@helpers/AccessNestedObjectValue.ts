export default function getNestedObjValue(
    obj: { [key: string]: any },
    nestedProp: string
) {
    if (!nestedProp) return obj;
    const splitNestedProp = nestedProp.split('.')   
    const nestedObject = obj[splitNestedProp[0]];
    splitNestedProp.shift();
    return getNestedObjValue(nestedObject, splitNestedProp.join('.'));
};
