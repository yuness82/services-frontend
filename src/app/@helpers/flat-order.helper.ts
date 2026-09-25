import moment from 'jalali-moment';

export function flatData(res) {
    let array:any[]=[];
    res.map((item) => {
        let result = item;
        result.organTitle_personal = '';
        result.foreignOrganizationTitle_personal = '';
        result.degreeTitle_personal = '';
        result.educationLevel_name = '';
        for (const key in item) {
            if (Object.prototype.hasOwnProperty.call(item, key)) {
                const element = item[key];
                if (typeof element === 'string' && typeof element !== 'number') {
                    if (moment(element).isValid() && element.length > 7) {
                        try {
                            result[`${key}J`] = moment(element).format('jYYYY/jMM/jDD');
                        } catch (error) {}
                    }
                }
                if (typeof element === 'object' && !Array.isArray(element) && element) {
                    for (const keyChild in element) {
                        if (Object.prototype.hasOwnProperty.call(element, keyChild)) {
                            const elementChild = element[keyChild];
                            result[`${key}_${keyChild}`] = elementChild;
                        }
                    }
                }
            }
        }
        result.organTitle_personal = result?.personal_updatedPersonalInformations?.organTitle;
        result.degreeTitle_personal = result?.personal_updatedPersonalInformations?.degreeTitle;
        result.foreignOrganizationTitle_personal =
            result?.personal_updatedPersonalInformations?.foreignOrganizationTitle;
        if (result.codM42) {
            if (result.codM42.length == 12) {
                result.NatureCode = result.codM42.slice(0, 6);
                result.SkillCode = result.codM42.slice(6, 12);
            }
        }
        if (result.medicalLimitation) {
            if (Array.isArray(result.medicalLimitation)) {
                result.medicalLimitation_name = '';
                result.medicalLimitation.map((item) => {
                    result.medicalLimitation_name += ` ${item?.limitation?.name} `;
                });
            }
        }
        
        if (result.course) {
            if (result.course.educationLevel) {
                result.educationLevel_name=result?.course?.educationLevel?.name
            }
        }
        result.document_Table = result?.document?.name;
        result.documentTitle_Table = result?.documentTitle;
        array.push(result);
    });
    return array;
}
