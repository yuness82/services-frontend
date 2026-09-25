import { IFilter } from '@/@interfaces/Filter.interface';
import { BaseInfoOption } from '@/@interfaces/PayrollBaseInfo.interface';

export default function filterOptionsMultiSelectConvertor(
    filterOptions: IFilter[],
    filterOptionName: string,
    dataToConvert: BaseInfoOption[]
) {
    filterOptions.filter((e) => e.name == filterOptionName)[0].multiselectOptions = dataToConvert.map((item) => ({
        name: item.name,
        value: item.id,
    }));
}
