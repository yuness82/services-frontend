export default function isObjectValid(obj: { [key: string]: any }): boolean {
    if (!obj) return false
    const propertyWithTruthyValueIndex = Object.keys(obj).findIndex(
        (item) =>
            obj[item] !== null &&
            obj[item] !== '' &&
            obj[item] !== undefined &&
            obj[item]?.length !== 0 &&
            !Number.isNaN(obj[item])
    );

    return propertyWithTruthyValueIndex > -1;
}

export function isObjectContainArray(obj: { [key: string]: any }) {
    return Object.keys(obj).filter((key) => Array.isArray(obj[key]));
}
