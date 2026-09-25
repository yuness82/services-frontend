const paginationConfigHelper = {
    pageCalculator: (first: number, rows: number) => {
        return (first - rows) / 10 + 2;
    },

    defaultPagination: () : {
        page: 1,
        limit: 10
    } => ({
        page: 1,
        limit: 10,
    }),
};

export default paginationConfigHelper;
