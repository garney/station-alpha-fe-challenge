/** @type {import('jest').Config} */
module.exports = {
    rootDir: __dirname,
    testEnvironment: "jsdom",
    setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
    extensionsToTreatAsEsm: [".ts", ".tsx"],
    transform: {
        '^.+\\.(ts|tsx)$': ['ts-jest', {
            useESM: true,
            tsconfig: '<rootDir>/tsconfig.jest.json',
            isolatedModules: false,
            diagnostics: { warnOnly: true },
        }],
    },
    moduleNameMapper: {
        "^react$": require.resolve("react"),
        "^react/jsx-runtime$": require.resolve("react/jsx-runtime"),
        "^react-dom$": require.resolve("react-dom"),
        "^react-dom/client$": require.resolve("react-dom/client"),
        "^react-dom/test-utils$": require.resolve("react-dom/test-utils"),
        "\\.(css|less|scss|sass)$": "identity-obj-proxy",
    },
    moduleFileExtensions: ["ts", "tsx", "js", "jsx"],
    testMatch: ["**/?(*.)+(test|spec).(ts|tsx)"],
};
