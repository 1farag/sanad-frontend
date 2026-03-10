const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: "sanad-frontend",
  e2e: {
    baseUrl: "http://localhost:3000",
    supportFile: false,
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});