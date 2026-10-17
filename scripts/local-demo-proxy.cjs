// Explicit serve configuration only. Never referenced by production build.
module.exports = {
    "/api": {
        target: "http://127.0.0.1:63852",
        secure: false,
        changeOrigin: true,
        pathRewrite: { "^/api": "" },
    },
};
