import moment from "jalali-moment";

const dateHelpers = {
    convertMiladiToShamsi: (date: string) => {
        if (!date) return;
        return moment.from(date, 'en').locale('fa').format('YYYY-MM-DD');
    },
    convertMiladiToShamsiSlash: (date: string) => {
        if (!date) return;
        return moment.from(date, 'en').locale('fa').format('YYYY/MM/DD');
    },
};

export default dateHelpers;
